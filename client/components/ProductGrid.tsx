import { motion } from 'framer-motion';
import { Star, ShoppingCart, Eye, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { productService, Product } from '@/lib/database';
import { useAuth } from '@/lib/auth-context';
import { formatCurrencyINR } from '@/lib/utils';
import { useCart } from '@/lib/cart-context';

export default function ProductGrid() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🛍️ ProductGrid: Starting product fetch...');
    setLoading(true);

    // Set up real-time listener for products
    const unsubscribe = productService.subscribeToProducts((updatedProducts) => {
      console.log('🛍️ ProductGrid: Received products:', updatedProducts.length);
      setProducts(updatedProducts);
      setLoading(false);
    });

    // Cleanup listener on unmount
    return () => {
      console.log('🛍️ ProductGrid: Cleaning up subscription');
      unsubscribe();
    };
  }, []);

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleQuickAdd = (product: Product) => {
    if (!user) {
      toast.error('Please sign in to add items to cart');
      navigate('/auth');
      return;
    }

    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }

    addToCart({
      id: product.id!,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock
    });
    
    toast.success(`Added ${product.name} to cart`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Popular Products</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore our most loved products, carefully selected for their quality, style, and value.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-6 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
          >
            Popular Products
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Explore our most loved products, carefully selected for their quality, style, and value.
          </motion.p>
        </div>

        {/* Product Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr"
        >
          {products.slice(0, 8).map((product) => (
            <motion.div
              key={product.id}
              variants={itemVariants}
              whileHover={{ y: -8 }}
              className="group relative overflow-visible h-full min-h-[520px] flex flex-col"
            >
              {/* Product Image Container */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                
                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                  <button
                    onClick={() => toggleFavorite(product.id!)}
                    className={`p-2 rounded-full backdrop-blur-sm transition-all duration-300 ${
                      favorites.includes(product.id!)
                        ? 'bg-red-500 text-white'
                        : 'bg-white/80 text-gray-700 hover:bg-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${favorites.includes(product.id!) ? 'fill-current' : ''}`} />
                  </button>
                  
                  <Link to={`/products/${product.id}`}>
                    <button className="p-2 rounded-full bg-white/80 text-gray-700 hover:bg-white backdrop-blur-sm transition-all duration-300">
                      <Eye className="h-4 w-4" />
                    </button>
                  </Link>
                </div>

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.isNew && (
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      New
                    </span>
                  )}
                  {product.isSale && (
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Sale
                    </span>
                  )}
                  {product.stock === 0 && (
                    <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Out of Stock
                    </span>
                  )}
                  {product.stock > 0 && product.stock < 10 && (
                    <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Low Stock
                    </span>
                  )}
                </div>

                {/* Quick Add Button */}
                <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                  <Button 
                    onClick={() => handleQuickAdd(product)}
                    disabled={product.stock === 0}
                    className={`w-full shadow-lg ${
                      isInCart(product.id!) 
                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                        : 'bg-white text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {isInCart(product.id!) ? 'In Cart' : product.stock === 0 ? 'Out of Stock' : 'Quick Add'}
                  </Button>
                </div>
              </div>

              {/* Product Info */}
              <div className="pt-4 flex-1 flex flex-col">
                {/* Category */}
                <p className="text-sm text-gray-500 mb-2">{product.category}</p>
                
                {/* Product Name */}
                <Link to={`/products/${product.id}`}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2 cursor-pointer min-h-[3.25rem]">
                    {product.name}
                  </h3>
                </Link>
                
                {/* Rating */}
                <div className="flex items-center gap-2 mb-3 min-h-[24px]">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {product.rating} ({product.reviews})
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2 min-h-[32px]">
                  <span className="text-xl font-bold text-gray-900">
                    {formatCurrencyINR(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">
                      {formatCurrencyINR(product.originalPrice)}
                    </span>
                  )}
                  {product.originalPrice && (
                    <span className="text-sm text-green-600 font-medium">
                      Save {formatCurrencyINR((product.originalPrice as number) - product.price)}
                    </span>
                  )}
                </div>

                {/* Stock Information */}
                <div className="mt-auto pt-2">
                  {product.stock === 0 ? (
                    <span className="text-sm text-red-600 font-medium">Out of Stock</span>
                  ) : product.stock < 10 ? (
                    <span className="text-sm text-orange-600 font-medium">Only {product.stock} left</span>
                  ) : (
                    <span className="text-sm text-green-600 font-medium">In Stock</span>
                  )}
                </div>
              </div>

              {/* No box/border/shadow for a clean look */}
            </motion.div>
          ))}
        </motion.div>

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Link to="/products">
            <Button 
              variant="outline" 
              size="lg" 
              className="group hover:bg-blue-600 hover:text-white transition-all duration-300"
            >
              View All Products
              <motion.div
                className="ml-2"
                whileHover={{ x: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                →
              </motion.div>
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
