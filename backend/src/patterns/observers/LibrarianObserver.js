import { Notification, User } from '../../models/index.js';
import { Observer } from '../observer.js';

class LibrarianObserver extends Observer {
  async update(eventType, data) {
    if (eventType === "BOOK_RETURNED") {
      // Find all librarians and notify them
      const librarians = await User.findAll({
        where: { role: "librarian" },
      });

      for (const librarian of librarians) {
        await Notification.create({
          userId: librarian.id,
          type: 'BOOK_AVAILABLE',
          message: `Book returned: Transaction #${data.transactionId}`
        });
      }
    }
  }
}

export default LibrarianObserver;

