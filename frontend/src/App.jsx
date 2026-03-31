import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import AppNavbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LibrarianRoute from "./components/LibrarianRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import BrowseBooksPage from "./pages/BrowseBooksPage.jsx";
import BookDetailPage from "./pages/BookDetailPage.jsx";
import MyAccountPage from "./pages/MyAccountPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import ManageBooksPage from "./pages/ManageBooksPage.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppNavbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <BrowseBooksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book/:id"
            element={
              <ProtectedRoute>
                <BookDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <MyAccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <LibrarianRoute>
                <AdminDashboardPage />
              </LibrarianRoute>
            }
          />
          <Route
            path="/admin/books"
            element={
              <LibrarianRoute>
                <ManageBooksPage />
              </LibrarianRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
