import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  removeFromCart, 
  updateQuantity, 
  clearCart,
  selectCartItems,
  selectCartTotal
} from '../features/cart/cartSlice';
import { useValidateCartMutation } from '../features/cart/cartApi';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const [validatedItems, setValidatedItems] = useState([]);
  
  const [validateCart, { isLoading: loading }] = useValidateCartMutation();

  useEffect(() => {
    if (items.length > 0) {
      validateCartItems();
    }
  }, [items]);

  const validateCartItems = async () => {
    try {
      const response = await validateCart(items).unwrap();
      setValidatedItems(response.items);
      
      // Update cart with validated quantities
      response.items.forEach(item => {
        const cartItem = items.find(i => i.productId === item.productId);
        if (cartItem && cartItem.quantity > item.maxQuantity) {
          dispatch(updateQuantity({ 
            productId: item.productId, 
            quantity: item.maxQuantity 
          }));
          toast.warning(`${item.name} quantity adjusted to available stock`);
        }
      });
      
      // Remove unavailable items
      items.forEach(item => {
        const validItem = response.items.find(v => v.productId === item.productId);
        if (!validItem) {
          dispatch(removeFromCart(item.productId));
          toast.error(`${item.name} is no longer available`);
        }
      });
    } catch (error) {
      toast.error('Failed to validate cart items');
    }
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    const validatedItem = validatedItems.find(item => item.productId === productId);
    const maxQuantity = validatedItem ? validatedItem.maxQuantity : 10;
    
    if (newQuantity > maxQuantity) {
      toast.warning(`Maximum ${maxQuantity} items allowed`);
      return;
    }
    
    dispatch(updateQuantity({ productId, quantity: newQuantity }));
  };

  const handleRemoveItem = (productId, name) => {
    dispatch(removeFromCart(productId));
    toast.success(`${name} removed from cart`);
  };

  const handleClearCart = () => {
    dispatch(clearCart());
    toast.success('Cart cleared');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDEFEB] py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-white rounded w-1/4"></div>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-6 flex space-x-4">
                <div className="w-20 h-20 bg-gray-300 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#EDEFEB] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl p-12 shadow-lg">
            <ShoppingBag size={80} className="mx-auto mb-6 text-gray-400" />
            <h2 className="text-3xl font-bold text-[#21110e] mb-4 font-heading">
              Your Cart is Empty
            </h2>
            <p className="text-gray-600 mb-8 text-lg">
              Looks like you haven't added any items to your cart yet. 
              Start shopping to fill it up!
            </p>
            <Link 
              to="/"
              className="bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg px-8 py-3 inline-flex items-center space-x-2 font-semibold transition"
            >
              <ArrowLeft size={20} />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EDEFEB] py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-[#21110e] font-heading">
            Shopping Cart ({items.length} items)
          </h1>
          <button
            onClick={handleClearCart}
            className="text-red-600 hover:text-red-800 font-medium transition"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const validatedItem = validatedItems.find(v => v.productId === item.productId);
              const maxQuantity = validatedItem ? validatedItem.maxQuantity : 10;
              
              return (
                <div key={item.productId} className="bg-white rounded-lg p-6 shadow-md">
                  <div className="flex space-x-4">
                    <Link to={`/product/${item.productId}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg hover:scale-105 transition"
                      />
                    </Link>
                    
                    <div className="flex-1">
                      <Link 
                        to={`/product/${item.productId}`}
                        className="text-lg font-semibold text-[#21110e] hover:text-gray-700 transition line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <p className="text-gray-600 mt-1">
                        {formatPrice(item.price)} each
                      </p>
                      
                      {maxQuantity < 10 && (
                        <p className="text-orange-600 text-sm mt-1">
                          Only {maxQuantity} left in stock
                        </p>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end space-y-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                          className="p-2 hover:bg-gray-100 transition"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="px-4 py-2 border-x min-w-[50px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                          className="p-2 hover:bg-gray-100 transition"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      
                      {/* Item Total */}
                      <p className="font-bold text-[#21110e] text-lg">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(item.productId, item.name)}
                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-md sticky top-24">
              <h2 className="text-xl font-semibold text-[#21110e] mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(total)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-[#21110e]">Total</span>
                    <span className="text-lg font-bold text-[#21110e]">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleCheckout}
                className="w-full bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg py-3 font-semibold transition mb-4"
              >
                Proceed to Checkout
              </button>
              
              <Link
                to="/"
                className="w-full border border-[#21110e] text-[#21110e] hover:bg-[#21110e] hover:text-white rounded-lg py-3 font-semibold transition text-center block"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
