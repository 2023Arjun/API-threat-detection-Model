import sequelize from "./config/database.js";
import {
  User,
  Book,
  BookCopy,
  BorrowTransaction,
  Reservation,
  Notification,
} from "./models/index.js";
import UserFactory from "./patterns/UserFactory.js";
import bcrypt from "bcrypt";

const seedDatabase = async () => {
  try {
    console.log("Starting database seeding...");

    // Sync database
    await sequelize.sync({ force: false });
    console.log("Database synced");

    // Clear existing data
    await Notification.destroy({ where: {} });
    await BorrowTransaction.destroy({ where: {} });
    await Reservation.destroy({ where: {} });
    await BookCopy.destroy({ where: {} });
    await Book.destroy({ where: {} });
    await User.destroy({ where: {} });
    console.log("Existing data cleared");

    // Create users
    const users = [];

    // Create librarian
    const librarianPassword = await bcrypt.hash("librarian123", 10);
    const librarianData = UserFactory.createUser({
      name: "Ram Bahadur",
      email: "librarian@library.com",
      passwordHash: librarianPassword,
      role: "librarian",
    });
    const librarian = await User.create(librarianData);
    users.push(librarian);
    console.log("Librarian created:", librarian.name);

    // Create students (Nepali names)
    const studentNames = ["Sita Thapa", "Krishna Shrestha", "Gita Tamang"];
    const studentEmails = [
      "sita@student.com",
      "krishna@student.com",
      "gita@student.com",
    ];
    for (let i = 0; i < 3; i++) {
      const password = await bcrypt.hash("student123", 10);
      const studentData = UserFactory.createUser({
        name: studentNames[i],
        email: studentEmails[i],
        passwordHash: password,
        role: "student",
      });
      const student = await User.create(studentData);
      users.push(student);
      console.log("Student created:", student.name);
    }

    // Create faculty (Nepali names)
    const facultyNames = ["Bishnu Adhikari", "Sarita Poudel", "Hari Karki"];
    const facultyEmails = [
      "bishnu@faculty.com",
      "sarita@faculty.com",
      "hari@faculty.com",
    ];
    for (let i = 0; i < 3; i++) {
      const password = await bcrypt.hash("faculty123", 10);
      const facultyData = UserFactory.createUser({
        name: facultyNames[i],
        email: facultyEmails[i],
        passwordHash: password,
        role: "faculty",
      });
      const faculty = await User.create(facultyData);
      users.push(faculty);
      console.log("Faculty created:", faculty.name);
    }

    // Create books (25 bestsellers)
    const bestsellerBooks = [
      {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        isbn: "978-0-7432-7356-5",
        category: "Fiction",
        description: "A classic American novel about the Jazz Age",
      },
      {
        title: "1984",
        author: "George Orwell",
        isbn: "978-0-451-52493-2",
        category: "Dystopian",
        description: "A dystopian novel about totalitarianism",
      },
      {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        isbn: "978-0-06-112008-4",
        category: "Fiction",
        description: "A coming-of-age story set in the American South",
      },
      {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        isbn: "978-0-14-143951-8",
        category: "Romance",
        description: "A romantic novel about Elizabeth Bennet",
      },
      {
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        isbn: "978-0-316-76948-0",
        category: "Fiction",
        description: "A story about teenage rebellion",
      },
      {
        title: "Lord of the Flies",
        author: "William Golding",
        isbn: "978-0-571-05686-9",
        category: "Fiction",
        description: "A story about boys stranded on an island",
      },
      {
        title: "Animal Farm",
        author: "George Orwell",
        isbn: "978-0-452-28424-1",
        category: "Political",
        description: "An allegorical novella about farm animals",
      },
      {
        title: "Brave New World",
        author: "Aldous Huxley",
        isbn: "978-0-06-085052-4",
        category: "Dystopian",
        description: "A dystopian novel about a futuristic society",
      },
      {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        isbn: "978-0-544-17697-5",
        category: "Fantasy",
        description: "A fantasy novel about Bilbo Baggins",
      },
      {
        title: "Fahrenheit 451",
        author: "Ray Bradbury",
        isbn: "978-0-7432-4722-1",
        category: "Dystopian",
        description: "A dystopian novel about book burning",
      },
      {
        title: "Jane Eyre",
        author: "Charlotte Bronte",
        isbn: "978-0-14-144114-6",
        category: "Romance",
        description: "A gothic romance novel",
      },
      {
        title: "Wuthering Heights",
        author: "Emily Bronte",
        isbn: "978-0-14-143955-6",
        category: "Romance",
        description: "A tale of passion and revenge",
      },
      {
        title: "Moby Dick",
        author: "Herman Melville",
        isbn: "978-0-14-243724-7",
        category: "Adventure",
        description: "An epic tale of Captain Ahab's quest",
      },
      {
        title: "War and Peace",
        author: "Leo Tolstoy",
        isbn: "978-0-14-044793-4",
        category: "Historical",
        description: "A historical novel set during the Napoleonic Wars",
      },
      {
        title: "Crime and Punishment",
        author: "Fyodor Dostoevsky",
        isbn: "978-0-14-044913-6",
        category: "Fiction",
        description: "A psychological novel about crime and morality",
      },
      {
        title: "The Brothers Karamazov",
        author: "Fyodor Dostoevsky",
        isbn: "978-0-14-044924-2",
        category: "Fiction",
        description: "A philosophical novel about family and faith",
      },
      {
        title: "One Hundred Years of Solitude",
        author: "Gabriel Garcia Marquez",
        isbn: "978-0-06-088328-7",
        category: "Magical Realism",
        description: "A multi-generational saga",
      },
      {
        title: "The Kite Runner",
        author: "Khaled Hosseini",
        isbn: "978-1-59448-000-3",
        category: "Fiction",
        description: "A story of friendship and redemption",
      },
      {
        title: "The Alchemist",
        author: "Paulo Coelho",
        isbn: "978-0-06-112241-5",
        category: "Philosophy",
        description: "A philosophical novel about following dreams",
      },
      {
        title: "The Book Thief",
        author: "Markus Zusak",
        isbn: "978-0-375-84220-7",
        category: "Historical",
        description: "A story set in Nazi Germany",
      },
      {
        title: "The Handmaid's Tale",
        author: "Margaret Atwood",
        isbn: "978-0-385-49081-8",
        category: "Dystopian",
        description: "A dystopian novel about a theocratic society",
      },
      {
        title: "The Hunger Games",
        author: "Suzanne Collins",
        isbn: "978-0-439-02352-8",
        category: "Dystopian",
        description: "A dystopian novel about a deadly competition",
      },
      {
        title: "The Da Vinci Code",
        author: "Dan Brown",
        isbn: "978-0-385-50420-1",
        category: "Thriller",
        description: "A mystery thriller novel",
      },
      {
        title: "Harry Potter and the Philosopher's Stone",
        author: "J.K. Rowling",
        isbn: "978-0-7475-3269-6",
        category: "Fantasy",
        description: "The first book in the Harry Potter series",
      },
      {
        title: "The Chronicles of Narnia",
        author: "C.S. Lewis",
        isbn: "978-0-06-447119-1",
        category: "Fantasy",
        description: "A fantasy series about a magical world",
      },
    ];

    const books = [];
    for (const bookData of bestsellerBooks) {
      const numberOfCopies = Math.floor(Math.random() * 5) + 2; // 2-6 copies per book
      const book = await Book.create({
        ...bookData,
        totalCopies: numberOfCopies,
        availableCopies: numberOfCopies,
      });

      // Create book copies
      const copies = [];
      for (let i = 1; i <= numberOfCopies; i++) {
        copies.push({
          bookId: book.id,
          copyNumber: `${book.isbn}-${i}`,
          status: "available",
        });
      }
      await BookCopy.bulkCreate(copies);
      books.push(book);
      console.log(`Book created: ${book.title} (${numberOfCopies} copies)`);
    }

    // Create some borrow transactions
    const students = users.filter((u) => u.role === "student");
    const faculty = users.filter((u) => u.role === "faculty");
    const allReaders = [...students, ...faculty];

    for (let i = 0; i < 8; i++) {
      const user = allReaders[Math.floor(Math.random() * allReaders.length)];
      const book = books[Math.floor(Math.random() * books.length)];
      const availableCopy = await BookCopy.findOne({
        where: { bookId: book.id, status: "available" },
      });

      if (availableCopy) {
        const borrowDays = user.role === "faculty" ? 30 : 14;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + borrowDays);

        await BorrowTransaction.create({
          userId: user.id,
          bookCopyId: availableCopy.id,
          borrowDate: new Date(),
          dueDate,
          status: Math.random() > 0.7 ? "overdue" : "active",
          baseFee: 0,
          extraFees: 0,
          totalFee: 0,
        });

        await availableCopy.update({ status: "borrowed" });
        await book.update({ availableCopies: book.availableCopies - 1 });
        console.log(`${user.name} borrowed ${book.title}`);
      }
    }

    // Create some reservations
    for (let i = 0; i < 5; i++) {
      const user = allReaders[Math.floor(Math.random() * allReaders.length)];
      const book = books.find((b) => b.availableCopies === 0);
      if (book) {
        await Reservation.create({
          userId: user.id,
          bookId: book.id,
          status: Math.random() > 0.5 ? "waiting" : "notified",
        });
        console.log(`${user.name} reserved ${book.title}`);
      }
    }

    // Create some notifications
    for (let i = 0; i < 10; i++) {
      const user = allReaders[Math.floor(Math.random() * allReaders.length)];
      const notificationTypes = [
        "BOOK_AVAILABLE",
        "LATE_FEE",
        "OVERDUE_REMINDER",
      ];
      const messages = [
        "A book you reserved is now available!",
        "You have a late fee on a returned book.",
        "You have an overdue book. Please return it soon.",
        "Your reserved book is ready for pickup.",
        "Reminder: Book due date approaching.",
      ];

      await Notification.create({
        userId: user.id,
        type: notificationTypes[
          Math.floor(Math.random() * notificationTypes.length)
        ],
        message: messages[Math.floor(Math.random() * messages.length)],
        isRead: Math.random() > 0.6,
      });
    }

    console.log("Database seeding completed successfully!");
    console.log("Summary:");
    console.log(
      `   - Users: ${users.length} (1 librarian, 3 students, 3 faculty)`
    );
    console.log(`   - Books: ${books.length}`);
    console.log(`   - Borrow Transactions: ${await BorrowTransaction.count()}`);
    console.log(`   - Reservations: ${await Reservation.count()}`);
    console.log(`   - Notifications: ${await Notification.count()}`);
    console.log("Login Credentials:");
    console.log("   Librarian: librarian@library.com / librarian123");
    console.log("   Students: sita@student.com / student123");
    console.log("   Faculty: bishnu@faculty.com / faculty123");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
