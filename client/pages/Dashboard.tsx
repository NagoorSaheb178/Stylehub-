import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingCart,
  Package,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  MapPin,
  Clock,
  CheckCircle,
  Truck,
  Eye,
  Star,
  Edit,
  Settings,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrencyINR } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { orderService, Order, productService, Product } from '@/lib/database';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import ProductForm from '@/components/ProductForm';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items: cartItems, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const [activeTab, setActiveTab] = useState('cart');
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [allOrdersLoading, setAllOrdersLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Fetch user orders
  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        try {
          setLoading(true);
          const userOrders = await orderService.getOrdersByUser(user.uid);
          setOrders(userOrders);
        } catch (error) {
          console.error('Error fetching orders:', error);
          toast.error('Failed to load orders');
        } finally {
          setLoading(false);
        }
      };

      fetchOrders();

      // Set up real-time listener for orders
      const unsubscribe = orderService.subscribeToUserOrders(user.uid, (updatedOrders) => {
        setOrders(updatedOrders);
      });

      return () => unsubscribe();
    }
  }, [user]);

  // Fetch all orders for admin management
  useEffect(() => {
    console.log('📈 Dashboard: Starting all orders fetch for admin...');
    setAllOrdersLoading(true);
    const unsubscribe = orderService.subscribeToOrders((updatedOrders) => {
      console.log('📈 Dashboard: Received all orders for admin:', updatedOrders.length);
      setAllOrders(updatedOrders);
      setAllOrdersLoading(false);
    });

    return () => {
      console.log('📈 Dashboard: Cleaning up all orders subscription');
      unsubscribe();
    };
  }, []);

  // Fetch products for management
  useEffect(() => {
    console.log('🏪 Dashboard: Starting products fetch for management...');
    setProductsLoading(true);
    const unsubscribe = productService.subscribeToProducts((updatedProducts) => {
      console.log('🏪 Dashboard: Received products for management:', updatedProducts.length);
      setProducts(updatedProducts);
      setProductsLoading(false);
    });

    return () => {
      console.log('🏪 Dashboard: Cleaning up products subscription');
      unsubscribe();
    };
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to access the dashboard</p>
          <Button onClick={() => navigate('/auth')}>Go to Sign In</Button>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (id: string, newQuantity: number) => {
    updateQuantity(id, newQuantity);
  };

  const handleRemoveItem = (id: string) => {
    removeFromCart(id);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'shipped':
        return <Truck className="h-4 w-4 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
        return <Trash2 className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.seconds) {
      return 'Unknown date';
    }
    return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      await productService.deleteProduct(productId);
      toast.success('Product deleted successfully!');
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product. Please try again.');
    }
  };

  const handleFormClose = () => {
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleFormSuccess = () => {
    // Products will be updated via real-time subscription
    toast.success('Product updated successfully!');
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    if (updatingOrderId) return; // Prevent multiple simultaneous updates

    setUpdatingOrderId(orderId);
    try {
      await orderService.updateOrderStatusWithTracking(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getFilteredOrders = () => {
    if (orderStatusFilter === 'all') {
      return allOrders;
    }
    return allOrders.filter(order => order.status === orderStatusFilter);
  };

  const getOrderStatusOptions = (currentStatus: Order['status']) => {
    const statuses: Order['status'][] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    return statuses.filter(status => status !== currentStatus);
  };

  // Recompute stats whenever allOrders changes
  const stats = {
    pending: allOrders.filter(o => o.status === 'pending').length,
    processing: allOrders.filter(o => o.status === 'processing').length,
    shipped: allOrders.filter(o => o.status === 'shipped').length,
    delivered: allOrders.filter(o => o.status === 'delivered').length,
    cancelled: allOrders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              My Dashboard
            </h1>
            <p className="text-xl text-gray-600">Welcome back, <span className="font-semibold text-gray-800">{user.displayName || user.email}</span></p>
          </motion.div>
          

        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-blue-100 rounded-lg p-3">
                    <ShoppingCart className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Cart Items</p>
                    <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-100 rounded-lg p-3">
                    <Package className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-purple-100 rounded-lg p-3">
                    <CreditCard className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrencyINR(orders.reduce((sum, order) => sum + order.total, 0))}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 bg-white/50 backdrop-blur-sm rounded-t-lg p-2">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'cart', name: 'My Cart', count: totalItems },
                { id: 'orders', name: 'My Orders', count: orders.length },
                { id: 'admin-orders', name: 'All Orders', count: allOrders.length },
                { id: 'products', name: 'Product Management', count: products.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-4 border-b-2 font-medium text-sm flex items-center gap-2 rounded-t-lg transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 bg-blue-50 font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {tab.name}
                  {tab.count > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {tab.count}
                    </Badge>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'admin-orders' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 flex justify-between items-center">
              <div>
                            <h2 className="text-2xl font-bold text-gray-900">
              Order Management
            </h2>
                <p className="text-gray-600">Manage and track all customer orders</p>
              </div>
              <div className="flex gap-2">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white shadow-sm hover:border-gray-400 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Orders ({allOrders.length})</option>
                  <option value="pending">Pending ({allOrders.filter(o => o.status === 'pending').length})</option>
                  <option value="processing">Processing ({allOrders.filter(o => o.status === 'processing').length})</option>
                  <option value="shipped">Shipped ({allOrders.filter(o => o.status === 'shipped').length})</option>
                  <option value="delivered">Delivered ({allOrders.filter(o => o.status === 'delivered').length})</option>
                  <option value="cancelled">Cancelled ({allOrders.filter(o => o.status === 'cancelled').length})</option>
                </select>
              </div>
            </div>

            {/* Order Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {[
                { label: 'Pending', count: stats.pending, color: 'yellow', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', textColor: 'text-yellow-700' },
                { label: 'Processing', count: stats.processing, color: 'blue', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', textColor: 'text-blue-700' },
                { label: 'Shipped', count: stats.shipped, color: 'purple', bgColor: 'bg-purple-50', borderColor: 'border-purple-200', textColor: 'text-purple-700' },
                { label: 'Delivered', count: stats.delivered, color: 'green', bgColor: 'bg-green-50', borderColor: 'border-green-200', textColor: 'text-green-700' },
                { label: 'Cancelled', count: stats.cancelled, color: 'red', bgColor: 'bg-red-50', borderColor: 'border-red-200', textColor: 'text-red-700' },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Card className={`${stat.bgColor} border-2 ${stat.borderColor} hover:shadow-md transition-all duration-300`}>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-gray-900 mb-2">{stat.count}</p>
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${stat.bgColor} ${stat.textColor} border ${stat.borderColor}`}>
                          {stat.label}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {allOrdersLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : getFilteredOrders().length === 0 ? (
              <Card className="bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-300">
                <CardContent className="p-12 text-center">
                  <div className="bg-orange-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <Package className="h-10 w-10 text-orange-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {orderStatusFilter === 'all' ? 'No orders yet' : `No ${orderStatusFilter} orders`}
                  </h3>
                  <p className="text-gray-600">Order management will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {getFilteredOrders().map((order) => (
                  <Card key={order.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <img
                          src={order.productImage}
                          alt={order.productName}
                          className="w-20 h-20 object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder.svg';
                          }}
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900">{order.productName}</h3>
                              <p className="text-sm text-gray-600">
                                Order ID: {order.id?.slice(-8).toUpperCase()}
                              </p>
                              <p className="text-sm text-gray-600">
                                Customer: {order.userName} ({order.userEmail})
                              </p>
                              <p className="text-sm text-gray-600">
                                Quantity: {order.quantity} × {formatCurrencyINR(order.price)} = {formatCurrencyINR(order.total)}
                              </p>
                              <p className="text-sm text-gray-500">
                                Ordered on {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <div className="text-right flex flex-col gap-2">
                              <p className="font-semibold text-lg text-gray-900">
                                {formatCurrencyINR(order.total)}
                              </p>
                              <div className="flex items-center gap-2">
                                {getStatusIcon(order.status)}
                                <Badge className={getStatusColor(order.status)}>
                                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Status Update Actions */}
                          <div className="flex flex-wrap gap-2 mt-4">
                            {getOrderStatusOptions(order.status).map((status) => (
                              <Button
                                key={status}
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateOrderStatus(order.id!, status)}
                                disabled={updatingOrderId === order.id}
                                className={`text-xs ${
                                  status === 'delivered' ? 'border-green-500 text-green-700 hover:bg-green-50' :
                                  status === 'shipped' ? 'border-purple-500 text-purple-700 hover:bg-purple-50' :
                                  status === 'processing' ? 'border-blue-500 text-blue-700 hover:bg-blue-50' :
                                  status === 'cancelled' ? 'border-red-500 text-red-700 hover:bg-red-50' :
                                  'border-yellow-500 text-yellow-700 hover:bg-yellow-50'
                                }`}
                              >
                                {updatingOrderId === order.id ? 'Updating...' : `Mark as ${status.charAt(0).toUpperCase() + status.slice(1)}`}
                              </Button>
                            ))}
                            
                            {/* Delete Order Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                if (!confirm('Delete this order permanently?')) return;
                                try {
                                  await orderService.deleteOrder(order.id!);
                                  toast.success('Order deleted successfully');
                                } catch (e) {
                                  toast.error('Failed to delete order');
                                }
                              }}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Delete order"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Shipping Address */}
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                              <div className="text-sm text-gray-700">
                                <p className="font-medium">Shipping Address:</p>
                                <p>{order.shippingAddress.street}</p>
                                <p>
                                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                                </p>
                                <p>{order.shippingAddress.country}</p>
                              </div>
                            </div>
                          </div>

                          {/* Tracking Information */}
                          {order.trackingNumber && (
                            <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                              <p className="text-sm font-medium text-blue-900">Tracking Number:</p>
                              <p className="text-sm text-blue-700 font-mono">{order.trackingNumber}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'products' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Product Management
                </h2>
                <p className="text-gray-600">Add, edit, and manage your product catalog</p>
              </div>
              <Button 
                onClick={handleAddProduct}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md transition-all duration-300"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="w-full h-48 bg-gray-200 rounded-lg mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <Card className="bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-300">
                <CardContent className="p-12 text-center">
                  <div className="bg-purple-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <Package className="h-10 w-10 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No products yet</h3>
                  <p className="text-gray-600 mb-6">Start building your product catalog</p>
                                      <Button 
                      onClick={handleAddProduct}
                      className="bg-purple-600 hover:bg-purple-700 text-white shadow-sm hover:shadow-md transition-all duration-300"
                    >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Product
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
                {products.map((product) => (
                  <Card key={product.id} className="group hover:shadow-lg transition-shadow h-full">
                    <CardContent className="p-0 h-full flex flex-col">
                      <div className="relative">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-48 object-cover rounded-t-lg"
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder.svg';
                          }}
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          {product.isNew && (
                            <Badge variant="secondary" className="bg-blue-500 text-white">
                              New
                            </Badge>
                          )}
                          {product.isSale && (
                            <Badge variant="secondary" className="bg-red-500 text-white">
                              Sale
                            </Badge>
                          )}
                        </div>
                        {product.stock === 0 && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-t-lg">
                            <Badge variant="destructive" className="text-white">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Out of Stock
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900 truncate flex-1">
                            {product.name}
                          </h3>
                          <div className="flex gap-1 ml-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.id!)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 mb-3 line-clamp-2 min-h-[40px]">
                          {product.description}
                        </p>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between min-h-[32px]">
                            <div className="flex items-center gap-2">
                                                          <span className="font-bold text-lg text-gray-900">
                              {formatCurrencyINR(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-sm text-gray-500 line-through">
                                {formatCurrencyINR(product.originalPrice)}
                              </span>
                            )}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {product.category}
                            </Badge>
                          </div>

                          <div className="flex items-center justify-between text-sm text-gray-600 mt-auto">
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                              <span>{product.rating}</span>
                              <span>({product.reviews})</span>
                            </div>
                            <span className={`font-medium ${
                              product.stock > 10 ? 'text-green-600' :
                              product.stock > 0 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </span>
                          </div>

                          <div className="pt-2 border-t">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>Created: {formatDate(product.createdAt)}</span>
                              {product.updatedAt && (
                                <span>• Updated: {formatDate(product.updatedAt)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'cart' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {cartItems.length === 0 ? (
              <Card className="bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-300">
                <CardContent className="p-12 text-center">
                  <div className="bg-blue-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <ShoppingCart className="h-10 w-10 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h3>
                  <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
                  <Link to="/products">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md transition-all duration-300">
                      Browse Products
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2 space-y-4">
                  {cartItems.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <Link to={`/products/${item.id}`}>
                              <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                                {item.name}
                              </h3>
                            </Link>
                            <p className="text-gray-600">{formatCurrencyINR(item.price)} each</p>
                            <p className="text-sm text-gray-500">
                              {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="px-3 py-1 font-medium">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                disabled={item.quantity >= item.stock}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-gray-900">
                                {formatCurrencyINR(item.price * item.quantity)}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Cart Summary */}
                <div className="lg:col-span-1">
                  <Card className="sticky top-8">
                    <CardHeader>
                      <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Subtotal ({totalItems} items)</span>
                        <span>{formatCurrencyINR(totalPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className="text-green-600">Free</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax (18%)</span>
                        <span>{formatCurrencyINR(totalPrice * 0.18)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{formatCurrencyINR(totalPrice * 1.18)}</span>
                      </div>
                      <Button onClick={handleCheckout} className="w-full" size="lg">
                        Proceed to Checkout
                      </Button>
                      <Button
                        onClick={clearCart}
                        variant="outline"
                        className="w-full"
                        disabled={cartItems.length === 0}
                      >
                        Clear Cart
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'orders' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <Card className="bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-300">
                <CardContent className="p-12 text-center">
                  <div className="bg-green-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <Package className="h-10 w-10 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h3>
                  <p className="text-gray-600 mb-6">Your order history will appear here</p>
                  <Link to="/products">
                    <Button className="bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md transition-all duration-300">
                      Start Shopping
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <img
                          src={order.productImage}
                          alt={order.productName}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900">{order.productName}</h3>
                              <p className="text-sm text-gray-600">
                                Order ID: {order.id?.slice(-8).toUpperCase()}
                              </p>
                              <p className="text-sm text-gray-600">
                                Quantity: {order.quantity} × {formatCurrencyINR(order.price)}
                              </p>
                              <p className="text-sm text-gray-500">
                                Ordered on {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-gray-900">
                                {formatCurrencyINR(order.total)}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                {getStatusIcon(order.status)}
                                <Badge className={getStatusColor(order.status)}>
                                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          {/* Shipping Address */}
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                              <div className="text-sm text-gray-700">
                                <p className="font-medium">Shipping Address:</p>
                                <p>{order.shippingAddress.street}</p>
                                <p>
                                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                                </p>
                                <p>{order.shippingAddress.country}</p>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2 mt-4">
                            <Link to={`/products/${order.productId}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                View Product
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                if (!confirm('Remove this order permanently?')) return;
                                try {
                                  await orderService.deleteOrder(order.id!);
                                  toast.success('Order removed');
                                  // Trigger refresh via existing polling/subscriptions
                                } catch (e) {
                                  toast.error('Failed to remove order');
                                }
                              }}
                              className="text-red-600 hover:text-red-700"
                              title="Delete order"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            {(order.status === 'pending' || order.status === 'processing') && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateOrderStatus(order.id!, 'cancelled')}
                                disabled={updatingOrderId === order.id}
                                className="border-red-500 text-red-700 hover:bg-red-50"
                              >
                                {updatingOrderId === order.id ? 'Cancelling...' : 'Cancel Order'}
                              </Button>
                            )}
                            {order.status === 'delivered' && (
                              <Button variant="outline" size="sm">
                                <Star className="h-4 w-4 mr-2" />
                                Write Review
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <ProductForm
          product={editingProduct}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
