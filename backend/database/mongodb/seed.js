const mongoose = require('mongoose');
const Product = require('../../models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/jeans-factory';

async function seedMongo() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Product.deleteMany({});

    await Product.insertMany([
      // ===== JEANS =====
      {
        name: 'Classic Indigo Straight',
        description: 'Timeless straight-fit in deep indigo wash. Premium 12oz denim with reinforced stitching for durability.',
        price: '₹1,200',
        category: 'Jeans',
        image: '/src/assets/jeans/classic-indigo.png',
        badge: 'Bestseller',
        inStock: true,
      },
      {
        name: 'Midnight Black Slim',
        description: 'Sleek slim-fit in jet black. Stretch comfort denim with 2% elastane for all-day comfort.',
        price: '₹1,450',
        category: 'Jeans',
        image: '/src/assets/jeans/black-slim.png',
        badge: 'New',
        inStock: true,
      },
      {
        name: 'Bootcut Classic',
        description: 'Classic bootcut silhouette with a retro touch. Premium heavyweight denim for a structured look.',
        price: '₹1,350',
        category: 'Jeans',
        image: '/src/assets/jeans/bootcut-classic.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Light Wash Distressed',
        description: 'Trendy light wash with artful distressing. Soft-hand denim for a relaxed casual vibe.',
        price: '₹1,550',
        category: 'Jeans',
        image: '/src/assets/jeans/light-distressed.png',
        badge: 'Trending',
        inStock: true,
      },
      {
        name: 'Raw Selvedge Denim',
        description: 'Unwashed raw selvedge denim — develops unique fades over time. For the true denim connoisseur.',
        price: '₹2,200',
        category: 'Jeans',
        image: '/src/assets/jeans/raw-selvedge.png',
        badge: 'Premium',
        inStock: true,
      },

      // ===== PANTS =====
      {
        name: 'Khaki Classic Chinos',
        description: 'Versatile khaki chinos with a tailored fit. Perfect for office or casual outings.',
        price: '₹1,100',
        category: 'Chinos',
        image: '/src/assets/pants/khaki-chinos.png',
        badge: 'Bestseller',
        inStock: true,
      },
      {
        name: 'Navy Formal Trousers',
        description: 'Elegant navy formal trousers with crisp pleats. Ideal for professional and formal occasions.',
        price: '₹1,600',
        category: 'Formal',
        image: '/src/assets/pants/navy-formal-trousers.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Sage Green Trousers',
        description: 'Contemporary sage green trousers with a relaxed fit. Soft cotton blend for ultimate comfort.',
        price: '₹1,350',
        category: 'Casual',
        image: '/src/assets/pants/sage-green-trousers.png',
        badge: 'New',
        inStock: true,
      },
      {
        name: 'Teal Blue Chinos',
        description: 'Bold teal blue chinos with stretch fabric. A standout piece for the modern wardrobe.',
        price: '₹1,250',
        category: 'Chinos',
        image: '/src/assets/pants/teal-blue-chinos.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Teal Formal Pants',
        description: 'Sophisticated teal formal pants with a slim profile. Wrinkle-resistant fabric for a polished look.',
        price: '₹1,700',
        category: 'Formal',
        image: '/src/assets/pants/teal-formal-pants.png',
        badge: 'Premium',
        inStock: true,
      },
      {
        name: 'Brown Casual Pants',
        description: 'Rich brown casual pants with a comfortable relaxed fit. Perfect for weekend outings.',
        price: '₹1,150',
        category: 'Casual',
        image: '/src/assets/pants/brown-folded.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Steel Blue Trousers',
        description: 'Modern steel blue trousers crafted from premium cotton. Versatile enough for any occasion.',
        price: '₹1,400',
        category: 'Formal',
        image: '/src/assets/pants/steel-blue-folded.png',
        badge: 'New',
        inStock: true,
      },
      {
        name: 'Green Cargo Pants',
        description: 'Functional green cargo pants with multiple pockets. Durable fabric for outdoor adventures.',
        price: '₹1,300',
        category: 'Casual',
        image: '/src/assets/pants/green-folded.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Navy Slim Chinos',
        description: 'Slim-fit navy chinos with stretch for mobility. A modern staple for the smart-casual dresser.',
        price: '₹1,200',
        category: 'Chinos',
        image: '/src/assets/pants/navy-folded.png',
        badge: 'Trending',
        inStock: true,
      },
      {
        name: 'Khaki Relaxed Fit',
        description: 'Relaxed-fit khaki pants for laid-back style. Breathable cotton for warm weather comfort.',
        price: '₹1,050',
        category: 'Casual',
        image: '/src/assets/pants/khaki-folded.png',
        badge: '',
        inStock: true,
      },
      {
        name: 'Teal Comfort Pants',
        description: 'Ultra-comfortable teal pants with an elastic waistband. Ideal for travel and leisure.',
        price: '₹1,150',
        category: 'Casual',
        image: '/src/assets/pants/teal-folded.png',
        badge: '',
        inStock: true,
      },
    ]);

    console.log('✓ 16 products seeded in MongoDB successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding MongoDB:', error);
    process.exit(1);
  }
}

seedMongo();
