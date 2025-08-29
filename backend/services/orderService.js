import Order from '../models/Order.js';
import Product from '../models/Product.js';

class OrderService {
  async createOrder(orderData, userId) {
    const { items, shippingAddress, paymentMethod, paymentReference } = orderData;
    
    let totalAmount = 0;
    const orderItems = [];
    
    // Validate and calculate total
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isInStock || product.stock < item.quantity) {
        throw new Error(`Product ${product?.name || 'Unknown'} is not available in requested quantity`);
      }
      
      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;
      
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });
    }
    
    const order = new Order({
      user: userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentReference,
      paymentStatus: paymentMethod === 'paystack' ? 'verified' : 'pending',
      status: paymentMethod === 'paystack' ? 'confirmed' : 'pending',
    });
    
    await order.save();
    await order.populate('items.product');
    
    // Update product stock
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }
    
    return order;
  }

  async getUserOrders(userId) {
    const orders = await Order.find({ user: userId })
      .populate('items.product')
      .sort({ createdAt: -1 });
    
    return orders;
  }

  async getOrderById(orderId, userId) {
    const order = await Order.findOne({ 
      _id: orderId, 
      user: userId 
    }).populate('items.product');
    
    if (!order) {
      throw new Error('Order not found');
    }
    
    return order;
  }

  async getAllOrders(filters = {}) {
    const { page = 1, limit = 10, status } = filters;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (status) {
      query.status = status;
    }
    
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Order.countDocuments(query);
    
    return {
      orders,
      pagination: {
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      },
    };
  }

  async verifyPayment(orderId) {
    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: 'verified', status: 'confirmed' },
      { new: true }
    ).populate('items.product');
    
    if (!order) {
      throw new Error('Order not found');
    }
    
    return order;
  }
}

export default new OrderService();