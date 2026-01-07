import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Phone, Mail, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <UtensilsCrossed className="h-8 w-8" />
              <span className="text-2xl font-bold">Gourmet Hub</span>
            </div>
            <p className="text-sm leading-relaxed opacity-90">
              A family-friendly restaurant serving fresh, delicious meals in a welcoming atmosphere.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/menu" className="text-sm opacity-90 hover:opacity-100 transition-opacity" data-testid="footer-menu-link">Menu</Link></li>
              <li><Link to="/gallery" className="text-sm opacity-90 hover:opacity-100 transition-opacity" data-testid="footer-gallery-link">Gallery</Link></li>
              <li><Link to="/reservations" className="text-sm opacity-90 hover:opacity-100 transition-opacity" data-testid="footer-reservations-link">Reservations</Link></li>
              <li><Link to="/order" className="text-sm opacity-90 hover:opacity-100 transition-opacity" data-testid="footer-order-link">Order Online</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm opacity-90">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>123 Restaurant Street, Food City, FC 12345</span>
              </li>
              <li className="flex items-center gap-2 text-sm opacity-90">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>(555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2 text-sm opacity-90">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>hello@gourmethub.com</span>
              </li>
            </ul>
          </div>

          {/* Hours & Social */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Opening Hours</h3>
            <ul className="space-y-2 text-sm opacity-90 mb-6">
              <li>Mon-Fri: 11:00 AM - 10:00 PM</li>
              <li>Sat-Sun: 10:00 AM - 11:00 PM</li>
            </ul>
            <div className="flex gap-4">
              <a href="#" className="hover:opacity-80 transition-opacity" data-testid="footer-facebook-link" aria-label="Facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity" data-testid="footer-instagram-link" aria-label="Instagram">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity" data-testid="footer-twitter-link" aria-label="Twitter">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-12 pt-8 text-center text-sm opacity-90">
          <p>&copy; {new Date().getFullYear()} Gourmet Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;