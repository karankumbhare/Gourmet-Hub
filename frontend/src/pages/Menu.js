import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Starters', 'Main Course', 'Desserts', 'Drinks'];

  // Sample menu data (will be replaced with API data)
  const sampleMenu = [
    {
      id: '1',
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce, parmesan cheese, croutons, and our signature Caesar dressing',
      price: 12.99,
      category: 'Starters',
      is_featured: true
    },
    {
      id: '2',
      name: 'Bruschetta',
      description: 'Toasted bread topped with fresh tomatoes, basil, garlic, and extra virgin olive oil',
      price: 10.99,
      category: 'Starters',
      is_featured: false
    },
    {
      id: '3',
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon grilled to perfection, served with seasonal vegetables and lemon butter sauce',
      price: 26.99,
      category: 'Main Course',
      is_featured: true
    },
    {
      id: '4',
      name: 'Ribeye Steak',
      description: 'Premium 12oz ribeye steak, grilled to your liking, served with mashed potatoes and asparagus',
      price: 34.99,
      category: 'Main Course',
      is_featured: true
    },
    {
      id: '5',
      name: 'Chicken Parmesan',
      description: 'Breaded chicken breast topped with marinara sauce and melted mozzarella, served with pasta',
      price: 22.99,
      category: 'Main Course',
      is_featured: false
    },
    {
      id: '6',
      name: 'Vegetarian Pasta',
      description: 'Fresh pasta with seasonal vegetables in a light garlic and olive oil sauce',
      price: 18.99,
      category: 'Main Course',
      is_featured: false
    },
    {
      id: '7',
      name: 'Tiramisu',
      description: 'Classic Italian dessert with layers of coffee-soaked ladyfingers and mascarpone cream',
      price: 8.99,
      category: 'Desserts',
      is_featured: true
    },
    {
      id: '8',
      name: 'Chocolate Lava Cake',
      description: 'Warm chocolate cake with a molten chocolate center, served with vanilla ice cream',
      price: 9.99,
      category: 'Desserts',
      is_featured: false
    },
    {
      id: '9',
      name: 'Cheesecake',
      description: 'Creamy New York-style cheesecake with a graham cracker crust and berry compote',
      price: 8.99,
      category: 'Desserts',
      is_featured: false
    },
    {
      id: '10',
      name: 'Fresh Lemonade',
      description: 'Homemade lemonade with fresh lemon juice and a hint of mint',
      price: 4.99,
      category: 'Drinks',
      is_featured: false
    },
    {
      id: '11',
      name: 'Cappuccino',
      description: 'Espresso with steamed milk and a layer of foam',
      price: 5.99,
      category: 'Drinks',
      is_featured: false
    },
    {
      id: '12',
      name: 'House Wine',
      description: 'Selection of red and white wines from our curated collection',
      price: 8.99,
      category: 'Drinks',
      is_featured: false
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
        // Use sample data if no items in database
        setMenuItems(sampleMenu);
        // Optionally seed the database
        seedDatabase();
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
      setMenuItems(sampleMenu);
    } finally {
      setLoading(false);
    }
  };

  const seedDatabase = async () => {
    try {
      for (const item of sampleMenu) {
        await axios.post(`${API}/menu`, {
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          is_featured: item.is_featured
        });
      }
    } catch (error) {
      console.error('Error seeding database:', error);
    }
  };

  const filteredItems = activeCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="menu-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4">
            Our Menu
          </p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
            Delicious Selections
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-muted-foreground max-w-2xl mx-auto">
            Explore our carefully crafted menu featuring fresh, locally-sourced ingredients
            and chef-inspired recipes.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12" data-testid="menu-categories">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeCategory === category
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
              data-testid={`category-${category.toLowerCase().replace(' ', '-')}`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading menu...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-border/50 hover:border-primary/20 transition-all duration-300 hover:shadow-lg"
                data-testid={`menu-item-${index}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold text-foreground">{item.name}</h3>
                      {item.is_featured && (
                        <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-medium">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="ml-4 text-xl font-bold text-primary whitespace-nowrap">
                    ${item.price.toFixed(2)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {filteredItems.length === 0 && !loading && (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No items found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;