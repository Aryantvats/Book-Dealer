import sequelize from '../config/database.js';
import User from './User.js';
import Book from './Book.js';
import Cart from './Cart.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';

// Initialize all models and associations
const models = {
  User,
  Book,
  Cart,
  Order,
  OrderItem,
  sequelize
};

// Sync database (use with caution in production)
const syncDatabase = async (force = false) => {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Ensure all models are loaded and associations are set
    // This ensures associations are defined before syncing
    console.log('📦 Loading models and associations...');
    
    // Sync all models in correct order (parent tables first)
    console.log('🔄 Syncing database tables...');
    await sequelize.sync({ 
      force,
      alter: !force // Alter tables if not forcing (safer for production)
    });
    
    console.log('✅ Database synchronized successfully.');
    console.log('📊 Tables created/updated: users, books, cart, orders, order_items');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    console.error('Error details:', error.message);
    throw error;
  }
};

export { models, syncDatabase };
export default models;

