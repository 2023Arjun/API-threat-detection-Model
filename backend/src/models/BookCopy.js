import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const BookCopy = sequelize.define('BookCopy', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  bookId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'books',
      key: 'id'
    }
  },
  copyNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('available', 'borrowed', 'reserved', 'lost'),
    allowNull: false,
    defaultValue: 'available'
  }
}, {
  tableName: 'book_copies',
  timestamps: true
});

export default BookCopy;

