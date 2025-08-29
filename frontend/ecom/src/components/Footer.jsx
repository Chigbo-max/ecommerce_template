import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setLoading(true);
    try {
      await api.post('/newsletter/subscribe', { email });
      toast.success('Successfully subscribed to newsletter!');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <footer className="bg-[#21110e] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">PM</span>
              </div>
              <span className="text-xl font-bold">Pop Makeup</span>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Your go-to destination for premium makeup products and beauty essentials.
              Enhance your natural beauty with our curated collection.
            </p>
            
            {/* Social Media */}
            <div className="flex space-x-4">
              <a
                href="https://facebook.com/popmakeup"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-pink-300 transition"
              >
                <Facebook size={20} />
              </a>
              <a
                href="https://instagram.com/popmakeup"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-pink-300 transition"
              >
                <Instagram size={20} />
              </a>
              <a
                href="https://twitter.com/popmakeup"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-pink-300 transition"
              >
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <div className="space-y-2">
              <Link to="/" className="block text-gray-300 hover:text-pink-300 transition">
                Home
              </Link>
              <Link to="/about" className="block text-gray-300 hover:text-pink-300 transition">
                About Us
              </Link>
              <Link to="/cart" className="block text-gray-300 hover:text-pink-300 transition">
                Shopping Cart
              </Link>
              <Link to="/profile" className="block text-gray-300 hover:text-pink-300 transition">
                My Account
              </Link>
            </div>
          </div>
          
          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin size={16} className="text-pink-300" />
                <span className="text-gray-300 text-sm">
                  123 Beauty Street, Lagos, Nigeria
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone size={16} className="text-pink-300" />
                <span className="text-gray-300 text-sm">
                  +234 802 123 4567
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail size={16} className="text-pink-300" />
                <span className="text-gray-300 text-sm">
                  hello@popmakeup.com
                </span>
              </div>
            </div>
          </div>
          
          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Newsletter</h3>
            <p className="text-gray-300 text-sm">
              Subscribe to get updates on new products and exclusive offers.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/60 focus:bg-white/20 focus:border-pink-300 transition"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-4 py-2 transition disabled:opacity-50"
              >
                {loading ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
        
        {/* Bottom Section */}
        <div className="border-t border-white/10 pt-8 mt-12">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-300 text-sm">
              © 2025 Pop Makeup. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <Link to="/terms" className="text-gray-300 hover:text-pink-300 text-sm transition">
                Terms & Conditions
              </Link>
              <Link to="/return-policy" className="text-gray-300 hover:text-pink-300 text-sm transition">
                Return Policy
              </Link>
              <Link to="/privacy" className="text-gray-300 hover:text-pink-300 text-sm transition">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;