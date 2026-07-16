const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: String, required: true },
  image: { type: String, default: '' },
  badge: { type: String, default: '' },
  sku: { type: String, default: '' },
  fabric: { type: String, default: '100% Cotton Twill' },
  gsm: { type: Number, default: 280 },
  moq: { type: Number, default: 50 },
  availableColors: { type: [String], default: ['#1A2744', '#4A5568'] },
  colorNames: { type: [String], default: ['Navy', 'Slate'] },
  sizes: { type: [String], default: ['28', '30', '32', '34', '36', '38', '40', '42'] },
  gallery: { type: [String], default: [] },
  inStock: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);

