import { dbHelpers } from './database';

// Function to initialize sample products in Firebase
export const initializeDatabase = async () => {
  try {
    console.log('🔥 Checking database initialization...');
    await dbHelpers.initializeSampleProducts();
    console.log('✅ Database check completed!');
  } catch (error) {
    console.log('💡 Using mock data instead of Firebase:', error);
  }
};

// Initialize immediately when module is loaded (no delays)
if (import.meta.env.DEV) {
  initializeDatabase();
}
