import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { X, User, ShoppingCart, Package } from 'lucide-react';

export default function DevHelper() {
  const [isVisible, setIsVisible] = useState(() => {
    // Only show in development and if Firebase isn't configured
    const isDev = import.meta.env.DEV;
    const hasFirebaseConfig = !import.meta.env.VITE_FIREBASE_API_KEY?.includes('demo');
    return isDev && !hasFirebaseConfig;
  });
  
  const { currentUser, loginAsMockUser, logout } = useAuth();

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-80 shadow-lg border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-blue-900 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Development Helper
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(false)}
              className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-xs text-blue-800 bg-blue-100 p-2 rounded">
            <strong>Firebase not configured.</strong> Using mock data for development.
          </div>
          
          <div className="space-y-2">
            <p className="text-xs font-medium text-blue-900">Quick Actions:</p>
            
            {!currentUser ? (
              <Button
                onClick={loginAsMockUser}
                size="sm"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                <User className="h-3 w-3 mr-2" />
                Login as Demo User
              </Button>
            ) : (
              <div className="space-y-2">
                <div className="text-xs p-2 bg-green-100 text-green-800 rounded">
                  Logged in as: {currentUser.displayName || currentUser.email}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => window.location.href = '/dashboard'}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    Cart
                  </Button>
                  <Button
                    onClick={logout}
                    size="sm"
                    variant="outline" 
                    className="text-xs"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-blue-200">
            <p className="text-xs text-blue-700">
              <strong>Products:</strong> 12 mock products loaded<br />
              <strong>Features:</strong> Cart, Checkout, Email notifications
            </p>
          </div>

          <div className="text-xs text-blue-600">
            To hide this helper, configure Firebase or close this panel.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
