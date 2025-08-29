import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const WhatsAppButton = () => {
  const location = useLocation();
  
  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }
  
  const whatsappNumber = '+2348021234567'; // Replace with actual business number
  const message = 'Hi, welcome to Pop Makeup, how can we help you today 🙂';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 z-40 animate-pulse hover:animate-none"
    >
      <MessageCircle size={24} />
    </a>
  );
};

export default WhatsAppButton;