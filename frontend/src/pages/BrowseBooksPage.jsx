import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, InputGroup, Badge, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { getBooks } from "../services/bookService.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { FaSearch, FaBook, FaUser, FaBarcode, FaBookOpen } from "react-icons/fa";

const BrowseBooksPage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const data = await getBooks(searchQuery);
      setBooks(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadBooks();
  };

  if (loading && books.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2>
            <FaBook className="me-2" />
            Browse Books
          </h2>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={8}>
          <Form onSubmit={handleSearch}>
            <InputGroup>
              <InputGroup.Text>
                <FaSearch />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by title, author, or ISBN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button variant="primary" type="submit">
                Search
              </Button>
            </InputGroup>
          </Form>
        </Col>
      </Row>

      {error && (
        <Row>
          <Col>
            <ErrorMessage message={error} onClose={() => setError("")} />
          </Col>
        </Row>
      )}

      <Row>
        {books.length === 0 ? (
          <Col>
            <p className="text-center text-muted">No books found</p>
          </Col>
        ) : (
          books.map((book) => (
            <Col key={book.id} md={6} lg={4} className="mb-4">
              <Card>
                <Card.Body>
                  <Card.Title>{book.title}</Card.Title>
                  <Card.Text className="text-muted">
                    <FaUser className="me-1" />
                    by {book.author}
                  </Card.Text>
                  <div className="mb-2">
                    <small className="text-muted">
                      <FaBarcode className="me-1" />
                      ISBN: {book.isbn}
                    </small>
                  </div>
                  {book.category && (
                    <div className="mb-2">
                      <Badge bg="secondary">{book.category}</Badge>
                    </div>
                  )}
                  <div className="mb-3">
                    <Badge bg={book.availableCopies > 0 ? "success" : "danger"}>
                      {book.availableCopies} Copies Available
                    </Badge>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => navigate(`/book/${book.id}`)}
                    className="w-100"
                  >
                    <FaBookOpen className="me-2" />
                    View Details
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </Container>
  );
};

export default BrowseBooksPage;


