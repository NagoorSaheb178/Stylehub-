import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, ExternalLink, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export default function FirebaseAuthSetup() {
  const [isTestingAuth, setIsTestingAuth] = useState(false);
  const { loginWithGoogle, login } = useAuth();

  const testGoogleAuth = async () => {
    setIsTestingAuth(true);
    try {
      await loginWithGoogle();
      console.log('✅ Google Authentication working!');
    } catch (error) {
      console.error('❌ Google Authentication failed:', error);
      alert('Google Authentication not enabled yet. Please follow the setup steps below.');
    } finally {
      setIsTestingAuth(false);
    }
  };

  const testEmailAuth = async () => {
    setIsTestingAuth(true);
    try {
      await login('test@example.com', 'password123');
      console.log('✅ Email Authentication working!');
    } catch (error) {
      console.error('❌ Email Authentication failed:', error);
      alert('Email Authentication not enabled yet. Please follow the setup steps below.');
    } finally {
      setIsTestingAuth(false);
    }
  };

  const authSteps = [
    {
      title: 'Go to Firebase Console',
      description: 'Open your Firebase project console',
      link: 'https://console.firebase.google.com/project/project1-a2cf3',
      status: 'completed',
    },
    {
      title: 'Enable Authentication',
      description: 'Click "Authentication" in the left sidebar, then "Get started"',
      status: 'pending',
    },
    {
      title: 'Enable Email/Password',
      description: 'Go to "Sign-in method" tab → Enable "Email/Password"',
      status: 'pending',
    },
    {
      title: 'Enable Google Sign-In',
      description: 'In "Sign-in method" tab → Enable "Google" → Set support email',
      status: 'pending',
    },
    {
      title: 'Add Authorized Domain',
      description: 'In "Settings" tab → Add your domain to "Authorized domains"',
      status: 'pending',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-8"
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-6 w-6 text-blue-600" />
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            🔧 Complete Firebase Authentication Setup
          </h3>
          <p className="text-blue-700 mb-4">
            Your Firebase project is connected! Now let's enable authentication to unlock all features.
          </p>

          {/* Setup Steps */}
          <div className="space-y-3 mb-6">
            {authSteps.map((step, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  step.status === 'completed' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {step.status === 'completed' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-xs font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-blue-900">{step.title}</p>
                  <p className="text-sm text-blue-700">{step.description}</p>
                </div>
                {step.link && (
                  <a
                    href={step.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Test Buttons */}
          <div className="flex flex-wrap gap-3 mb-4">
            <Button
              onClick={testGoogleAuth}
              disabled={isTestingAuth}
              variant="outline"
              className="border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              <Play className="h-4 w-4 mr-2" />
              Test Google Auth
            </Button>
            <Button
              onClick={testEmailAuth}
              disabled={isTestingAuth}
              variant="outline"
              className="border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              <Play className="h-4 w-4 mr-2" />
              Test Email Auth
            </Button>
          </div>

          <div className="text-sm text-blue-600">
            <p className="font-medium mb-1">💡 Quick Tips:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>The database is already set up with sample products</li>
              <li>After enabling auth, the Dashboard will appear in navigation</li>
              <li>Test authentication using the buttons above</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
