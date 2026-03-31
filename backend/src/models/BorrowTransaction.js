import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const BorrowTransaction = sequelize.define('BorrowTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  bookCopyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'book_copies',
      key: 'id'
    }
  },
  borrowDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  returnDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  baseFee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  extraFees: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  totalFee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  status: {
    type: DataTypes.ENUM('active', 'returned', 'overdue'),
    allowNull: false,
    defaultValue: 'active'
  }
}, {
  tableName: 'borrow_transactions',
  timestamps: true
});

export default BorrowTransaction;

