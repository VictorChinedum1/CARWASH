# CEEDD - Product Requirements Document

## Original Problem Statement
Build a modern, full-stack car wash website named "CEEDD" (formerly "Lefkosa Oto Yıkama") with:
- Multi-page website (Home, About, Services, Pricing, Gallery, Contact)
- Language toggle (English/Turkish) - Both public site and admin panel
- Pricing in Turkish Lira (₺)
- Booking system with email confirmations
- Admin dashboard with content management
- Stats dashboard with booking trends
- Customer loyalty tracking system
- Admin password/username recovery
- Gallery image file upload (from device/mobile)

## Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, i18next
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Email**: Resend API
- **File Storage**: Local uploads served via FastAPI

## What's Implemented

### Core Website (100%)
- [x] Homepage with hero, services preview, testimonials
- [x] Services page with 6 service cards
- [x] Pricing page with 3 packages (dynamic from settings)
- [x] Gallery page with category filters (shows uploaded images only)
- [x] Contact page with form and Google Maps embed
- [x] About page
- [x] EN/TR language toggle
- [x] Fully responsive design (mobile, tablet, desktop)

### Booking System (100%)
- [x] Booking form with vehicle type, package, date/time selection
- [x] Dynamic pricing in package dropdown (from admin settings)
- [x] Email confirmation to customer (Resend)
- [x] Admin notification email on new booking
- [x] Email notifications for booking approval/decline

### Admin Dashboard (100%)
- [x] Secure login with dynamic credentials
- [x] View all bookings with stats
- [x] Filter bookings by status
- [x] Approve/Decline bookings with reason
- [x] Settings page for content management
- [x] Analytics dashboard with trends
- [x] Customer loyalty program
- [x] Profile management (change password/username)
- [x] Password recovery via email
- [x] EN/TR language toggle in admin panel
- [x] Gallery image file upload (from device/mobile)

### Admin Features
- [x] `/admin/stats` - Analytics with revenue, customers, trends
- [x] `/admin/loyalty` - Customer loyalty tiers (Bronze, Silver, Gold, Platinum)
- [x] `/admin/profile` - Change password, username, recovery email
- [x] Password reset via email link

### Dynamic Content (100%)
- [x] Pricing fetched from settings API
- [x] Gallery images from gallery API (user-uploaded only)
- [x] Footer contact info from settings API
- [x] Footer social links from settings API

## Recent Updates (Feb 18, 2025)

### Rebranding Complete
- Site renamed from "Lefkosa Oto Yıkama" to "CEEDD"
- Updated all translations (English & Turkish)
- Updated navbar, footer, admin header, admin login logos
- Updated all email templates
- API root message updated to "CEEDD Car Wash API"

### SMS Notifications Removed
- Twilio integration completely removed
- Booking status notifications now sent via email only
- Approval and decline emails implemented

### Gallery Cleanup
- Removed placeholder/default images
- Gallery now shows only user-uploaded images
- Empty state shown when no images uploaded

## API Endpoints

### Public
- `GET /api/settings` - Get site settings
- `GET /api/gallery` - Get gallery images
- `POST /api/bookings` - Create booking
- `POST /api/contacts` - Submit contact form

### Admin (Authenticated)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile
- `PUT /api/admin/change-password` - Change password
- `PUT /api/admin/change-username` - Change username
- `PUT /api/admin/change-email` - Update recovery email
- `POST /api/admin/forgot-password` - Request password reset
- `POST /api/admin/reset-password` - Reset password with token
- `GET /api/admin/stats` - Dashboard analytics
- `GET /api/admin/loyalty-customers` - Loyalty program data

## Admin Access

**URL**: https://ceedd-demo.preview.emergentagent.com/admin

**Default Credentials**:
- Username: `admin`
- Password: `admin123`

**Recovery Email**: lefkosaotoyikama@gmail.com

You can change these credentials anytime from `/admin/profile`

## Future/Backlog
- [ ] Remove obsolete ThemeContext and CurrencyContext
- [ ] Add testimonials management in admin panel
- [ ] Add booking calendar view
- [ ] Email templates customization in admin

## Business Information
- **Business Name**: CEEDD
- **Phone**: +90 533 824 02 24
- **Email**: lefkosaotoyikama@gmail.com
- **Address**: Şehit Agah Top Sokak, Lefkoşa, North Cyprus
- **Working Hours**: Mon-Fri 8am-6pm, Sat-Sun 9am-5pm
