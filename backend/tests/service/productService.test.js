import productService from '../../backend/services/productService.js';
import Product from '../../backend/models/Product.js';

// Mock the Product model
jest.mock('../../backend/models/Product.js');

describe('ProductService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllProducts', () => {
    it('should return products with pagination', async () => {
      const mockProducts = [
        { _id: '1', name: 'Product 1', price: 100 },
        { _id: '2', name: 'Product 2', price: 200 }
      ];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockProducts)
      };

      Product.find.mockReturnValue(mockQuery);
      Product.countDocuments.mockResolvedValue(2);

      const result = await productService.getAllProducts({ page: 1, limit: 10 });

      expect(Product.find).toHaveBeenCalledWith({ status: 'active' });
      expect(result).toHaveProperty('products');
      expect(result).toHaveProperty('pagination');
      expect(result.products).toEqual(mockProducts);
      expect(result.pagination.total).toBe(2);
    });

    it('should filter products by category', async () => {
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([])
      };

      Product.find.mockReturnValue(mockQuery);
      Product.countDocuments.mockResolvedValue(0);

      await productService.getAllProducts({ category: 'lipstick' });

      expect(Product.find).toHaveBeenCalledWith({ 
        status: 'active', 
        category: 'lipstick' 
      });
    });

    it('should search products by name', async () => {
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([])
      };

      Product.find.mockReturnValue(mockQuery);
      Product.countDocuments.mockResolvedValue(0);

      await productService.getAllProducts({ search: 'lipstick' });

      expect(Product.find).toHaveBeenCalledWith({
        status: 'active',
        $or: [
          { name: { $regex: 'lipstick', $options: 'i' } },
          { description: { $regex: 'lipstick', $options: 'i' } },
          { brand: { $regex: 'lipstick', $options: 'i' } }
        ]
      });
    });
  });

  describe('getProductById', () => {
    it('should return product with related products', async () => {
      const mockProduct = {
        _id: '1',
        name: 'Product 1',
        category: 'lipstick',
        price: 100
      };

      const mockRelatedProducts = [
        { _id: '2', name: 'Related Product 1', category: 'lipstick' }
      ];

      const mockRelatedQuery = {
        limit: jest.fn().mockResolvedValue(mockRelatedProducts)
      };

      Product.findById.mockResolvedValue(mockProduct);
      Product.find.mockReturnValue(mockRelatedQuery);

      const result = await productService.getProductById('1');

      expect(Product.findById).toHaveBeenCalledWith('1');
      expect(Product.find).toHaveBeenCalledWith({
        category: 'lipstick',
        _id: { $ne: '1' },
        status: 'active'
      });
      expect(result.product).toEqual(mockProduct);
      expect(result.relatedProducts).toEqual(mockRelatedProducts);
    });

    it('should throw error if product not found', async () => {
      Product.findById.mockResolvedValue(null);

      await expect(productService.getProductById('nonexistent'))
        .rejects.toThrow('Product not found');
    });
  });

  describe('createProduct', () => {
    it('should create a new product successfully', async () => {
      const productData = {
        name: 'New Product',
        price: 100,
        category: 'lipstick'
      };

      const mockFiles = [
        { path: 'https://cloudinary.com/image1.jpg' }
      ];

      const mockProduct = {
        ...productData,
        images: ['https://cloudinary.com/image1.jpg'],
        save: jest.fn().mockResolvedValue(true)
      };

      Product.mockImplementation(() => mockProduct);

      const result = await productService.createProduct(productData, mockFiles);

      expect(Product).toHaveBeenCalledWith({
        ...productData,
        images: ['https://cloudinary.com/image1.jpg']
      });
      expect(mockProduct.save).toHaveBeenCalled();
      expect(result).toEqual(mockProduct);
    });
  });
});