import { useState } from 'react';
import { AlertTriangle, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function FirebaseConfigBanner() {
  const [isVisible, setIsVisible] = useState(true);

  // Check if Firebase is properly configured
  const isFirebaseConfigured = () => {
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    return apiKey && !apiKey.includes('demo') && apiKey !== 'demo_key_replace_with_real_key';
  };

  // Don't show banner if Firebase is configured or user dismissed it
  if (!isVisible || isFirebaseConfigured()) {
    return null;
  }

  return (
    <div className="bg-amber-50 border-l-4 border-amber-400 p-4 relative">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-amber-800">
            Firebase Configuration Required
          </h3>
          <div className="mt-2 text-sm text-amber-700">
            <p className="mb-2">
              To enable authentication and database features, you need to set up Firebase:
            </p>
            <ol className="list-decimal list-inside space-y-1 mb-3">
              <li>Create a Firebase project at the Firebase Console</li>
              <li>Enable Authentication (Google + Email/Password)</li>
              <li>Create a Firestore database</li>
              <li>Get your config values and set environment variables</li>
            </ol>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://console.firebase.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-amber-800 hover:text-amber-900 font-medium"
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                Firebase Console
              </a>
              <a
                href="https://firebase.google.com/docs/web/setup"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-amber-800 hover:text-amber-900 font-medium"
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                Setup Guide
              </a>
            </div>
          </div>
          <div className="mt-3">
            <Button
              onClick={() => setIsVisible(false)}
              variant="outline"
              size="sm"
              className="border-amber-300 text-amber-800 hover:bg-amber-100"
            >
              Dismiss
            </Button>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4">
          <button
            onClick={() => setIsVisible(false)}
            className="inline-flex text-amber-400 hover:text-amber-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
