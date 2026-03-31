import { Navbar, Nav, Container, NavDropdown } from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";
import { useAuth } from "../context/AuthContext.jsx";
import {
  FaBook,
  FaUser,
  FaSignOutAlt,
  FaTachometerAlt,
  FaBookOpen,
} from "react-icons/fa";

const AppNavbar = () => {
  const { user, logout, isAuthenticated, isLibrarian } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <LinkContainer to="/">
          <Navbar.Brand>
            <FaBook className="me-2" />
            LibraryHub
          </Navbar.Brand>
        </LinkContainer>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {isAuthenticated && (
              <>
                <LinkContainer to="/">
                  <Nav.Link>
                    <FaBookOpen className="me-1" />
                    Browse Books
                  </Nav.Link>
                </LinkContainer>
                <LinkContainer to="/account">
                  <Nav.Link>
                    <FaUser className="me-1" />
                    My Account
                  </Nav.Link>
                </LinkContainer>
                {isLibrarian && (
                  <>
                    <LinkContainer to="/admin/dashboard">
                      <Nav.Link>
                        <FaTachometerAlt className="me-1" />
                        Dashboard
                      </Nav.Link>
                    </LinkContainer>
                    <LinkContainer to="/admin/books">
                      <Nav.Link>
                        <FaBook className="me-1" />
                        Manage Books
                      </Nav.Link>
                    </LinkContainer>
                  </>
                )}
              </>
            )}
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <NavDropdown
                title={user?.name || "User"}
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item disabled>
                  <FaUser className="me-2" />
                  {user?.email}
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  <FaSignOutAlt className="me-2" />
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <LinkContainer to="/login">
                  <Nav.Link>Login</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/register">
                  <Nav.Link>Register</Nav.Link>
                </LinkContainer>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
