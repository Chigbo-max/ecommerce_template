import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingCart, Star, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  useGetProductsQuery, 
  useGetFeaturedProductsQuery, 
  useGetCategoriesQuery 
} from '../features/products/productsApi';
import { addToCart } from '../features/cart/cartSlice';
import { setFilters, selectFilters } from '../features/ui/uiSlice';
import { useSelector } from 'react-redux';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  
  // RTK Query hooks
  const { 
    data: productsData, 
    isLoading: productsLoading 
  } = useGetProductsQuery({
    category: filters.category !== 'all' ? filters.category : undefined,
    search: filters.search || undefined,
    sort: filters.sort,
    page: 1,
    limit: 12
  });
  
  const { 
    data: featuredData, 
    isLoading: featuredLoading 
  } = useGetFeaturedProductsQuery();
  
  const { 
    data: categoriesData 
  } = useGetCategoriesQuery();
  
  const products = productsData?.products || [];
  const featuredProducts = featuredData?.products || [];
  const pagination = productsData?.pagination || { total: 0 };
  const loading = productsLoading || featuredLoading;
  
  // Hero slides data
  const heroSlides = [
    {
      id: 1,
      image: 'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg',
      title: 'Discover Your Perfect Look',
      subtitle: 'Premium makeup products for every occasion',
      cta: 'Shop Now'
    },
    {
      id: 2,
      image: 'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg',
      title: 'New Collection Available',
      subtitle: 'Transform your beauty routine with our latest arrivals',
      cta: 'Explore Collection'
    },
    {
      id: 3,
      image: 'https://images.pexels.com/photos/3016433/pexels-photo-3016433.jpeg',
      title: 'Professional Quality Makeup',
      subtitle: 'Get salon-quality results at home',
      cta: 'Shop Professional'
    }
  ];

  const categoryList = [
    { id: 'all', name: 'All Products', icon: '🎨' },
    { id: 'foundation', name: 'Foundation', icon: '🌟' },
    { id: 'lipstick', name: 'Lipstick', icon: '💄' },
    { id: 'eyeshadow', name: 'Eyeshadow', icon: '👁️' },
    { id: 'mascara', name: 'Mascara', icon: '👀' },
    { id: 'concealer', name: 'Concealer', icon: '✨' },
    { id: 'blush', name: 'Blush', icon: '🌸' },
    { id: 'bronzer', name: 'Bronzer', icon: '☀️' },
    { id: 'primer', name: 'Primer', icon: '🎭' },
    { id: 'accessories', name: 'Accessories', icon: '🛍️' }
  ];

  // Hero slideshow auto-advance
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const handleAddToCart = (product) => {
    if (!product.isInStock) {
      toast.error('Product is out of stock');
      return;
    }
    
    dispatch(addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0]
    }));
    
    toast.success(`${product.name} added to cart!`);
  };

  const handleCategoryFilter = (category) => {
    dispatch(setFilters({ category }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      dispatch(setFilters({ search: searchQuery.trim() }));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <div className="min-h-screen bg-[#EDEFEB]">
      {/* Hero Section */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden">
        <div className="relative w-full h-full">
          {heroSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white max-w-4xl px-4">
                  <h1 className="text-4xl md:text-6xl font-bold mb-4 font-heading">
                    {slide.title}
                  </h1>
                  <p className="text-xl md:text-2xl mb-8 font-sans">
                    {slide.subtitle}
                  </p>
                  <button className="bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg px-8 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105">
                    {slide.cta}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition-all"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition-all"
        >
          <ChevronRight size={24} />
        </button>
        
        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="bg-white py-6 shadow-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-4 pr-10 py-2 focus:ring-2 focus:ring-[#21110e] focus:border-transparent"
                />
                <button 
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#21110e]"
                >
                  <Search size={16} />
                </button>
              </div>
            </form>
            
            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden bg-[#21110e] text-white rounded-lg px-4 py-2 flex items-center gap-2"
            >
              <Filter size={16} />
              Filters
            </button>
            
            {/* Sort Options */}
            <select
              value={filters.sort}
              onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#21110e]"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Categories Bar */}
      <section className={`bg-[#EDEFEB] py-4 border-b ${showFilters ? 'block' : 'hidden md:block'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {categoryList.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryFilter(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filters.category === category.id
                    ? 'bg-[#21110e] text-white shadow-lg'
                    : 'bg-white text-[#21110e] hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && filters.category === 'all' && !filters.search && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-[#21110e] mb-4 font-heading">
                Featured Products
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Discover our handpicked selection of premium makeup essentials
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard 
                  key={product._id} 
                  product={product} 
                  onAddToCart={handleAddToCart}
                  formatPrice={formatPrice}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Product Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-[#21110e] font-heading">
              {filters.category === 'all' ? 'All Products' : 
               filters.search ? `Search Results for "${filters.search}"` :
               `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)} Products`}
            </h2>
            <p className="text-gray-600">
              {pagination.total} products found
            </p>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <ProductSkeleton key={index} />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard 
                    key={product._id} 
                    product={product} 
                    onAddToCart={handleAddToCart}
                    formatPrice={formatPrice}
                  />
                ))}
              </div>
              
              {products.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-2xl font-semibold text-gray-800 mb-2">No products found</h3>
                  <p className="text-gray-600">Try adjusting your search or filter criteria</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product, onAddToCart, formatPrice }) => {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group">
      <div className="relative">
        <Link to={`/product/${product._id}`}>
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-48 md:h-56 object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>
        
        {/* Product Status Badges */}
        {product.isOnSale && (
          <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
            Sale {product.salePercentage}% OFF
          </div>
        )}
        
        {!product.isInStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">Out of Stock</span>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-[#21110e] mb-2 hover:text-gray-700 transition line-clamp-2">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex flex-col">
            <span className="font-bold text-[#21110e]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          
          <div className="flex items-center text-yellow-400">
            <Star size={14} fill="currentColor" />
            <span className="text-xs text-gray-600 ml-1">4.5</span>
          </div>
        </div>
        
        <button
          onClick={() => onAddToCart(product)}
          disabled={!product.isInStock}
          className="w-full bg-[#21110e] text-white hover:bg-[#3a1f1b] rounded-lg py-2 px-4 font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <ShoppingCart size={16} />
          {product.isInStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
};

// Product Skeleton Loader
const ProductSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden animate-pulse">
      <div className="w-full h-48 md:h-56 bg-gray-300" />
      <div className="p-4">
        <div className="h-4 bg-gray-300 rounded mb-2" />
        <div className="h-4 bg-gray-300 rounded w-3/4 mb-3" />
        <div className="h-6 bg-gray-300 rounded w-1/2 mb-3" />
        <div className="h-8 bg-gray-300 rounded" />
      </div>
    </div>
  );
};

export default Home;