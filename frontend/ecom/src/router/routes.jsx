import { createBrowserRouter } from 'react-router-dom';

import Home from '../pages/Home';
import ProductDetail from '../pages/ProductDetail';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import OrderConfirmation from '../pages/OrderConfirmation';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import AdminDashboard from '../pages/admin/AdminDashboard';

import Layout from '../components/layout/Layout';
import RequireAuth from '../components/RequireAuth';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/product/:id", element: <ProductDetail /> },
      { path: "/cart", element: <Cart /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/order-confirmation/:orderId", element: <OrderConfirmation /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      { 
        path: "/profile", 
        element: (
          <RequireAuth>
            <Profile />
          </RequireAuth>
        ) 
      },
      { 
        path: "/admin/*", 
        element: (
          <RequireAuth adminOnly>
            <AdminDashboard />
          </RequireAuth>
        ) 
      },
    ]
  }
]);

export default router;