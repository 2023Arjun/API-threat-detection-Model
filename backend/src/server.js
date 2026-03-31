import app from "./app.js";
import dotenv from "dotenv";
import { testConnection } from "./config/database.js";
import sequelize from "./config/database.js";
import { User } from "./models/index.js";
import bcrypt from "bcrypt";
import UserFactory from "./patterns/UserFactory.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

// Create default librarian if it doesn't exist
const ensureDefaultLibrarian = async () => {
  try {
    const existingLibrarian = await User.findOne({
      where: { role: "librarian" },
    });

    if (!existingLibrarian) {
      const defaultPassword = "librarian123";
      const passwordHash = await bcrypt.hash(defaultPassword, 10);

      const librarianConfig = UserFactory.createUser({
        name: "Librarian",
        email: "librarian@library.com",
        role: "librarian",
        passwordHash,
      });

      await User.create(librarianConfig);
      console.log("Default librarian created: librarian@library.com");
      console.log(`Default password: ${defaultPassword}`);
    }
  } catch (error) {
    console.error("Error creating default librarian:", error);
  }
};

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Sync database models (use alter: true for development)
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true });
      console.log("Database models synced");
    }

    // Ensure default librarian exists
    await ensureDefaultLibrarian();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
