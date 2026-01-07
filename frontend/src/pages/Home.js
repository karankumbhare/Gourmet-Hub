import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, UtensilsCrossed, Clock, Award, Users, Heart, Leaf } from 'lucide-react';
import Newsletter from '../components/Newsletter';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [stats, setStats] = useState({
    experience: 0,
    customers: 0,
    dishes: 0,
    chefs: 0
  });

  const heroImages = [
    {
      url: 'https://images.unsplash.com/photo-1762087577613-978bf9066d39?crop=entropy&cs=srgb&fm=jpg&q=85',
      title: 'Welcome to Gourmet Hub',
      subtitle: 'Where Every Meal is a Celebration'
    },
    {
      url: 'https://images.unsplash.com/photo-1735190093631-d66ecd1bc433?crop=entropy&cs=srgb&fm=jpg&q=85',
      title: 'Fresh Ingredients',
      subtitle: 'Crafted with Love and Care'
    },
    {
      url: 'https://images.unsplash.com/photo-1541401154946-62f8d84bd284?crop=entropy&cs=srgb&fm=jpg&q=85',
      title: 'Perfect Ambience',
      subtitle: 'For Your Special Moments'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStats();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    const statsElement = document.getElementById('stats-section');
    if (statsElement) {
      observer.observe(statsElement);
    }

    return () => {
      if (statsElement) {
        observer.unobserve(statsElement);
      }
    };
  }, []);

  const animateStats = () => {
    const targets = { experience: 15, customers: 10000, dishes: 250, chefs: 8 };
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      setStats({
        experience: Math.floor(targets.experience * progress),
        customers: Math.floor(targets.customers * progress),
        dishes: Math.floor(targets.dishes * progress),
        chefs: Math.floor(targets.chefs * progress)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setStats(targets);
      }
    }, interval);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  const features = [
    {
      icon: <Leaf className="h-8 w-8" />,
      title: 'Fresh Ingredients',
      description: 'Locally sourced, organic ingredients prepared daily for maximum freshness and flavor.'
    },
    {
      icon: <UtensilsCrossed className="h-8 w-8" />,
      title: 'Fine Dining Experience',
      description: 'Elegant atmosphere combined with exceptional service for a memorable dining experience.'
    },
    {
      icon: <Clock className="h-8 w-8" />,
      title: 'Fast Delivery',
      description: 'Quick and reliable delivery service bringing restaurant-quality meals to your door.'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Private Events',
      description: 'Host your special occasions in our private dining area with customized menus.'
    },
    {
      icon: <Award className="h-8 w-8" />,
      title: 'Award Winning',
      description: 'Recognized for culinary excellence and outstanding customer satisfaction.'
    },
    {
      icon: <Heart className="h-8 w-8" />,
      title: 'Family Friendly',
      description: 'A warm, welcoming environment perfect for families and friends to gather.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      text: 'The best dining experience we\'ve had! The food is absolutely delicious and the service is impeccable.',
      rating: 5
    },
    {
      name: 'Michael Chen',
      text: 'A perfect spot for family dinners. The atmosphere is cozy and the menu has something for everyone.',
      rating: 5
    },
    {
      name: 'Emily Davis',
      text: 'Outstanding quality and presentation. Every dish is a work of art. Highly recommend!',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden" data-testid="hero-section">
        {heroImages.map((image, index) => (
          <motion.div
            key={index}
            initial={false}
            animate={{
              opacity: currentSlide === index ? 1 : 0,
              scale: currentSlide === index ? 1 : 1.1
            }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${image.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-black/40" />
          </motion.div>
        ))}

        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6"
            data-testid="hero-title"
          >
            {heroImages[currentSlide].title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl leading-relaxed mb-8"
            data-testid="hero-subtitle"
          >
            {heroImages[currentSlide].subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              to="/menu"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-4 text-lg font-medium transition-all duration-300 hover:-translate-y-1 shadow-lg"
              data-testid="hero-menu-button"
            >
              View Menu
            </Link>
            <Link
              to="/reservations"
              className="border-2 border-white text-white hover:bg-white hover:text-primary rounded-full px-8 py-4 text-lg font-medium transition-all duration-300"
              data-testid="hero-reserve-button"
            >
              Book a Table
            </Link>
          </motion.div>
        </div>

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/30 hover:bg-white/50 rounded-full backdrop-blur-sm transition-colors"
          data-testid="hero-prev-button"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/30 hover:bg-white/50 rounded-full backdrop-blur-sm transition-colors"
          data-testid="hero-next-button"
          aria-label="Next slide"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === index ? 'bg-white w-8' : 'bg-white/50 w-2'
              }`}
              data-testid={`hero-indicator-${index}`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4"
            >
              Why Choose Us
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-semibold tracking-tight"
            >
              Our Special Features
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-8 rounded-2xl border border-border/50 hover:border-primary/20 transition-all duration-300 group hover:shadow-lg"
                data-testid={`feature-card-${index}`}
              >
                <div className="text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-2xl md:text-3xl font-medium mb-3">{feature.title}</h3>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 md:py-32 bg-secondary/30" data-testid="about-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <img
                src="https://images.unsplash.com/photo-1760431194368-f3983572c505?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Restaurant ambience"
                className="rounded-2xl w-full h-[500px] object-cover shadow-lg"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <p className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4">
                Our Story
              </p>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
                A Passion for Great Food
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground mb-6">
                For over 15 years, Gourmet Hub has been serving the community with delicious,
                home-style cooking in a warm and welcoming atmosphere. Our commitment to quality
                ingredients and exceptional service has made us a beloved local favorite.
              </p>
              <p className="text-base leading-relaxed text-muted-foreground mb-8">
                Every dish is prepared with care by our talented chefs who bring years of culinary
                expertise and a genuine love for creating memorable dining experiences.
              </p>
              <Link
                to="/menu"
                className="inline-block bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-4 text-lg font-medium transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-lg"
                data-testid="about-menu-button"
              >
                Explore Our Menu
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats-section" className="py-20 md:py-32" data-testid="stats-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2" data-testid="stat-experience">
                {stats.experience}+
              </div>
              <div className="text-base text-muted-foreground">Years of Experience</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2" data-testid="stat-customers">
                {stats.customers.toLocaleString()}+
              </div>
              <div className="text-base text-muted-foreground">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2" data-testid="stat-dishes">
                {stats.dishes}+
              </div>
              <div className="text-base text-muted-foreground">Dishes Served</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2" data-testid="stat-chefs">
                {stats.chefs}
              </div>
              <div className="text-base text-muted-foreground">Expert Chefs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 md:py-32 bg-secondary/30" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4"
            >
              Testimonials
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-semibold tracking-tight"
            >
              What Our Guests Say
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-8 rounded-2xl shadow-md"
                data-testid={`testimonial-card-${index}`}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg
                      key={i}
                      className="h-5 w-5 text-accent fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>
                <p className="text-base leading-relaxed text-muted-foreground mb-4">
                  "{testimonial.text}"
                </p>
                <p className="font-medium text-foreground">{testimonial.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-20 md:py-32" data-testid="location-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="h-[400px] rounded-2xl overflow-hidden"
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.2412648718453!2d-73.98823492346067!3d40.75889097138558!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25855c6480299%3A0x55194ec5a1ae072e!2sTimes%20Square!5e0!3m2!1sen!2sus!4v1703764800000!5m2!1sen!2sus"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Restaurant location"
                data-testid="location-map"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
                  Visit Us
                </h2>
                <div className="space-y-4 text-base text-muted-foreground">
                  <div>
                    <p className="font-medium text-foreground mb-1">Address</p>
                    <p>123 Restaurant Street, Food City, FC 12345</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-1">Phone</p>
                    <p>(555) 123-4567</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-1">Email</p>
                    <p>hello@gourmethub.com</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-1">Opening Hours</p>
                    <p>Monday - Friday: 11:00 AM - 10:00 PM</p>
                    <p>Saturday - Sunday: 10:00 AM - 11:00 PM</p>
                  </div>
                </div>
              </div>
              <Link
                to="/contact"
                className="inline-block bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-4 text-lg font-medium transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-lg"
                data-testid="location-contact-button"
              >
                Get in Touch
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <Newsletter />
    </div>
  );
};

export default Home;