export const librarianMiddleware = (req, res, next) => {
  if (req.user && req.user.role === 'librarian') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Librarian role required.' });
  }
};

