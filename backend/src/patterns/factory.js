// Factory pattern creates objects without specifying exact class
class Factory {
  static create(type, data) {
    throw new Error("Factory.create() must be implemented by subclass");
  }
}

export default Factory;

