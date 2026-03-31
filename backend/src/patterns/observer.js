// Observer pattern notifies dependents when subject state changes
class Observer {
  update(eventType, data) {
    throw new Error("Observer.update() must be implemented by subclass");
  }
}

class Subject {
  constructor() {
    this.observers = [];
  }

  attach(observer) {
    if (!(observer instanceof Observer)) {
      throw new Error("Observer must be an instance of Observer class");
    }
    this.observers.push(observer);
  }

  detach(observer) {
    this.observers = this.observers.filter((obs) => obs !== observer);
  }

  async notify(eventType, data) {
    for (const observer of this.observers) {
      try {
        await observer.update(eventType, data);
      } catch (error) {
        console.error(`Observer error: ${error.message}`);
      }
    }
  }
}

export { Observer, Subject };
