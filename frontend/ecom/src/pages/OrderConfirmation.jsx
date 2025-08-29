import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle, Package, Truck, CreditCard, Download, ArrowLeft } from 'lucide-react';
import { useGetOrderByIdQuery } from '../features/orders/ordersApi';
import { selectIsAuthenticated } from '../features/auth/authSlice';

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  
  const { data, isLoading, error } = useGetOrderByIdQuery(orderId, {
    skip: !isAuthenticated
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-blue-600 bg-blue-100';
      case 'shipped': return 'text-purple-600 bg-purple-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'verified': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#EDEFEB] py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-white rounded w-1/3"></div>
            <div className="bg-white rounded-2xl p-8 space-y-4">
              <div className="h-6 bg-gray-300 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.order) {
    return (
      <div className="min-h-screen bg-[#EDEFEB] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl p-12 shadow-lg">
            <div className="text-red-500 mb-4">
              <Package size={64} className="mx-auto" />
            </div>
            <h2 className="text-2xl font-bold text-[#21110e] mb-4">Order Not Found</h2>
            <p className="text-gray-600 mb-8">
              We couldn't find the order you're looking for. It may have been removed or you don't have permission to view it.
            </p>
            <Link
              to="/"
              className="bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg px-6 py-3 inline-flex items-center space-x-2 font-semibold transition"
            >
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const order = data.order;

  return (
    <div className="min-h-screen bg-[#EDEFEB] py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-[#21110e] mb-2">Order Confirmed!</h1>
          <p className="text-gray-600 text-lg">
            Thank you for your purchase. Your order has been received and is being processed.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          {/* Order Header */}
          <div className="bg-[#21110e] text-white p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold mb-2">Order #{order.orderNumber}</h2>
                <p className="text-white/80">
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-NG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div className="mt-4 md:mt-0 text-right">
                <p className="text-2xl font-bold">{formatPrice(order.totalAmount)}</p>
                <div className="flex items-center justify-end space-x-2 mt-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>
                    Payment: {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Content */}
          <div className="p-6">
            {/* Order Items */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-[#21110e] mb-4">Items Ordered</h3>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item._id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.product.name}</h4>
                      <p className="text-sm text-gray-600">
                        {formatPrice(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-[#21110e]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-semibold text-[#21110e] mb-4">Shipping Address</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium">{order.shippingAddress.name}</p>
                  <p className="text-sm text-gray-600">{order.shippingAddress.email}</p>
                  <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
                  <p className="text-sm text-gray-600 mt-2">
                    {order.shippingAddress.street}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                    {order.shippingAddress.zipCode && `${order.shippingAddress.zipCode}, `}
                    {order.shippingAddress.country}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#21110e] mb-4">Payment Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <CreditCard size={16} className="text-gray-600" />
                    <span className="font-medium">
                      {order.paymentMethod === 'paystack' ? 'Card Payment' : 'Bank Transfer'}
                    </span>
                  </div>
                  {order.paymentReference && (
                    <p className="text-sm text-gray-600">
                      Reference: {order.paymentReference}
                    </p>
                  )}
                  {order.paymentMethod === 'bank_transfer' && order.paymentStatus === 'pending' && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <p className="text-sm text-yellow-800">
                        Your payment is being verified. You'll receive an email confirmation once verified.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Order Timeline */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-[#21110e] mb-4">Order Status</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="text-green-600" size={16} />
                  </div>
                  <div>
                    <p className="font-medium">Order Placed</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleString('en-NG')}
                    </p>
                  </div>
                </div>
                
                {order.paymentStatus === 'verified' && (
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CreditCard className="text-green-600" size={16} />
                    </div>
                    <div>
                      <p className="font-medium">Payment Confirmed</p>
                      <p className="text-sm text-gray-600">Your payment has been verified</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ['processing', 'shipped', 'delivered'].includes(order.status) 
                      ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <Package className={`${
                      ['processing', 'shipped', 'delivered'].includes(order.status) 
                        ? 'text-green-600' : 'text-gray-400'
                    }`} size={16} />
                  </div>
                  <div>
                    <p className="font-medium">Processing</p>
                    <p className="text-sm text-gray-600">We're preparing your order</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ['shipped', 'delivered'].includes(order.status) 
                      ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <Truck className={`${
                      ['shipped', 'delivered'].includes(order.status) 
                        ? 'text-green-600' : 'text-gray-400'
                    }`} size={16} />
                  </div>
                  <div>
                    <p className="font-medium">Shipped</p>
                    <p className="text-sm text-gray-600">Your order is on its way</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/"
                className="flex-1 bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg py-3 px-6 font-semibold transition text-center"
              >
                Continue Shopping
              </Link>
              <Link
                to="/profile"
                className="flex-1 border border-[#21110e] text-[#21110e] hover:bg-[#21110e] hover:text-white rounded-lg py-3 px-6 font-semibold transition text-center"
              >
                View All Orders
              </Link>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-[#21110e] mb-4">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Package className="mx-auto mb-2 text-[#21110e]" size={24} />
              <h4 className="font-medium mb-1">Track Your Order</h4>
              <p className="text-sm text-gray-600">Get real-time updates on your order status</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Truck className="mx-auto mb-2 text-[#21110e]" size={24} />
              <h4 className="font-medium mb-1">Shipping Info</h4>
              <p className="text-sm text-gray-600">Learn about our delivery options</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <CreditCard className="mx-auto mb-2 text-[#21110e]" size={24} />
              <h4 className="font-medium mb-1">Payment Support</h4>
              <p className="text-sm text-gray-600">Questions about your payment?</p>
            </div>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-gray-600 mb-4">
              Have questions about your order? We're here to help!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:support@popmakeup.com"
                className="bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg px-6 py-2 font-medium transition"
              >
                Email Support
              </a>
              <a
                href="https://wa.me/2348021234567"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#21110e] text-[#21110e] hover:bg-[#21110e] hover:text-white rounded-lg px-6 py-2 font-medium transition"
              >
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;