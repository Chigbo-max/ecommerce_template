import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  originalPrice: {
    type: Number,
    min: 0,
  },
  category: {
    type: String,
    required: true,
    enum: ['foundation', 'lipstick', 'eyeshadow', 'mascara', 'concealer', 'blush', 'bronzer', 'primer', 'accessories'],
  },
  brand: {
    type: String,
    trim: true,
  },
  images: [{
    type: String,
    required: true,
  }],
  specifications: {
    type: Map,
    of: String,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'out-of-stock'],
    default: 'active',
  },
  isOnSale: {
    type: Boolean,
    default: false,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  tags: [String],
}, {
  timestamps: true,
});

productSchema.virtual('isInStock').get(function () {
  return this.stock > 0 && this.status !== 'out-of-stock';
});

productSchema.virtual('salePercentage').get(function () {
  if (this.isOnSale && this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Product', productSchema);