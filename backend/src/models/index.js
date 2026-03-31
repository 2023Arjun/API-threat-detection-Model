import User from './User.js';
import Book from './Book.js';
import BookCopy from './BookCopy.js';
import BorrowTransaction from './BorrowTransaction.js';
import Reservation from './Reservation.js';
import Notification from './Notification.js';

// User associations
User.hasMany(BorrowTransaction, { foreignKey: 'userId', as: 'borrowTransactions' });
User.hasMany(Reservation, { foreignKey: 'userId', as: 'reservations' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

// Book associations
Book.hasMany(BookCopy, { foreignKey: 'bookId', as: 'copies' });
Book.hasMany(Reservation, { foreignKey: 'bookId', as: 'reservations' });

// BookCopy associations
BookCopy.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });
BookCopy.hasMany(BorrowTransaction, { foreignKey: 'bookCopyId', as: 'transactions' });

// BorrowTransaction associations
BorrowTransaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });
BorrowTransaction.belongsTo(BookCopy, { foreignKey: 'bookCopyId', as: 'bookCopy' });

// Reservation associations
Reservation.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Reservation.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export {
  User,
  Book,
  BookCopy,
  BorrowTransaction,
  Reservation,
  Notification
};

