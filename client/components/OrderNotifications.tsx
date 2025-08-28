import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-context';
import { orderService, Order } from '@/lib/database';

export default function OrderNotifications() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    let previousOrders: Order[] = [];
    
    const unsubscribe = orderService.subscribeToUserOrders(user.uid, (currentOrders) => {
      // Check for status updates
      currentOrders.forEach(currentOrder => {
        const previousOrder = previousOrders.find(prev => prev.id === currentOrder.id);
        
        if (previousOrder && previousOrder.status !== currentOrder.status) {
          // Order status changed
          const statusMessages = {
            pending: 'Your order is being processed',
            processing: 'Your order is now processing',
            shipped: '📦 Your order has been shipped!',
            delivered: '✅ Your order has been delivered!',
            cancelled: '❌ Your order has been cancelled'
          };

          const statusColors = {
            pending: 'default',
            processing: 'default',
            shipped: 'info',
            delivered: 'success',
            cancelled: 'error'
          } as const;

          const message = statusMessages[currentOrder.status] || 'Order status updated';
          const color = statusColors[currentOrder.status] || 'default';

          if (color === 'success') {
            toast.success(message, {
              description: `Order #${currentOrder.id?.slice(-8).toUpperCase()} - ${currentOrder.productName}`,
              duration: 5000,
            });
          } else if (color === 'error') {
            toast.error(message, {
              description: `Order #${currentOrder.id?.slice(-8).toUpperCase()} - ${currentOrder.productName}`,
              duration: 5000,
            });
          } else if (color === 'info') {
            toast.info(message, {
              description: currentOrder.trackingNumber 
                ? `Tracking: ${currentOrder.trackingNumber}`
                : `Order #${currentOrder.id?.slice(-8).toUpperCase()}`,
              duration: 5000,
            });
          } else {
            toast(message, {
              description: `Order #${currentOrder.id?.slice(-8).toUpperCase()} - ${currentOrder.productName}`,
              duration: 3000,
            });
          }
        }
      });

      // Check for new orders (shouldn't happen in user context, but just in case)
      const newOrders = currentOrders.filter(current => 
        !previousOrders.some(prev => prev.id === current.id)
      );

      newOrders.forEach(order => {
        if (previousOrders.length > 0) { // Only show if not initial load
          toast.success('New order created!', {
            description: `Order #${order.id?.slice(-8).toUpperCase()} - ${order.productName}`,
            duration: 3000,
          });
        }
      });

      previousOrders = currentOrders;
    });

    return () => unsubscribe();
  }, [user]);

  // This component doesn't render anything visible
  return null;
}
