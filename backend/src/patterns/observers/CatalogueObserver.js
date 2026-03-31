import LibraryCatalogue from "../LibraryCatalogue.js";
import { Observer } from "../observer.js";

class CatalogueObserver extends Observer {
  async update(eventType, data) {
    if (eventType === "BOOK_RETURNED" || eventType === "BOOK_BORROWED") {
      const catalogue = LibraryCatalogue.getInstance();
      await catalogue.updateBookAvailability(data.bookId);
    }
  }
}

export default CatalogueObserver;
