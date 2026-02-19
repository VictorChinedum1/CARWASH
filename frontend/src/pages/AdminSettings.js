import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Upload, Image } from 'lucide-react';
import AdminHeader from '@/components/AdminHeader';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminSettings = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  
  const [settings, setSettings] = useState({
    pricing: { basic: 500, deluxe: 850, ultimate: 1250 },
    contact: {
      phone: '',
      email: '',
      address1: '',
      address2: '',
      working_hours: { weekday: '', weekend: '' },
    },
    social_media: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: '',
    },
  });
  const [galleryImages, setGalleryImages] = useState([]);
  const [newImageCategory, setNewImageCategory] = useState('exterior');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchSettings();
    fetchGallery();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API}/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchGallery = async () => {
    try {
      const response = await axios.get(`${API}/gallery`);
      setGalleryImages(response.data);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${API}/admin/settings`, settings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedFile) {
      toast.error('Please select an image file');
      return;
    }

    setIsUploading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('category', newImageCategory);

      await axios.post(`${API}/admin/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Image uploaded successfully!');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      fetchGallery();
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error(error.response?.data?.detail || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      await axios.delete(`${API}/admin/gallery/${imageId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Image deleted!');
      fetchGallery();
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Failed to delete image');
    }
  };

  const getImageUrl = (url) => {
    if (url.startsWith('http')) return url;
    // Handle both old format (/uploads/) and new format (/api/uploads/)
    if (url.startsWith('/uploads/')) {
      return `${BACKEND_URL}/api${url}`;
    }
    return `${BACKEND_URL}${url}`;
  };

  return (
    <div className="min-h-screen bg-surface" data-testid="admin-settings">
      <AdminHeader title={t('admin.settings')} />

      {/* Settings Content */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pricing */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6">{t('admin.pricing')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.basicPackage')} (₺)</label>
                  <input
                    type="number"
                    value={settings.pricing?.basic || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: { ...settings.pricing, basic: parseInt(e.target.value) || 0 },
                      })
                    }
                    data-testid="pricing-basic"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.deluxePackage')} (₺)</label>
                  <input
                    type="number"
                    value={settings.pricing?.deluxe || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: { ...settings.pricing, deluxe: parseInt(e.target.value) || 0 },
                      })
                    }
                    data-testid="pricing-deluxe"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.ultimatePackage')} (₺)</label>
                  <input
                    type="number"
                    value={settings.pricing?.ultimate || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: { ...settings.pricing, ultimate: parseInt(e.target.value) || 0 },
                      })
                    }
                    data-testid="pricing-ultimate"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Contact Information */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6">{t('admin.contactInfo')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.phone')}</label>
                  <input
                    type="text"
                    value={settings.contact?.phone || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, phone: e.target.value },
                      })
                    }
                    data-testid="contact-phone"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.email')}</label>
                  <input
                    type="email"
                    value={settings.contact?.email || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, email: e.target.value },
                      })
                    }
                    data-testid="contact-email"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.address1')}</label>
                  <input
                    type="text"
                    value={settings.contact?.address1 || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, address1: e.target.value },
                      })
                    }
                    data-testid="contact-address1"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.address2')}</label>
                  <input
                    type="text"
                    value={settings.contact?.address2 || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, address2: e.target.value },
                      })
                    }
                    data-testid="contact-address2"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.workingHoursWeekday')}</label>
                  <input
                    type="text"
                    value={settings.contact?.working_hours?.weekday || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: {
                          ...settings.contact,
                          working_hours: { ...settings.contact?.working_hours, weekday: e.target.value },
                        },
                      })
                    }
                    data-testid="contact-hours-weekday"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">{t('admin.workingHoursWeekend')}</label>
                  <input
                    type="text"
                    value={settings.contact?.working_hours?.weekend || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: {
                          ...settings.contact,
                          working_hours: { ...settings.contact?.working_hours, weekend: e.target.value },
                        },
                      })
                    }
                    data-testid="contact-hours-weekend"
                    className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Social Media Links */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6">{t('admin.socialMediaLinks')}</h2>
              <div className="space-y-4">
                {['facebook', 'twitter', 'instagram', 'linkedin', 'youtube'].map((platform) => (
                  <div key={platform}>
                    <label className="block text-sm font-bold uppercase mb-2">{platform}</label>
                    <input
                      type="text"
                      value={settings.social_media?.[platform] || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          social_media: { ...settings.social_media, [platform]: e.target.value },
                        })
                      }
                      data-testid={`social-${platform}`}
                      placeholder={`https://${platform}.com/...`}
                      className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {/* Gallery Images */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6">{t('admin.galleryImages')}</h2>

              {/* File Upload */}
              <div className="bg-surface border border-dashed border-border p-6 mb-6">
                <h3 className="font-bold uppercase mb-4 flex items-center">
                  <Upload className="mr-2 text-primary" size={20} />
                  {t('admin.uploadImage')}
                </h3>
                
                <div className="space-y-4">
                  {/* File Input */}
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      data-testid="gallery-file-input"
                      className="hidden"
                      id="gallery-upload"
                    />
                    <label
                      htmlFor="gallery-upload"
                      className="flex items-center justify-center w-full h-24 border-2 border-dashed border-border hover:border-primary cursor-pointer transition-colors bg-white"
                    >
                      {selectedFile ? (
                        <div className="flex items-center space-x-2">
                          <Image size={20} className="text-primary" />
                          <span className="text-sm">{selectedFile.name}</span>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Image size={24} className="mx-auto text-text-muted mb-2" />
                          <span className="text-sm text-text-muted">{t('admin.selectFile')}</span>
                        </div>
                      )}
                    </label>
                  </div>

                  {/* Category Select */}
                  <div className="flex space-x-4">
                    <select
                      value={newImageCategory}
                      onChange={(e) => setNewImageCategory(e.target.value)}
                      data-testid="gallery-category"
                      className="flex-1 bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                    >
                      <option value="exterior">{t('admin.exterior')}</option>
                      <option value="interior">{t('admin.interior')}</option>
                      <option value="detailing">{t('admin.detailing')}</option>
                    </select>
                    <button
                      onClick={handleUploadImage}
                      disabled={isUploading || !selectedFile}
                      data-testid="gallery-upload-btn"
                      className="flex items-center space-x-2 px-6 bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 transition-all"
                    >
                      <Plus size={18} />
                      <span>{isUploading ? '...' : t('admin.upload')}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Gallery Grid */}
              {galleryImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {galleryImages.map((image) => (
                    <div key={image.id} className="relative group">
                      <img
                        src={getImageUrl(image.url)}
                        alt={image.category}
                        className="w-full h-32 object-cover border border-border"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={() => handleDeleteImage(image.id)}
                          data-testid={`delete-image-${image.id}`}
                          className="p-2 bg-red-500 text-white hover:bg-red-600 transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs px-2 py-1 uppercase">
                        {image.category}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-text-muted py-8">{t('admin.noImages')}</p>
              )}
            </div>
          </AnimatedSection>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            data-testid="save-settings-btn"
            className="flex items-center space-x-3 px-12 py-4 bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 font-bold uppercase transition-all"
          >
            <Save size={20} />
            <span>{isSaving ? t('admin.saving') : t('admin.saveAllChanges')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
