import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  AuthError
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { emailService } from './email-service';
import { emailNotificationHelpers } from '@/components/EmailNotifications';

interface AuthContextType {
  currentUser: User | null;
  user: User | null; // Alias for currentUser (used in other components)
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loginAsMockUser: () => void; // For testing when Firebase isn't configured
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Check if Firebase is properly configured
const isFirebaseConfigured = () => {
  try {
    return auth && auth.app && !auth.app.options.apiKey?.includes('demo');
  } catch {
    return false;
  }
};

// Mock user for testing when Firebase isn't configured
const createMockUser = (email: string, displayName: string): User => ({
  uid: 'mock_user_' + Math.random().toString(36).substr(2, 9),
  email,
  displayName,
  emailVerified: true,
  isAnonymous: false,
  phoneNumber: null,
  photoURL: null,
  providerId: 'mock',
  refreshToken: 'mock_refresh_token',
  tenantId: null,
  delete: async () => {},
  getIdToken: async () => 'mock_token',
  getIdTokenResult: async () => ({} as any),
  reload: async () => {},
  toJSON: () => ({}),
  metadata: {} as any,
  providerData: [],
} as User);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured()) {
      // Mock login for testing
      const mockUser = createMockUser(email, email.split('@')[0]);
      setCurrentUser(mockUser);
      console.log('🔄 Mock login successful (Firebase not configured)');

      // Send sign-in notification for mock login
      try {
        emailNotificationHelpers.signin(email);
        await emailService.sendSignInNotification({
          name: email.split('@')[0],
          email: email
        });
      } catch (emailError) {
        console.warn('Failed to send sign-in notification:', emailError);
      }

      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // Send sign-in notification
      try {
        emailNotificationHelpers.signin(email);
        await emailService.sendSignInNotification({
          name: userCredential.user.displayName || email.split('@')[0],
          email: email
        });
      } catch (emailError) {
        console.warn('Failed to send sign-in notification:', emailError);
      }
    } catch (error) {
      const authError = error as AuthError;
      throw new Error(authError.message);
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    if (!isFirebaseConfigured()) {
      // Mock registration for testing
      const mockUser = createMockUser(email, name || email.split('@')[0]);
      setCurrentUser(mockUser);
      console.log('🔄 Mock registration successful (Firebase not configured)');

      // Send welcome email for mock registration
      try {
        emailNotificationHelpers.welcome(email);
        await emailService.sendWelcomeEmail({
          name: email.split('@')[0],
          email: email
        });
      } catch (emailError) {
        console.warn('Failed to send welcome email:', emailError);
      }

      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (name) {
        try {
          await updateProfile(userCredential.user, { displayName: name });
        } catch (profileError) {
          console.warn('Failed to set display name:', profileError);
        }
      }

      // Send welcome email for new user
      try {
        emailNotificationHelpers.welcome(email);
        await emailService.sendWelcomeEmail({
          name: name || userCredential.user.displayName || email.split('@')[0],
          email: email
        });
      } catch (emailError) {
        console.warn('Failed to send welcome email:', emailError);
      }
    } catch (error) {
      const authError = error as AuthError;
      throw new Error(authError.message);
    }
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured()) {
      // Mock Google login for testing
      const mockUser = createMockUser('demo@stylehub.com', 'Demo User');
      setCurrentUser(mockUser);
      console.log('🔄 Mock Google login successful (Firebase not configured)');

      // Send sign-in notification for mock Google login
      try {
        emailNotificationHelpers.signin('demo@stylehub.com');
        await emailService.sendSignInNotification({
          name: 'Demo User',
          email: 'demo@stylehub.com'
        });
      } catch (emailError) {
        console.warn('Failed to send sign-in notification:', emailError);
      }

      return;
    }

    try {
      const userCredential = await signInWithPopup(auth, googleProvider);

      // Send sign-in notification for Google login
      try {
        const user = userCredential.user;
        emailNotificationHelpers.signin(user.email!);
        await emailService.sendSignInNotification({
          name: user.displayName || user.email!.split('@')[0],
          email: user.email!
        });
      } catch (emailError) {
        console.warn('Failed to send sign-in notification:', emailError);
      }
    } catch (error) {
      const authError = error as AuthError;
      throw new Error(authError.message);
    }
  };

  const logout = async () => {
    if (!isFirebaseConfigured()) {
      setCurrentUser(null);
      console.log('🔄 Mock logout successful');
      return;
    }

    try {
      await signOut(auth);
    } catch (error) {
      const authError = error as AuthError;
      throw new Error(authError.message);
    }
  };

  const loginAsMockUser = () => {
    const mockUser = createMockUser('demo@stylehub.com', 'Demo User');
    setCurrentUser(mockUser);
    console.log('🔄 Logged in as mock user for testing');

    // Send sign-in notification for mock user login
    try {
      emailNotificationHelpers.signin('demo@stylehub.com');
      emailService.sendSignInNotification({
        name: 'Demo User',
        email: 'demo@stylehub.com'
      }).catch(emailError => {
        console.warn('Failed to send sign-in notification:', emailError);
      });
    } catch (emailError) {
      console.warn('Failed to send sign-in notification:', emailError);
    }
  };

  useEffect(() => {
    // Handle case where Firebase is not configured
    if (!isFirebaseConfigured()) {
      console.log('🔄 Firebase not configured - authentication will use mock mode');
      setCurrentUser(null);
      setLoading(false);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.warn('Firebase auth state listener failed, using mock mode:', error);
      setCurrentUser(null);
      setLoading(false);
      return () => {};
    }
  }, []);

  const value: AuthContextType = {
    currentUser,
    user: currentUser, // Alias for currentUser
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
    loginAsMockUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
