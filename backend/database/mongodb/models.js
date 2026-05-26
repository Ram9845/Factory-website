const mongoose = require('mongoose');

// ============================================================
// PRODUCT MODEL (MongoDB)
// Stores flexible data like images, detailed descriptions,
// specifications, and embedded comments/reviews.
// ============================================================
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  images: [{ type: String }], // e.g. ['/assets/img1.png', '/assets/img2.png']
  badge: { type: String },    // e.g. 'Bestseller', 'New'
  
  // Additional flexible details
  fabric: { type: String },
  fitType: { type: String },
  washType: { type: String },
  availableSizes: [{ type: String }],

  // Embedded Reviews/Comments
  comments: [{
    user_id: { type: String, required: true }, // References PostgreSQL User UUID
    user_name: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    created_at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

module.exports = { Product };
