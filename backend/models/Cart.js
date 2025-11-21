import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';
import Book from './Book.js';

const Cart = sequelize.define('Cart', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Book,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  }
}, {
  tableName: 'cart',
  timestamps: false,
  underscored: true
});

// Define associations
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Book, { foreignKey: 'book_id', as: 'book' });
User.hasMany(Cart, { foreignKey: 'user_id', as: 'carts' });
Book.hasMany(Cart, { foreignKey: 'book_id', as: 'carts' });

export default Cart;

