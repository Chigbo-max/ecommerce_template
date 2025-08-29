import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';

class ProductService {
  async getAllProducts(filters = {}) {
    const { category, search, featured, sort, page = 1, limit = 12 } = filters;
    
    let query = { status: 'active' };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }
    
    if (featured === 'true') {
      query.featured = true;
    }
    
    let sortOptions = {};
    switch (sort) {
      case 'price-low':
        sortOptions.price = 1;
        break;
      case 'price-high':
        sortOptions.price = -1;
        break;
      case 'newest':
        sortOptions.createdAt = -1;
        break;
      default:
        sortOptions.createdAt = -1;
    }
    
    const skip = (page - 1) * limit;
    
    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Product.countDocuments(query);
    
    return {
      products,
      pagination: {
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      },
    };
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }
    
    // Get related products from the same category
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      status: 'active',
    }).limit(4);
    
    return { product, relatedProducts };
  }

  async createProduct(productData, files) {
    try {
      // Handle image uploads to Cloudinary
      if (files && files.length > 0) {
        productData.images = files.map(file => file.path);
      }
      
      // Parse specifications if provided
      if (productData.specifications) {
        try {
          productData.specifications = JSON.parse(productData.specifications);
        } catch (e) {
          productData.specifications = {};
        }
      }
      
      const product = new Product(productData);
      await product.save();
      
      return product;
    } catch (error) {
      // Clean up uploaded images if product creation fails
      if (files && files.length > 0) {
        await Promise.all(
          files.map(file => this.deleteImageFromCloudinary(file.filename))
        );
      }
      throw error;
    }
  }

  async updateProduct(id, productData, files) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    // Handle new image uploads
    if (files && files.length > 0) {
      // Delete old images from Cloudinary
      if (product.images && product.images.length > 0) {
        await Promise.all(
          product.images.map(imageUrl => this.deleteImageFromCloudinary(imageUrl))
        );
      }
      
      productData.images = files.map(file => file.path);
    }

    // Parse specifications if provided
    if (productData.specifications) {
      try {
        productData.specifications = JSON.parse(productData.specifications);
      } catch (e) {
        productData.specifications = product.specifications || {};
      }
    }

    Object.assign(product, productData);
    await product.save();
    
    return product;
  }

  async deleteProduct(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    // Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      await Promise.all(
        product.images.map(imageUrl => this.deleteImageFromCloudinary(imageUrl))
      );
    }

    await Product.findByIdAndDelete(id);
    return { message: 'Product deleted successfully' };
  }

  async deleteImageFromCloudinary(imageUrl) {
    try {
      // Extract public_id from Cloudinary URL
      const publicId = imageUrl.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`pop-makeup/${publicId}`);
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
    }
  }

  async getCategories() {
    const categories = await Product.distinct('category', { status: 'active' });
    return { categories };
  }
}

export default new ProductService();