import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const WhatsAppButton = () => {
  const { t } = useTranslation();
  const phoneNumber = '+905338240224'; // WhatsApp format without spaces
  const message = encodeURIComponent(t('whatsapp.defaultMessage') || 'Hello, I would like to book a car wash appointment.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-button"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:bg-[#20BA5A] transition-all hover:scale-110 flex items-center justify-center group"
      aria-label="Book via WhatsApp"
    >
      <MessageCircle size={28} className="group-hover:animate-bounce" />
      <span className="absolute right-full mr-3 bg-[#25D366] text-white px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
        {t('whatsapp.bookNow') || 'Book via WhatsApp'}
      </span>
    </a>
  );
};

export default WhatsAppButton;