import { Subject } from "./observer.js";

class NotificationCenter extends Subject {
  constructor() {
    super();
    if (NotificationCenter.instance) {
      return NotificationCenter.instance;
    }
    NotificationCenter.instance = this;
  }

  static getInstance() {
    if (!NotificationCenter.instance) {
      NotificationCenter.instance = new NotificationCenter();
    }
    return NotificationCenter.instance;
  }
}

export default NotificationCenter;

