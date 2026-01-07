import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ShoppingCart, Plus, Minus, Trash2, User, Mail, Phone, MapPin } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Order = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    email: '',
    phone: '',
    delivery_address: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const sampleMenu = [
    {
      id: '1',
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce with parmesan',
      price: 12.99,
      category: 'Starters'
    },
    {
      id: '2',
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon with vegetables',
      price: 26.99,
      category: 'Main Course'
    },
    {
      id: '3',
      name: 'Ribeye Steak',
      description: '12oz premium ribeye steak',
      price: 34.99,
      category: 'Main Course'
    },
    {
      id: '4',
      name: 'Tiramisu',
      description: 'Classic Italian dessert',
      price: 8.99,
      category: 'Desserts'
    }
  ];

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get(`${API}/menu`);
      if (response.data && response.data.length > 0) {
        setMenuItems(response.data);
      } else {
        setMenuItems(sampleMenu);
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
      setMenuItems(sampleMenu);
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, change) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const orderData = {
      ...formData,
      items: cart.map(item => ({
        menu_item_id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      total_amount: getTotalAmount()
    };

    try {
      await axios.post(`${API}/orders`, orderData);
      setMessage('Order placed successfully! We\'ll send you a confirmation email shortly.');
      setCart([]);
      setShowCheckout(false);
      setFormData({
        customer_name: '',
        email: '',
        phone: '',
        delivery_address: ''
      });
    } catch (error) {
      setMessage('Something went wrong. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="order-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4">
            Order Online
          </p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
            Food Delivery
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-muted-foreground max-w-2xl mx-auto">
            Enjoy our delicious meals from the comfort of your home.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu Items */}
          <div className="lg:col-span-2 space-y-4">
            {menuItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="bg-white p-6 rounded-2xl border border-border/50 hover:border-primary/20 transition-all duration-300 flex justify-between items-center"
                data-testid={`order-item-${index}`}
              >
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-1">{item.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                  <p className="text-lg font-bold text-primary">${item.price.toFixed(2)}</p>
                </div>
                <button
                  onClick={() => addToCart(item)}
                  className="ml-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full p-3 transition-all duration-300 hover:-translate-y-1 shadow-md"
                  data-testid={`add-to-cart-${index}`}
                  aria-label={`Add ${item.name} to cart`}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </motion.div>
            ))}
          </div>

          {/* Cart */}
          <div className="lg:sticky lg:top-24 h-fit">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white p-6 rounded-2xl border border-border/50 shadow-lg"
              data-testid="cart-section"
            >
              <div className="flex items-center gap-2 mb-6">
                <ShoppingCart className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Your Cart</h2>
              </div>

              {cart.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item.id} className="flex justify-between items-center pb-4 border-b border-border/50">
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{item.name}</p>
                          <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:bg-secondary rounded"
                            data-testid={`decrease-quantity-${item.id}`}
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:bg-secondary rounded"
                            data-testid={`increase-quantity-${item.id}`}
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1 hover:bg-destructive/10 text-destructive rounded ml-2"
                            data-testid={`remove-from-cart-${item.id}`}
                            aria-label="Remove from cart"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border/50 pt-4 mb-6">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-primary">${getTotalAmount().toFixed(2)}</span>
                    </div>
                  </div>

                  {!showCheckout ? (
                    <button
                      onClick={() => setShowCheckout(true)}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 py-3 text-base font-medium transition-all duration-300 hover:-translate-y-1 shadow-md"
                      data-testid="proceed-checkout-button"
                    >
                      Proceed to Checkout
                    </button>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          <User className="inline h-4 w-4 mr-2" />
                          Name *
                        </label>
                        <input
                          type="text"
                          name="customer_name"
                          value={formData.customer_name}
                          onChange={handleChange}
                          required
                          className="w-full h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          data-testid="checkout-name-input"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          <Mail className="inline h-4 w-4 mr-2" />
                          Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          data-testid="checkout-email-input"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          <Phone className="inline h-4 w-4 mr-2" />
                          Phone *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          data-testid="checkout-phone-input"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          <MapPin className="inline h-4 w-4 mr-2" />
                          Delivery Address *
                        </label>
                        <textarea
                          name="delivery_address"
                          value={formData.delivery_address}
                          onChange={handleChange}
                          required
                          rows="3"
                          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          data-testid="checkout-address-textarea"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 py-3 text-base font-medium transition-all duration-300 disabled:opacity-50"
                        data-testid="place-order-button"
                      >
                        {loading ? 'Placing Order...' : 'Place Order'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowCheckout(false)}
                        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-full px-6 py-3 text-base font-medium transition-colors"
                        data-testid="cancel-checkout-button"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </>
              )}
            </motion.div>

            {message && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-lg text-center text-sm ${
                  message.includes('successfully')
                    ? 'bg-primary/10 text-primary'
                    : 'bg-destructive/10 text-destructive'
                }`}
                data-testid="order-message"
              >
                {message}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Order;