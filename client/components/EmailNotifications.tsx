import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  CheckCircle, 
  XCircle, 
  Send, 
  Clock,
  User,
  ShoppingCart,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface EmailNotification {
  id: string;
  type: 'welcome' | 'signin' | 'order' | 'status' | 'cancellation' | 'password';
  status: 'sending' | 'sent' | 'failed';
  recipient: string;
  subject: string;
  timestamp: Date;
  details?: string;
}

interface EmailNotificationsProps {
  className?: string;
}

export default function EmailNotifications({ className }: EmailNotificationsProps) {
  const [notifications, setNotifications] = useState<EmailNotification[]>([]);
  const [showPanel, setShowPanel] = useState(false);

  // Add new notification
  const addNotification = (notification: Omit<EmailNotification, 'id' | 'timestamp'>) => {
    const newNotification: EmailNotification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
    };
    
    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep only last 10
    
    // Show toast notification
    const icon = getTypeIcon(notification.type);
    const message = `${getTypeLabel(notification.type)} email ${notification.status === 'sending' ? 'sending' : notification.status === 'sent' ? 'sent' : 'failed'}`;
    
    if (notification.status === 'sent') {
      toast.success(message, { icon });
    } else if (notification.status === 'failed') {
      toast.error(message, { icon });
    } else {
      toast.loading(message, { icon });
    }
  };

  // Update notification status
  const updateNotificationStatus = (id: string, status: 'sent' | 'failed') => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, status } : notif
      )
    );
  };

  // Get icon for email type
  const getTypeIcon = (type: EmailNotification['type']) => {
    switch (type) {
      case 'welcome': return '🎉';
      case 'signin': return '🔐';
      case 'order': return '📦';
      case 'status': return '🚚';
      case 'cancellation': return '😔';
      case 'password': return '🔒';
      default: return '📧';
    }
  };

  // Get label for email type
  const getTypeLabel = (type: EmailNotification['type']) => {
    switch (type) {
      case 'welcome': return 'Welcome';
      case 'signin': return 'Sign-in';
      case 'order': return 'Order Confirmation';
      case 'status': return 'Order Update';
      case 'cancellation': return 'Cancellation';
      case 'password': return 'Password Reset';
      default: return 'Email';
    }
  };

  // Get status color
  const getStatusColor = (status: EmailNotification['status']) => {
    switch (status) {
      case 'sending': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status icon
  const getStatusIcon = (status: EmailNotification['status']) => {
    switch (status) {
      case 'sending': return <Clock className="h-3 w-3" />;
      case 'sent': return <CheckCircle className="h-3 w-3" />;
      case 'failed': return <XCircle className="h-3 w-3" />;
      default: return <Mail className="h-3 w-3" />;
    }
  };

  // Expose addNotification globally for use in other components
  useEffect(() => {
    (window as any).addEmailNotification = addNotification;
    (window as any).updateEmailNotification = updateNotificationStatus;
    
    return () => {
      delete (window as any).addEmailNotification;
      delete (window as any).updateEmailNotification;
    };
  }, []);

  return (
    <>
      {/* Floating Email Button */}
      <motion.div
        className={`fixed bottom-6 right-6 z-50 ${className}`}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={() => setShowPanel(!showPanel)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300"
          size="sm"
        >
          <div className="relative">
            <Mail className="h-6 w-6 text-white" />
            {notifications.filter(n => n.status === 'sending').length > 0 && (
              <div className="absolute -top-1 -right-1 h-3 w-3 bg-orange-500 rounded-full animate-pulse" />
            )}
            {notifications.length > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs flex items-center justify-center"
              >
                {notifications.length}
              </Badge>
            )}
          </div>
        </Button>
      </motion.div>

      {/* Email Notifications Panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            className="fixed bottom-24 right-6 z-40 w-96"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      <h3 className="font-semibold">Email Notifications</h3>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPanel(false)}
                      className="text-white hover:bg-white/20 h-8 w-8 p-0"
                    >
                      ×
                    </Button>
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No email notifications yet</p>
                      <p className="text-xs opacity-75">Email notifications will appear here</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.map((notification, index) => (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <div className="text-2xl">
                              {getTypeIcon(notification.type)}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium text-sm text-gray-900 truncate">
                                  {getTypeLabel(notification.type)}
                                </p>
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${getStatusColor(notification.status)}`}
                                >
                                  <div className="flex items-center gap-1">
                                    {getStatusIcon(notification.status)}
                                    {notification.status}
                                  </div>
                                </Badge>
                              </div>
                              
                              <p className="text-xs text-gray-600 truncate mb-1">
                                To: {notification.recipient}
                              </p>
                              
                              <p className="text-xs text-gray-500 truncate mb-2">
                                {notification.subject}
                              </p>
                              
                              {notification.details && (
                                <p className="text-xs text-gray-400 truncate mb-2">
                                  {notification.details}
                                </p>
                              )}
                              
                              <p className="text-xs text-gray-400">
                                {notification.timestamp.toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-3 bg-gray-50 rounded-b-lg border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setNotifications([])}
                      className="w-full text-xs"
                    >
                      Clear All Notifications
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Helper function to add notifications from other components
export const addEmailNotification = (notification: Omit<EmailNotification, 'id' | 'timestamp'>) => {
  if ((window as any).addEmailNotification) {
    (window as any).addEmailNotification(notification);
  }
};

// Helper function to update notification status
export const updateEmailNotificationStatus = (id: string, status: 'sent' | 'failed') => {
  if ((window as any).updateEmailNotification) {
    (window as any).updateEmailNotification(id, status);
  }
};

// Helper functions for common email notifications
export const emailNotificationHelpers = {
  welcome: (email: string) => addEmailNotification({
    type: 'welcome',
    status: 'sending',
    recipient: email,
    subject: '🎉 Welcome to StyleHub!',
  }),

  signin: (email: string) => addEmailNotification({
    type: 'signin', 
    status: 'sending',
    recipient: email,
    subject: '🔐 Sign-in Notification',
  }),

  orderConfirmation: (email: string, orderId: string) => addEmailNotification({
    type: 'order',
    status: 'sending', 
    recipient: email,
    subject: `📦 Order Confirmed #${orderId}`,
    details: `Order #${orderId}`,
  }),

  orderUpdate: (email: string, orderId: string, status: string) => addEmailNotification({
    type: 'status',
    status: 'sending',
    recipient: email, 
    subject: `🚚 Order ${status} #${orderId}`,
    details: `Status: ${status}`,
  }),

  orderCancellation: (email: string, orderId: string) => addEmailNotification({
    type: 'cancellation',
    status: 'sending',
    recipient: email,
    subject: `😔 Order Cancelled #${orderId}`,
    details: `Order #${orderId} cancelled`,
  }),

  passwordReset: (email: string) => addEmailNotification({
    type: 'password',
    status: 'sending', 
    recipient: email,
    subject: '🔒 Password Reset Request',
  }),
};
