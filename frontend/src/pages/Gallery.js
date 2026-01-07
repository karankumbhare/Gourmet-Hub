import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';

const Gallery = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Food', 'Interior', 'Events'];

  const galleryImages = [
    {
      url: 'https://images.unsplash.com/photo-1735190093631-d66ecd1bc433?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Food',
      alt: 'Gourmet dish'
    },
    {
      url: 'https://images.unsplash.com/photo-1541401154946-62f8d84bd284?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Food',
      alt: 'Food and wine pairing'
    },
    {
      url: 'https://images.unsplash.com/photo-1762087577613-978bf9066d39?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Interior',
      alt: 'Restaurant interior'
    },
    {
      url: 'https://images.unsplash.com/photo-1760431194368-f3983572c505?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Interior',
      alt: 'Outdoor seating'
    },
    {
      url: 'https://images.unsplash.com/photo-1741705407719-511609581dd1?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Interior',
      alt: 'Warm interior details'
    },
    {
      url: 'https://images.unsplash.com/photo-1578496780896-7081cc23c111?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Events',
      alt: 'Family dining'
    },
    {
      url: 'https://images.unsplash.com/photo-1681936488318-d7607d5472cd?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Events',
      alt: 'Group dining'
    },
    {
      url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Food',
      alt: 'Fresh salad'
    },
    {
      url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Food',
      alt: 'Breakfast dish'
    },
    {
      url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Interior',
      alt: 'Modern restaurant ambience'
    },
    {
      url: 'https://images.unsplash.com/photo-1529543544-b4c564db1d6b?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Events',
      alt: 'Special event setup'
    },
    {
      url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?crop=entropy&cs=srgb&fm=jpg&q=85',
      category: 'Food',
      alt: 'Gourmet pizza'
    }
  ];

  const filteredImages = activeFilter === 'All'
    ? galleryImages
    : galleryImages.filter(img => img.category === activeFilter);

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="gallery-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-sm font-medium tracking-wide uppercase text-muted-foreground mb-4">
            Gallery
          </p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
            Our Visual Story
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-muted-foreground max-w-2xl mx-auto">
            Take a glimpse into our restaurant, from mouthwatering dishes to memorable moments.
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12" data-testid="gallery-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeFilter === filter
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
              data-testid={`filter-${filter.toLowerCase()}`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <PhotoProvider
          maskOpacity={0.95}
          overlayRender={(props) => {
            return <div className="photo-view-content">{props.images}</div>;
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer"
                data-testid={`gallery-item-${index}`}
              >
                <PhotoView src={image.url}>
                  <img
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                    <span className="text-white text-sm font-medium">{image.category}</span>
                  </div>
                </PhotoView>
              </motion.div>
            ))}
          </div>
        </PhotoProvider>
      </div>
    </div>
  );
};

export default Gallery;