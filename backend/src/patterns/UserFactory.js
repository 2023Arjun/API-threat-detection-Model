import Factory from "./factory.js";

class UserFactory extends Factory {
  static create(type, data) {
    return UserFactory.createUser(data);
  }

  static createUser(userData) {
    const { role, name, email, passwordHash } = userData;

    let borrowLimit = 3;
    let borrowDays = 14;

    switch (role) {
      case "student":
        borrowLimit = 3;
        borrowDays = 14;
        break;
      case "faculty":
        borrowLimit = 5;
        borrowDays = 30;
        break;
      case "librarian":
        borrowLimit = 6;
        borrowDays = 30;
        break;
      default:
        borrowLimit = 3;
        borrowDays = 14;
    }

    return {
      name,
      email,
      passwordHash,
      role,
      borrowLimit,
      borrowDays,
    };
  }
}

export default UserFactory;
