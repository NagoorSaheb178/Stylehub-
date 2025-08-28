import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Heart, Minus, Plus, CreditCard, Banknote, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { productService, Product } from '@/lib/database';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { formatCurrencyINR } from '@/lib/utils';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  // Get all images for the product
  const getProductImages = (product: Product) => {
    const images = [product.image];
    if (product.images && product.images.length > 0) {
      images.push(...product.images.filter(img => img.trim() !== ''));
    }
    return images;
  };

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const fetchedProduct = await productService.getProductById(id);
        
        if (fetchedProduct) {
          setProduct(fetchedProduct);
        } else {
          navigate('/404');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('Failed to load product');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate]);

  // Get product images
  const productImages = product ? getProductImages(product) : [];

  // Auto-scroll through images
  useEffect(() => {
    if (!product || productImages.length <= 1 || !autoScroll) return;

    const interval = setInterval(() => {
      setSelectedImage((prev) => (prev + 1) % productImages.length);
    }, 3000); // Change image every 3 seconds

    return () => clearInterval(interval);
  }, [product, productImages.length, autoScroll]);

  const handleAddToCart = () => {
    if (!product) return;
    
    if (!user) {
      toast.error('Please sign in to add items to cart');
      navigate('/auth');
      return;
    }

    addToCart({
      id: product.id!,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity,
      stock: product.stock
    });
    
    toast.success(`Added ${quantity} ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.error('Please sign in to make a purchase');
      navigate('/auth');
      return;
    }
    
    handleAddToCart();
    setShowPaymentOptions(true);
  };

  const handlePayment = (method: 'cash' | 'online') => {
    if (!product) return;
    
    // Add to cart first
    handleAddToCart();
    
    // Navigate to checkout with payment method
    navigate('/checkout', { 
      state: { 
        paymentMethod: method,
        directBuy: true,
        product: {
          ...product,
          quantity: quantity
        }
      } 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h2>
          <Button onClick={() => navigate('/products')}>Back to Products</Button>
        </div>
      </div>
    );
  }

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen pt-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images - Left Side */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            {/* Main Image - Centered, Fixed Height to prevent layout shift */}
            <div className="relative w-full max-w-md h-[420px] mb-6 flex items-center justify-center overflow-hidden">
              <img
                src={productImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-contain"
              />
              
              {/* Navigation arrows - Simple overlay */}
              {productImages.length > 1 && (
                <>
                  <button
                    onClick={() => {
                      setSelectedImage((prev) => (prev - 1 + productImages.length) % productImages.length);
                      setAutoScroll(false);
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 text-gray-700 hover:bg-white shadow-sm flex items-center justify-center"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedImage((prev) => (prev + 1) % productImages.length);
                      setAutoScroll(false);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 text-gray-700 hover:bg-white shadow-sm flex items-center justify-center"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
              
              {/* Image counter */}
              {productImages.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  {selectedImage + 1} / {productImages.length}
                </div>
              )}
            </div>

            {/* Thumbnail Images - Simple */}
            {productImages.length > 1 && (
              <div className="flex gap-2 justify-center">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedImage(index);
                      setAutoScroll(false);
                    }}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? 'border-blue-500'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Information - Right Side */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col justify-end space-y-6 lg:sticky lg:top-24 self-start"
          >
            {/* Category */}
            <p className="text-sm text-gray-500 uppercase tracking-wide">{product.category}</p>

            {/* Product Name */}
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-900">{formatCurrencyINR(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-gray-500 line-through">{formatCurrencyINR(product.originalPrice)}</span>
                  <Badge className="bg-green-100 text-green-800 text-sm font-medium px-2 py-1">
                    {discountPercentage}% OFF
                  </Badge>
                </>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Description</h3>
              <p className="text-gray-700 text-sm">{product.description}</p>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-900">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="h-8 w-8 p-0"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="px-3 py-1 text-sm font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-gray-600">
                {product.stock > 0 ? `${product.stock} items in stock` : 'Out of stock'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              {!showPaymentOptions ? (
                <div className="flex gap-4">
                  <Button
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className="flex-1"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleBuyNow}
                    disabled={product.stock === 0}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    Buy Now
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => setIsFavorite(!isFavorite)}
                  >
                    <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current text-red-500' : ''}`} />
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 p-6 bg-white rounded-lg border">
                  <h3 className="text-lg font-semibold text-gray-900">Choose Payment Method</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button
                      onClick={() => handlePayment('cash')}
                      variant="outline"
                      className="p-6 h-auto flex-col gap-2"
                    >
                      <Banknote className="h-8 w-8 text-green-600" />
                      <span className="font-medium">Cash on Delivery</span>
                      <span className="text-sm text-gray-500">Pay when you receive</span>
                    </Button>
                    <Button
                      onClick={() => handlePayment('online')}
                      variant="outline"
                      className="p-6 h-auto flex-col gap-2"
                    >
                      <CreditCard className="h-8 w-8 text-blue-600" />
                      <span className="font-medium">Online Payment</span>
                      <span className="text-sm text-gray-500">Card, UPI, Wallet</span>
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setShowPaymentOptions(false)}
                    className="w-full"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
              <div className="flex items-center gap-3 p-4 bg-white rounded-lg">
                <Truck className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="font-medium text-gray-900">Free Shipping</p>
                  <p className="text-sm text-gray-600">On orders over ₹2000</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white rounded-lg">
                <Shield className="h-6 w-6 text-green-600" />
                <div>
                  <p className="font-medium text-gray-900">2 Year Warranty</p>
                  <p className="text-sm text-gray-600">Quality guarantee</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white rounded-lg">
                <RotateCcw className="h-6 w-6 text-orange-600" />
                <div>
                  <p className="font-medium text-gray-900">Easy Returns</p>
                  <p className="text-sm text-gray-600">30-day return policy</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
