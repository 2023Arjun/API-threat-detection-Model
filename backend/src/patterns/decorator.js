// Decorator pattern adds behavior to objects dynamically
class Component {
  operation() {
    throw new Error("Component.operation() must be implemented by subclass");
  }
}

class Decorator extends Component {
  constructor(component) {
    super();
    this.component = component;
  }

  operation() {
    return this.component.operation();
  }
}

export { Component, Decorator };
