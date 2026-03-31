import { Reservation, Notification, BookCopy } from '../../models/index.js';
import { Observer } from '../observer.js';

class WaitlistObserver extends Observer {
  async update(eventType, data) {
    if (eventType === "BOOK_RETURNED") {
      const { bookId } = data;

      // Find waiting reservation for this book (only one allowed per book)
      const reservation = await Reservation.findOne({
        where: {
          bookId,
          status: "waiting",
        },
      });

      if (reservation) {
        // Check if copy is available
        const availableCopy = await BookCopy.findOne({
          where: {
            bookId,
            status: "available",
          },
        });

        if (availableCopy) {
          // Notify user that reserved book is available
          await Notification.create({
            userId: reservation.userId,
            type: "BOOK_AVAILABLE",
            message: `The book you reserved is now available!`,
          });

          // Update reservation status to notified
          await reservation.update({ status: "notified" });
        }
      }
    }
  }
}

export default WaitlistObserver;

