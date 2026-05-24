const mongoose = require('mongoose');
const { Product } = require('./models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/jeans-factory';

async function seedMongo() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Product.deleteMany({});

    await Product.insertMany([
      {
        _id: new mongoose.Types.ObjectId('64fc2e2f8d3a9b1c2e4f5a60'), // Fixed ID to match PostgreSQL seed
        name: 'Classic Indigo Straight',
        description: 'Timeless straight-fit in deep indigo wash. Premium 12oz denim.',
        price: 1200,
        category: 'Straight Fit',
        fabric: '100% Cotton Denim',
        fitType: 'Straight',
        washType: 'Indigo',
        availableSizes: ['28', '30', '32', '34', '36', '38', '40'],
        images: ['/assets/jeans/classic-indigo.png'],
        badge: 'Bestseller',
        comments: [
          {
            user_id: 'a0000000-0000-0000-0000-000000000002', // Matches PostgreSQL user
            user_name: 'Rahul Customer',
            rating: 5,
            comment: 'Amazing quality! Best jeans I have bought.'
          }
        ]
      },
      {
        name: 'Midnight Black Slim',
        description: 'Sleek slim-fit in jet black. Stretch comfort denim.',
        price: 1450,
        category: 'Slim Fit',
        fabric: '98% Cotton, 2% Elastane',
        fitType: 'Slim',
        availableSizes: ['28', '30', '32', '34', '36', '38'],
        images: ['/assets/jeans/black-slim.png'],
        badge: 'New',
        comments: []
      }
    ]);

    console.log('✓ Products seeded in MongoDB successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding MongoDB:', error);
    process.exit(1);
  }
}

seedMongo();
