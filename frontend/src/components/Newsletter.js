import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post(`${API}/newsletter`, { email });
      setMessage('Thank you for subscribing!');
      setEmail('');
    } catch (error) {
      setMessage('Something went wrong. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-secondary/30 py-16 md:py-20" data-testid="newsletter-section">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Mail className="h-12 w-12 text-primary mx-auto mb-6" />
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Subscribe to Our Newsletter
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground mb-8">
          Get exclusive offers, updates, and delicious recipes delivered to your inbox.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="flex-1 h-12 rounded-lg border border-input bg-background px-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            data-testid="newsletter-email-input"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-3 text-base font-medium transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-lg disabled:opacity-50"
            data-testid="newsletter-submit-button"
          >
            {loading ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>

        {message && (
          <p
            className={`mt-4 text-sm ${
              message.includes('Thank you') ? 'text-primary' : 'text-destructive'
            }`}
            data-testid="newsletter-message"
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Newsletter;