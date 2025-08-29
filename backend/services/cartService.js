import Product from '../models/Product.js';

class CartService {
  async validateCartItems(items) {
    const validatedItems = [];
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (product && product.isInStock) {
        validatedItems.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.images[0],
          quantity: Math.min(item.quantity, product.stock, 10),
          maxQuantity: Math.min(product.stock, 10),
        });
      }
    }
    
    return validatedItems;
  }
}

export default new CartService();