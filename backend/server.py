from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import resend
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import hashlib
import shutil


ROOT_DIR = Path(__file__).parent
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Email Configuration
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'lefkosaotoyikama@gmail.com')

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Initialize Resend
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Serve uploaded files via API route (for Kubernetes compatibility)
from fastapi.responses import FileResponse

@api_router.get("/uploads/{filename}")
async def serve_upload(filename: str):
    """Serve uploaded files"""
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

# Security
security = HTTPBearer()


# Define Models
class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    vehicle_type: str
    service_package: str
    date: str
    time: str
    additional_notes: Optional[str] = None
    status: str = "pending"  # pending, approved, declined
    decline_reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BookingCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    vehicle_type: str
    service_package: str
    date: str
    time: str
    additional_notes: Optional[str] = None

class BookingUpdate(BaseModel):
    status: str
    decline_reason: Optional[str] = None

class Contact(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    subject: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class Service(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    title: str
    description: str
    icon: str

class Package(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    name: str
    price: float
    vehicle_type: str
    features: List[str]

class AdminLogin(BaseModel):
    username: str
    password: str

class AdminToken(BaseModel):
    access_token: str
    token_type: str = "bearer"

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    pricing: dict = {
        "basic": 500,
        "deluxe": 850,
        "ultimate": 1250
    }
    contact: dict = {
        "phone": "+90 533 824 02 24",
        "email": "lefkosaotoyikama@gmail.com",
        "address1": "Şehit Agah Top Sokak",
        "address2": "Lefkoşa, North Cyprus",
        "working_hours": {
            "weekday": "Mon - Fri: 8 am - 6 pm",
            "weekend": "Sat - Sun: 9 am - 5 pm"
        }
    }
    social_media: dict = {
        "facebook": "#",
        "twitter": "#",
        "instagram": "#",
        "linkedin": "#",
        "youtube": "#"
    }

class SettingsUpdate(BaseModel):
    pricing: Optional[dict] = None
    contact: Optional[dict] = None
    social_media: Optional[dict] = None

class GalleryImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    category: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GalleryImageCreate(BaseModel):
    url: str
    category: str

class AdminCredentials(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = "admin_creds"
    username: str = "admin"
    password_hash: str = ""
    email: str = "lefkosaotoyikama@gmail.com"
    reset_token: Optional[str] = None
    reset_token_expires: Optional[datetime] = None

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

class ChangeUsernameRequest(BaseModel):
    new_username: str
    password: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class LoyaltyCustomer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    email: str
    name: str
    total_bookings: int = 0
    approved_bookings: int = 0
    total_spent: float = 0
    loyalty_tier: str = "bronze"  # bronze, silver, gold, platinum
    first_booking: Optional[datetime] = None
    last_booking: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Default admin credentials
DEFAULT_ADMIN_USERNAME = "admin"
DEFAULT_ADMIN_PASSWORD_HASH = hashlib.sha256("admin123".encode()).hexdigest()

async def get_admin_credentials():
    """Get admin credentials from DB or return defaults"""
    creds = await db.admin_credentials.find_one({"id": "admin_creds"}, {"_id": 0})
    if not creds:
        # Initialize with defaults
        default_creds = {
            "id": "admin_creds",
            "username": DEFAULT_ADMIN_USERNAME,
            "password_hash": DEFAULT_ADMIN_PASSWORD_HASH,
            "email": ADMIN_EMAIL
        }
        await db.admin_credentials.insert_one(default_creds)
        return default_creds
    return creds

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def verify_token_async(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username: str = payload.get("sub")
        
        # Get current admin username from DB
        admin_creds = await get_admin_credentials()
        if username != admin_creds['username']:
            raise HTTPException(status_code=401, detail="Invalid authentication")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Sync wrapper - used for routes that don't need async verification"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username: str = payload.get("sub")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


# Helper function to send email
async def send_booking_email(booking: Booking):
    if not RESEND_API_KEY:
        logger.warning("Resend API key not configured. Skipping email.")
        return
    
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd;">
                <h1 style="color: #0EA5E9; text-align: center;">CEEDD</h1>
                <h2 style="color: #0F172A;">Booking Confirmation</h2>
                <p>Dear {booking.name},</p>
                <p>Your booking has been confirmed! Here are your appointment details:</p>
                <div style="background-color: #F8FAFC; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Name:</strong> {booking.name}</p>
                    <p><strong>Email:</strong> {booking.email}</p>
                    <p><strong>Phone:</strong> {booking.phone}</p>
                    <p><strong>Vehicle Type:</strong> {booking.vehicle_type}</p>
                    <p><strong>Service Package:</strong> {booking.service_package}</p>
                    <p><strong>Date:</strong> {booking.date}</p>
                    <p><strong>Time:</strong> {booking.time}</p>
                    {f'<p><strong>Notes:</strong> {booking.additional_notes}</p>' if booking.additional_notes else ''}
                    <p><strong>Status:</strong> <span style="color: #FFA500;">PENDING APPROVAL</span></p>
                </div>
                <p>You will receive an email confirmation once your booking is approved.</p>
                <p>We look forward to serving you!</p>
                <p style="margin-top: 30px;">Best regards,<br><strong>CEEDD Team</strong></p>
            </div>
        </body>
    </html>
    """
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [booking.email],
            "subject": "CEEDD - Booking Confirmation (Pending Approval)",
            "html": html_content
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Confirmation email sent to {booking.email}")
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")

# Helper function to send admin notification
async def send_admin_notification(booking: Booking):
    if not RESEND_API_KEY or not ADMIN_EMAIL:
        logger.warning("Admin email not configured. Skipping notification.")
        return
    
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #0EA5E9;">
                <h1 style="color: #0EA5E9;">🚗 NEW BOOKING RECEIVED</h1>
                <h2 style="color: #0F172A;">Customer Details:</h2>
                <div style="background-color: #F8FAFC; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Name:</strong> {booking.name}</p>
                    <p><strong>Email:</strong> {booking.email}</p>
                    <p><strong>Phone:</strong> {booking.phone}</p>
                    <p><strong>Vehicle Type:</strong> {booking.vehicle_type}</p>
                    <p><strong>Service Package:</strong> {booking.service_package.upper()}</p>
                    <p><strong>Date:</strong> {booking.date}</p>
                    <p><strong>Time:</strong> {booking.time}</p>
                    {f'<p><strong>Notes:</strong> {booking.additional_notes}</p>' if booking.additional_notes else ''}
                </div>
                <div style="text-align: center; margin-top: 30px;">
                    <a href="https://ceedd-demo.preview.emergentagent.com/admin/dashboard" 
                       style="display: inline-block; background-color: #0EA5E9; color: white; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 5px;">
                        VIEW IN ADMIN DASHBOARD
                    </a>
                </div>
                <p style="margin-top: 20px; color: #64748B; font-size: 12px;">
                    This is an automated notification from CEEDD booking system.
                </p>
            </div>
        </body>
    </html>
    """
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [ADMIN_EMAIL],
            "subject": f"🚗 New Booking: {booking.name} - {booking.service_package.upper()} ({booking.date})",
            "html": html_content
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Admin notification sent to {ADMIN_EMAIL}")
    except Exception as e:
        logger.error(f"Failed to send admin notification: {str(e)}")

# Helper function to send booking status email (approved/declined)
async def send_booking_status_email(booking: dict, status: str, decline_reason: str = None):
    if not RESEND_API_KEY:
        logger.warning("Resend API key not configured. Skipping status email.")
        return
    
    if status == "approved":
        status_color = "#22C55E"  # Green
        status_text = "APPROVED"
        message = f"""
        <p>Great news! Your booking has been <strong style="color: {status_color};">APPROVED</strong>!</p>
        <p>We look forward to seeing you at the scheduled time.</p>
        """
    else:
        status_color = "#EF4444"  # Red
        status_text = "DECLINED"
        reason_text = "the time slot is already taken" if decline_reason == "time_taken" else "we are currently out of service"
        message = f"""
        <p>Unfortunately, your booking has been <strong style="color: {status_color};">DECLINED</strong> because {reason_text}.</p>
        <p>Please visit our website to reschedule your appointment at a different time.</p>
        """
    
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd;">
                <h1 style="color: #0EA5E9; text-align: center;">CEEDD</h1>
                <h2 style="color: #0F172A;">Booking Update</h2>
                <p>Dear {booking['name']},</p>
                {message}
                <div style="background-color: #F8FAFC; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Booking Details:</strong></p>
                    <p><strong>Service Package:</strong> {booking['service_package'].upper()}</p>
                    <p><strong>Date:</strong> {booking['date']}</p>
                    <p><strong>Time:</strong> {booking['time']}</p>
                    <p><strong>Status:</strong> <span style="color: {status_color}; font-weight: bold;">{status_text}</span></p>
                </div>
                <p>If you have any questions, please contact us at +90 533 824 02 24</p>
                <p style="margin-top: 30px;">Best regards,<br><strong>CEEDD Team</strong></p>
            </div>
        </body>
    </html>
    """
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [booking['email']],
            "subject": f"CEEDD - Booking {status_text}",
            "html": html_content
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Status email sent to {booking['email']}")
    except Exception as e:
        logger.error(f"Failed to send status email: {str(e)}")

# Routes
@api_router.get("/")
async def root():
    return {"message": "CEEDD Car Wash API"}

# Admin routes
@api_router.post("/admin/login", response_model=AdminToken)
async def admin_login(credentials: AdminLogin):
    admin_creds = await get_admin_credentials()
    password_hash = hashlib.sha256(credentials.password.encode()).hexdigest()
    
    if credentials.username != admin_creds['username'] or password_hash != admin_creds['password_hash']:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": credentials.username})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/admin/bookings", response_model=List[Booking])
async def get_admin_bookings(username: str = Depends(verify_token)):
    bookings = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for booking in bookings:
        if isinstance(booking['created_at'], str):
            booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return bookings

@api_router.put("/admin/bookings/{booking_id}/approve")
async def approve_booking(booking_id: str, username: str = Depends(verify_token)):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Update status
    await db.bookings.update_one({"id": booking_id}, {"$set": {"status": "approved"}})
    
    # Update customer loyalty with approved booking
    asyncio.create_task(update_customer_loyalty(booking, is_approved=True))
    
    # Send approval email to customer
    asyncio.create_task(send_booking_status_email(booking, "approved"))
    
    return {"message": "Booking approved and email sent", "booking_id": booking_id}

@api_router.put("/admin/bookings/{booking_id}/decline")
async def decline_booking(booking_id: str, update: BookingUpdate, username: str = Depends(verify_token)):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Update status and reason
    await db.bookings.update_one(
        {"id": booking_id}, 
        {"$set": {"status": "declined", "decline_reason": update.decline_reason}}
    )
    
    # Send decline email to customer
    asyncio.create_task(send_booking_status_email(booking, "declined", update.decline_reason))
    
    return {"message": "Booking declined and email sent", "booking_id": booking_id}

# Booking routes
@api_router.post("/bookings", response_model=Booking)
async def create_booking(input: BookingCreate):
    booking_dict = input.model_dump()
    booking_obj = Booking(**booking_dict)
    
    doc = booking_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.bookings.insert_one(doc)
    
    # Send email confirmation to customer
    asyncio.create_task(send_booking_email(booking_obj))
    
    # Send notification to admin
    asyncio.create_task(send_admin_notification(booking_obj))
    
    # Update customer loyalty tracking
    asyncio.create_task(update_customer_loyalty(doc, is_approved=False))
    
    return booking_obj

@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings():
    bookings = await db.bookings.find({}, {"_id": 0}).to_list(1000)
    
    for booking in bookings:
        if isinstance(booking['created_at'], str):
            booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return bookings

# Contact routes
@api_router.post("/contacts", response_model=Contact)
async def create_contact(input: ContactCreate):
    contact_dict = input.model_dump()
    contact_obj = Contact(**contact_dict)
    
    doc = contact_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.contacts.insert_one(doc)
    return contact_obj

@api_router.get("/contacts", response_model=List[Contact])
async def get_contacts():
    contacts = await db.contacts.find({}, {"_id": 0}).to_list(1000)
    
    for contact in contacts:
        if isinstance(contact['created_at'], str):
            contact['created_at'] = datetime.fromisoformat(contact['created_at'])
    
    return contacts

# Services routes
@api_router.get("/services", response_model=List[Service])
async def get_services():
    services = [
        {
            "id": "1",
            "title": "Exterior Wash",
            "description": "Professional hand wash with premium foam and microfiber towels",
            "icon": "Droplet"
        },
        {
            "id": "2",
            "title": "Interior Detailing",
            "description": "Deep cleaning of interior surfaces, vacuum, and conditioning",
            "icon": "Sparkles"
        },
        {
            "id": "3",
            "title": "Wheel & Tire Care",
            "description": "Thorough cleaning and shine for wheels, tires, and wheel wells",
            "icon": "Circle"
        },
        {
            "id": "4",
            "title": "Wax & Polish",
            "description": "Premium wax application for lasting shine and protection",
            "icon": "Gem"
        },
        {
            "id": "5",
            "title": "Engine Bay Cleaning",
            "description": "Safe degreasing and detailing of your engine compartment",
            "icon": "Zap"
        },
        {
            "id": "6",
            "title": "Headlight Restoration",
            "description": "Remove oxidation and restore clarity to foggy headlights",
            "icon": "Lightbulb"
        }
    ]
    return services

# Packages routes
@api_router.get("/packages", response_model=List[Package])
async def get_packages():
    packages = [
        {
            "id": "1",
            "name": "Basic",
            "price": 500,
            "vehicle_type": "regular",
            "features": []
        },
        {
            "id": "2",
            "name": "Deluxe",
            "price": 850,
            "vehicle_type": "regular",
            "features": []
        },
        {
            "id": "3",
            "name": "Ultimate",
            "price": 1250,
            "vehicle_type": "regular",
            "features": []
        }
    ]
    return packages


# Settings routes
@api_router.get("/settings")
async def get_settings():
    settings = await db.settings.find_one({}, {"_id": 0})
    if not settings:
        # Return default settings
        default_settings = {
            "pricing": {
                "basic": 500,
                "deluxe": 850,
                "ultimate": 1250
            },
            "contact": {
                "phone": "+90 533 824 02 24",
                "email": "lefkosaotoyikama@gmail.com",
                "address1": "Şehit Agah Top Sokak",
                "address2": "Lefkoşa, North Cyprus",
                "working_hours": {
                    "weekday": "Mon - Fri: 8 am - 6 pm",
                    "weekend": "Sat - Sun: 9 am - 5 pm"
                }
            },
            "social_media": {
                "facebook": "#",
                "twitter": "#",
                "instagram": "#",
                "linkedin": "#",
                "youtube": "#"
            }
        }
        await db.settings.insert_one(default_settings)
        return default_settings
    return settings

@api_router.put("/admin/settings")
async def update_settings(update: SettingsUpdate, username: str = Depends(verify_token)):
    current_settings = await db.settings.find_one({}, {"_id": 0})
    
    if not current_settings:
        current_settings = {
            "pricing": {"basic": 500, "deluxe": 850, "ultimate": 1250},
            "contact": {},
            "social_media": {}
        }
    
    if update.pricing:
        current_settings['pricing'] = update.pricing
    if update.contact:
        current_settings['contact'] = update.contact
    if update.social_media:
        current_settings['social_media'] = update.social_media
    
    await db.settings.update_one({}, {"$set": current_settings}, upsert=True)
    return {"message": "Settings updated successfully", "settings": current_settings}

# Gallery routes
@api_router.get("/gallery")
async def get_gallery_images():
    images = await db.gallery.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for image in images:
        if isinstance(image.get('created_at'), str):
            image['created_at'] = datetime.fromisoformat(image['created_at'])
    
    return images

@api_router.post("/admin/gallery")
async def add_gallery_image(image: GalleryImageCreate, username: str = Depends(verify_token)):
    image_obj = GalleryImage(**image.model_dump())
    doc = image_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.gallery.insert_one(doc)
    return image_obj

@api_router.delete("/admin/gallery/{image_id}")
async def delete_gallery_image(image_id: str, username: str = Depends(verify_token)):
    # First get the image to check if it's a local file
    image = await db.gallery.find_one({"id": image_id}, {"_id": 0})
    if image:
        # If it's a local uploaded file, delete it
        url = image.get('url', '')
        if '/uploads/' in url:
            filename = url.split('/uploads/')[-1]
            file_path = UPLOAD_DIR / filename
            if file_path.exists():
                file_path.unlink()
    
    result = await db.gallery.delete_one({"id": image_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Image not found")
    return {"message": "Image deleted successfully"}


# ============== FILE UPLOAD ==============

@api_router.post("/admin/upload")
async def upload_file(
    file: UploadFile = File(...),
    category: str = "exterior",
    username: str = Depends(verify_token)
):
    """Upload a file and return its URL"""
    # Validate file type
    allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type. Only images allowed.")
    
    # Generate unique filename
    file_ext = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    unique_filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create gallery entry with API path (for Kubernetes compatibility)
    image_url = f"/api/uploads/{unique_filename}"
    image_obj = GalleryImage(
        url=image_url,
        category=category
    )
    doc = image_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.gallery.insert_one(doc)
    
    return {
        "message": "File uploaded successfully",
        "url": image_url,
        "image": image_obj.model_dump()
    }


# ============== ADMIN CREDENTIALS MANAGEMENT ==============

@api_router.get("/admin/profile")
async def get_admin_profile(username: str = Depends(verify_token)):
    """Get current admin profile info"""
    creds = await get_admin_credentials()
    return {
        "username": creds['username'],
        "email": creds.get('email', ADMIN_EMAIL)
    }

@api_router.put("/admin/change-password")
async def change_password(request: ChangePasswordRequest, username: str = Depends(verify_token)):
    """Change admin password"""
    creds = await get_admin_credentials()
    current_hash = hashlib.sha256(request.current_password.encode()).hexdigest()
    
    if current_hash != creds['password_hash']:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    new_hash = hashlib.sha256(request.new_password.encode()).hexdigest()
    await db.admin_credentials.update_one(
        {"id": "admin_creds"},
        {"$set": {"password_hash": new_hash}}
    )
    
    return {"message": "Password changed successfully"}

@api_router.put("/admin/change-username")
async def change_username(request: ChangeUsernameRequest, username: str = Depends(verify_token)):
    """Change admin username"""
    creds = await get_admin_credentials()
    password_hash = hashlib.sha256(request.password.encode()).hexdigest()
    
    if password_hash != creds['password_hash']:
        raise HTTPException(status_code=400, detail="Password is incorrect")
    
    await db.admin_credentials.update_one(
        {"id": "admin_creds"},
        {"$set": {"username": request.new_username}}
    )
    
    # Return new token with new username
    access_token = create_access_token({"sub": request.new_username})
    return {"message": "Username changed successfully", "access_token": access_token, "new_username": request.new_username}

@api_router.put("/admin/change-email")
async def change_admin_email(email: str, username: str = Depends(verify_token)):
    """Change admin recovery email"""
    await db.admin_credentials.update_one(
        {"id": "admin_creds"},
        {"$set": {"email": email}}
    )
    return {"message": "Email updated successfully"}

@api_router.post("/admin/forgot-password")
async def forgot_password(request: ForgotPasswordRequest):
    """Send password reset email"""
    creds = await get_admin_credentials()
    
    if request.email != creds.get('email', ADMIN_EMAIL):
        # Don't reveal if email exists - security best practice
        return {"message": "If an account exists with this email, a reset link has been sent"}
    
    # Generate reset token
    reset_token = str(uuid.uuid4())
    expires = datetime.now(timezone.utc) + timedelta(hours=1)
    
    await db.admin_credentials.update_one(
        {"id": "admin_creds"},
        {"$set": {"reset_token": reset_token, "reset_token_expires": expires.isoformat()}}
    )
    
    # Send reset email
    if RESEND_API_KEY:
        reset_url = f"https://ceedd-demo.preview.emergentagent.com/admin/reset-password?token={reset_token}"
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd;">
                    <h1 style="color: #0EA5E9; text-align: center;">CEEDD</h1>
                    <h2 style="color: #0F172A;">Password Reset Request</h2>
                    <p>You requested to reset your admin password. Click the button below to reset:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="{reset_url}" 
                           style="display: inline-block; background-color: #0EA5E9; color: white; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 5px;">
                            RESET PASSWORD
                        </a>
                    </div>
                    <p style="color: #64748B; font-size: 12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
                </div>
            </body>
        </html>
        """
        try:
            params = {
                "from": SENDER_EMAIL,
                "to": [request.email],
                "subject": "Password Reset - CEEDD Admin",
                "html": html_content
            }
            await asyncio.to_thread(resend.Emails.send, params)
            logger.info(f"Password reset email sent to {request.email}")
        except Exception as e:
            logger.error(f"Failed to send reset email: {str(e)}")
    
    return {"message": "If an account exists with this email, a reset link has been sent"}

@api_router.post("/admin/reset-password")
async def reset_password(request: ResetPasswordRequest):
    """Reset password using token"""
    creds = await get_admin_credentials()
    
    if not creds.get('reset_token') or creds['reset_token'] != request.token:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    
    # Check expiry
    if creds.get('reset_token_expires'):
        expires = datetime.fromisoformat(creds['reset_token_expires'].replace('Z', '+00:00'))
        if datetime.now(timezone.utc) > expires:
            raise HTTPException(status_code=400, detail="Reset token has expired")
    
    # Update password and clear token
    new_hash = hashlib.sha256(request.new_password.encode()).hexdigest()
    await db.admin_credentials.update_one(
        {"id": "admin_creds"},
        {"$set": {"password_hash": new_hash, "reset_token": None, "reset_token_expires": None}}
    )
    
    return {"message": "Password reset successfully"}


# ============== STATS & ANALYTICS ==============

@api_router.get("/admin/stats")
async def get_dashboard_stats(username: str = Depends(verify_token)):
    """Get comprehensive dashboard statistics"""
    bookings = await db.bookings.find({}, {"_id": 0}).to_list(10000)
    settings = await db.settings.find_one({}, {"_id": 0})
    pricing = settings.get('pricing', {"basic": 500, "deluxe": 850, "ultimate": 1250}) if settings else {"basic": 500, "deluxe": 850, "ultimate": 1250}
    
    # Basic stats
    total_bookings = len(bookings)
    pending = len([b for b in bookings if b.get('status') == 'pending'])
    approved = len([b for b in bookings if b.get('status') == 'approved'])
    declined = len([b for b in bookings if b.get('status') == 'declined'])
    
    # Revenue calculation
    total_revenue = 0
    for b in bookings:
        if b.get('status') == 'approved':
            pkg = b.get('service_package', '').lower()
            if pkg in pricing:
                total_revenue += pricing[pkg]
    
    # Bookings by package
    package_stats = {}
    for b in bookings:
        pkg = b.get('service_package', 'unknown').lower()
        if pkg not in package_stats:
            package_stats[pkg] = 0
        package_stats[pkg] += 1
    
    # Bookings over time (last 30 days)
    now = datetime.now(timezone.utc)
    thirty_days_ago = now - timedelta(days=30)
    daily_bookings = {}
    
    for b in bookings:
        created = b.get('created_at')
        if isinstance(created, str):
            try:
                created = datetime.fromisoformat(created.replace('Z', '+00:00'))
            except:
                continue
        
        if created and created >= thirty_days_ago:
            day_key = created.strftime('%Y-%m-%d')
            if day_key not in daily_bookings:
                daily_bookings[day_key] = {"total": 0, "approved": 0, "revenue": 0}
            daily_bookings[day_key]['total'] += 1
            if b.get('status') == 'approved':
                daily_bookings[day_key]['approved'] += 1
                pkg = b.get('service_package', '').lower()
                if pkg in pricing:
                    daily_bookings[day_key]['revenue'] += pricing[pkg]
    
    # Convert to sorted list
    trends = []
    for date_str in sorted(daily_bookings.keys()):
        trends.append({
            "date": date_str,
            **daily_bookings[date_str]
        })
    
    # Unique customers
    unique_customers = len(set([b.get('phone', '') or b.get('email', '') for b in bookings]))
    
    # Repeat customers
    customer_counts = {}
    for b in bookings:
        key = b.get('phone', '') or b.get('email', '')
        if key:
            if key not in customer_counts:
                customer_counts[key] = 0
            customer_counts[key] += 1
    
    repeat_customers = len([c for c, count in customer_counts.items() if count > 1])
    
    return {
        "overview": {
            "total_bookings": total_bookings,
            "pending": pending,
            "approved": approved,
            "declined": declined,
            "total_revenue": total_revenue,
            "unique_customers": unique_customers,
            "repeat_customers": repeat_customers,
            "conversion_rate": round((approved / total_bookings * 100) if total_bookings > 0 else 0, 1)
        },
        "package_distribution": package_stats,
        "trends": trends,
        "top_packages": sorted(package_stats.items(), key=lambda x: x[1], reverse=True)[:3]
    }


# ============== CUSTOMER LOYALTY ==============

def calculate_loyalty_tier(approved_bookings: int, total_spent: float) -> str:
    """Calculate loyalty tier based on bookings and spending"""
    if approved_bookings >= 20 or total_spent >= 20000:
        return "platinum"
    elif approved_bookings >= 10 or total_spent >= 10000:
        return "gold"
    elif approved_bookings >= 5 or total_spent >= 4000:
        return "silver"
    return "bronze"

async def update_customer_loyalty(booking: dict, is_approved: bool = False):
    """Update or create customer loyalty record"""
    phone = booking.get('phone', '')
    email = booking.get('email', '')
    
    if not phone and not email:
        return
    
    # Find existing customer by phone or email
    customer = await db.loyalty_customers.find_one(
        {"$or": [{"phone": phone}, {"email": email}]},
        {"_id": 0}
    )
    
    settings = await db.settings.find_one({}, {"_id": 0})
    pricing = settings.get('pricing', {"basic": 500, "deluxe": 850, "ultimate": 1250}) if settings else {"basic": 500, "deluxe": 850, "ultimate": 1250}
    
    pkg_price = pricing.get(booking.get('service_package', '').lower(), 0)
    now = datetime.now(timezone.utc)
    
    if customer:
        # Update existing customer
        update_data = {
            "total_bookings": customer['total_bookings'] + 1,
            "last_booking": now.isoformat()
        }
        
        if is_approved:
            update_data['approved_bookings'] = customer['approved_bookings'] + 1
            update_data['total_spent'] = customer['total_spent'] + pkg_price
            update_data['loyalty_tier'] = calculate_loyalty_tier(
                update_data['approved_bookings'],
                update_data['total_spent']
            )
        
        await db.loyalty_customers.update_one(
            {"id": customer['id']},
            {"$set": update_data}
        )
    else:
        # Create new customer
        new_customer = {
            "id": str(uuid.uuid4()),
            "phone": phone,
            "email": email,
            "name": booking.get('name', ''),
            "total_bookings": 1,
            "approved_bookings": 1 if is_approved else 0,
            "total_spent": pkg_price if is_approved else 0,
            "loyalty_tier": "bronze",
            "first_booking": now.isoformat(),
            "last_booking": now.isoformat(),
            "created_at": now.isoformat()
        }
        await db.loyalty_customers.insert_one(new_customer)

@api_router.get("/admin/loyalty-customers")
async def get_loyalty_customers(username: str = Depends(verify_token)):
    """Get all loyalty customers with their stats"""
    customers = await db.loyalty_customers.find({}, {"_id": 0}).sort("total_spent", -1).to_list(1000)
    
    tier_counts = {"platinum": 0, "gold": 0, "silver": 0, "bronze": 0}
    for c in customers:
        tier = c.get('loyalty_tier', 'bronze')
        tier_counts[tier] = tier_counts.get(tier, 0) + 1
    
    return {
        "customers": customers,
        "tier_summary": tier_counts,
        "total_customers": len(customers)
    }

@api_router.get("/admin/loyalty-customers/{customer_id}")
async def get_loyalty_customer(customer_id: str, username: str = Depends(verify_token)):
    """Get single customer loyalty details with booking history"""
    customer = await db.loyalty_customers.find_one({"id": customer_id}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Get customer's bookings
    bookings = await db.bookings.find(
        {"$or": [{"phone": customer['phone']}, {"email": customer['email']}]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return {
        "customer": customer,
        "bookings": bookings
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()