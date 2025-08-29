import mongoose from 'mongoose';
import { faker } from '@faker-js/faker';
import Product from './models/Product.js';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const categories = ['foundation', 'lipstick', 'eyeshadow', 'mascara', 'concealer', 'blush', 'bronzer', 'primer', 'accessories'];
const brands = ['Pop Makeup', 'Glam Beauty', 'Elite Cosmetics', 'Beauty Pro', 'Luxe Look'];

// Sample makeup product images from Pexels
const sampleImages = [
  'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg',
  'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg',
  'https://images.pexels.com/photos/3016433/pexels-photo-3016433.jpeg',
  'https://images.pexels.com/photos/2533269/pexels-photo-2533269.jpeg',
  'https://images.pexels.com/photos/3212434/pexels-photo-3212434.jpeg',
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pop-makeup');
    
    // Clear existing products
    await Product.deleteMany({});
    
    const products = [];
    
    for (let i = 0; i < 50; i++) {
      const category = faker.helpers.arrayElement(categories);
      const brand = faker.helpers.arrayElement(brands);
      const originalPrice = faker.number.float({ min: 2000, max: 50000, fractionDigits: 0 });
      const isOnSale = faker.datatype.boolean(0.3);
      const price = isOnSale ? originalPrice * 0.8 : originalPrice;
      
      products.push({
        name: `${brand} ${faker.commerce.productName()}`,
        description: faker.commerce.productDescription(),
        price: Math.round(price),
        originalPrice: isOnSale ? Math.round(originalPrice) : undefined,
        category,
        brand,
        images: faker.helpers.arrayElements(sampleImages, { min: 1, max: 3 }),
        stock: faker.number.int({ min: 0, max: 100 }),
        status: faker.helpers.arrayElement(['active', 'active', 'active', 'out-of-stock']),
        isOnSale,
        featured: faker.datatype.boolean(0.2),
        specifications: {
          'Weight': `${faker.number.int({ min: 5, max: 50 })}g`,
          'Color': faker.color.human(),
          'Finish': faker.helpers.arrayElement(['Matte', 'Glossy', 'Satin', 'Shimmer']),
          'Coverage': faker.helpers.arrayElement(['Light', 'Medium', 'Full']),
        },
        tags: faker.helpers.arrayElements(['waterproof', 'long-lasting', 'organic', 'cruelty-free', 'vegan'], { min: 1, max: 3 }),
      });
    }
    
    await Product.insertMany(products);
    
    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@popmakeup.com' });
    if (!adminExists) {
      const admin = new User({
        name: 'Pop Makeup Admin',
        email: 'admin@popmakeup.com',
        password: 'admin123',
        role: 'admin',
      });
      await admin.save();
      console.log('Admin user created: admin@popmakeup.com / admin123');
    }
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedProducts();