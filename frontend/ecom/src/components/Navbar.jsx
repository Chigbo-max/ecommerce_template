import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, Menu, X, Search } from 'lucide-react';
import { logout, selectIsAuthenticated, selectCurrentUser } from '../features/auth/authSlice';
import { setFilters } from '../features/ui/uiSlice';
import { selectCartItemCount } from '../features/cart/cartSlice';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const cartItemCount = useSelector(selectCartItemCount);
  
  
  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setIsUserMenuOpen(false);
  };
  
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      dispatch(setFilters({ search: searchQuery.trim() }));
      navigate('/');
    }
  };
  
  const categories = [
    'foundation',
    'lipstick',
    'eyeshadow',
    'mascara',
    'concealer',
    'blush',
    'bronzer',
    'primer',
    'accessories',
  ];
  
  // Close menus when location changes
  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location]);
  
  return (
    <nav className="fixed top-0 left-0 right-0 bg-[#21110e] text-white z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">PM</span>
            </div>
            <span className="text-xl font-bold hidden sm:block">Pop Makeup</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link to="/" className="hover:text-pink-300 transition">
              Home
            </Link>
            
            {/* Categories Dropdown */}
            <div className="relative group">
              <button className="hover:text-pink-300 transition">
                Categories
              </button>
              <div className="absolute top-full left-0 bg-white text-black rounded-lg shadow-lg py-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <Link
                  to="/"
                  onClick={() => dispatch(setFilters({ category: 'all' }))}
                  className="block px-4 py-2 hover:bg-gray-100 transition capitalize"
                >
                  All Products
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category}
                    to="/"
                    onClick={() => dispatch(setFilters({ category }))}
                    className="block px-4 py-2 hover:bg-gray-100 transition capitalize"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>
            
            <Link to="/about" className="hover:text-pink-300 transition">
              About Us
            </Link>
          </div>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/10 border border-white/20 rounded-lg pl-4 pr-10 py-2 text-white placeholder-white/60 focus:bg-white/20 focus:border-pink-300 transition"
              />
              <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Search size={16} />
              </button>
            </div>
          </form>
          
          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link to="/cart" className="relative hover:text-pink-300 transition">
              <ShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  {cartItemCount}
                </span>
              )}
            </Link>
            
            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="hover:text-pink-300 transition"
              >
                <User size={24} />
              </button>
              
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full bg-white text-black rounded-lg shadow-lg py-2 w-48 z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b">
                        <p className="font-semibold">{user?.name}</p>
                        <p className="text-sm text-gray-600">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="block px-4 py-2 hover:bg-gray-100 transition"
                      >
                        Profile
                      </Link>
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 hover:bg-gray-100 transition"
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-100 transition"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block px-4 py-2 hover:bg-gray-100 transition"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        className="block px-4 py-2 hover:bg-gray-100 transition"
                      >
                        Register
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden hover:text-pink-300 transition"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-[#21110e] border-t border-white/10">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="flex items-center">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg pl-4 pr-10 py-2 text-white placeholder-white/60 focus:bg-white/20 focus:border-pink-300 transition"
                />
                <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Search size={16} />
                </button>
              </div>
            </form>
            
            <Link to="/" className="block hover:text-pink-300 transition">
              Home
            </Link>
            <Link to="/about" className="block hover:text-pink-300 transition">
              About Us
            </Link>
            
            {/* Mobile Categories */}
            <div className="space-y-2">
              <p className="font-semibold text-pink-300">Categories:</p>
              <Link
                to="/"
                onClick={() => dispatch(setFilters({ category: 'all' }))}
                className="block pl-4 hover:text-pink-300 transition"
              >
                All Products
              </Link>
              {categories.map((category) => (
                <Link
                  key={category}
                  to="/"
                  onClick={() => dispatch(setFilters({ category }))}
                  className="block pl-4 hover:text-pink-300 transition capitalize"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;