import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Badge, Alert } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import { getBookById } from "../services/bookService.js";
import { borrowBook } from "../services/borrowService.js";
import { createReservation } from "../services/reservationService.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { 
  FaBook, 
  FaUser, 
  FaBarcode, 
  FaBookOpen, 
  FaCalendarCheck,
  FaArrowLeft 
} from "react-icons/fa";

const BookDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadBook();
  }, [id]);

  const loadBook = async () => {
    try {
      setLoading(true);
      const data = await getBookById(id);
      setBook(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load book");
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async () => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");
      await borrowBook(id);
      setSuccess("Book borrowed successfully!");
      loadBook();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to borrow book");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReserve = async () => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");
      await createReservation(id);
      setSuccess("Book reserved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reserve book");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!book) {
    return (
      <Container className="mt-4">
        <ErrorMessage message="Book not found" />
      </Container>
    );
  }

  const isAvailable = book.availableCopies > 0;

  return (
    <Container className="mt-4">
      <Row className="mb-3">
        <Col>
          <Button variant="outline-secondary" onClick={() => navigate("/")}>
            <FaArrowLeft className="me-2" />
            Back to Browse
          </Button>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <ErrorMessage message={error} onClose={() => setError("")} />
          </Col>
        </Row>
      )}

      {success && (
        <Row className="mb-3">
          <Col>
            <Alert variant="success" dismissible onClose={() => setSuccess("")}>
              {success}
            </Alert>
          </Col>
        </Row>
      )}

      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title className="h3">{book.title}</Card.Title>
              <Card.Text className="text-muted mb-3">
                <FaUser className="me-2" />
                by {book.author}
              </Card.Text>

              <div className="mb-3">
                <p>
                  <FaBarcode className="me-2" />
                  <strong>ISBN:</strong> {book.isbn}
                </p>
                {book.category && (
                  <p>
                    <strong>Category:</strong> <Badge bg="secondary">{book.category}</Badge>
                  </p>
                )}
                <p>
                  <strong>Available Copies:</strong>{" "}
                  <Badge bg={isAvailable ? "success" : "danger"}>
                    {book.availableCopies}
                  </Badge>
                </p>
                <p>
                  <strong>Total Copies:</strong> {book.totalCopies}
                </p>
              </div>

              {book.description && (
                <div className="mb-3">
                  <h5>Description</h5>
                  <p>{book.description}</p>
                </div>
              )}

              <div className="d-grid gap-2">
                {isAvailable ? (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleBorrow}
                    disabled={actionLoading}
                  >
                    <FaBookOpen className="me-2" />
                    {actionLoading ? "Processing..." : "Borrow Book"}
                  </Button>
                ) : (
                  <Button
                    variant="warning"
                    size="lg"
                    onClick={handleReserve}
                    disabled={actionLoading}
                  >
                    <FaCalendarCheck className="me-2" />
                    {actionLoading ? "Processing..." : "Reserve Book"}
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default BookDetailPage;


