import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Modal,
  Badge,
  Alert,
} from "react-bootstrap";
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
} from "../services/bookService.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  FaBook,
  FaPlus,
  FaTrash,
  FaBarcode,
  FaUser,
  FaEdit,
} from "react-icons/fa";

const ManageBooksPage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    description: "",
    numberOfCopies: 1,
    numberOfCopiesToAdd: 0,
  });

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const data = await getBooks();
      setBooks(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (e.target.name === "author") {
      //validate the author name, shouldnot contain any numbers or special characters
      if (/[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]+/.test(e.target.value)) {
        setError(
          "Author name should not contain any numbers or special characters"
        );
        return;
      }
      setError("");
    }

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setSuccess("");
      if (editingBook) {
        const { numberOfCopies, ...updateData } = formData;
        await updateBook(editingBook.id, updateData);
        setSuccess("Book updated successfully!");
      } else {
        await createBook(formData);
        setSuccess("Book added successfully!");
      }
      setShowModal(false);
      setEditingBook(null);
      setFormData({
        title: "",
        author: "",
        isbn: "",
        category: "",
        description: "",
        numberOfCopies: 1,
        numberOfCopiesToAdd: 0,
      });
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save book");
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category || "",
      description: book.description || "",
      numberOfCopies: book.totalCopies,
      numberOfCopiesToAdd: 0,
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBook(null);
    setFormData({
      title: "",
      author: "",
      isbn: "",
      category: "",
      description: "",
      numberOfCopies: 1,
      numberOfCopiesToAdd: 0,
    });
  };

  const handleDeleteClick = (book) => {
    setBookToDelete(book);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!bookToDelete) return;

    try {
      setDeleteLoading(true);
      setError("");
      setSuccess("");
      await deleteBook(bookToDelete.id);
      setSuccess("Book deleted successfully!");
      setShowDeleteModal(false);
      setBookToDelete(null);
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete book");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setBookToDelete(null);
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
            Manage Books
          </h2>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <FaPlus className="me-2" />
            Add Book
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

      <Card>
        <Card.Body>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Available</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No books found
                  </td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book.id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn}</td>
                    <td>
                      {book.category && (
                        <Badge bg="secondary">{book.category}</Badge>
                      )}
                    </td>
                    <td>
                      <Badge
                        bg={book.availableCopies > 0 ? "success" : "danger"}
                      >
                        {book.availableCopies}
                      </Badge>
                    </td>
                    <td>{book.totalCopies}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEdit(book)}
                      >
                        <FaEdit className="me-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteClick(book)}
                      >
                        <FaTrash className="me-1" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingBook ? (
              <>
                <FaEdit className="me-2" />
                Edit Book
              </>
            ) : (
              <>
                <FaPlus className="me-2" />
                Add New Book
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>
                <FaBook className="me-2" />
                Title
              </Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <FaUser className="me-2" />
                Author
              </Form.Label>
              <Form.Control
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <FaBarcode className="me-2" />
                ISBN
              </Form.Label>
              <Form.Control
                type="number"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                required
                disabled={editingBook !== null}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </Form.Group>

            {editingBook ? (
              <Form.Group className="mb-3">
                <Form.Label>Add More Copies</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  name="numberOfCopiesToAdd"
                  value={formData.numberOfCopiesToAdd}
                  onChange={handleChange}
                />
                <Form.Text className="text-muted">
                  Current total: {editingBook.totalCopies} copies
                </Form.Text>
              </Form.Group>
            ) : (
              <Form.Group className="mb-3">
                <Form.Label>Number of Copies</Form.Label>
                <Form.Control
                  type="number"
                  min="1"
                  name="numberOfCopies"
                  value={formData.numberOfCopies}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingBook ? "Update Book" : "Add Book"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showDeleteModal} onHide={handleDeleteCancel}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FaTrash className="me-2" />
            Delete Book
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {bookToDelete && (
            <>
              <p>Are you sure you want to delete this book?</p>
              <div className="border p-3 rounded bg-light">
                <p className="mb-1">
                  <strong>Title:</strong> {bookToDelete.title}
                </p>
                <p className="mb-1">
                  <strong>Author:</strong> {bookToDelete.author}
                </p>
                <p className="mb-0">
                  <strong>ISBN:</strong> {bookToDelete.isbn}
                </p>
              </div>
              <p className="text-danger mt-3 mb-0">
                <small>This action cannot be undone.</small>
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={handleDeleteCancel}
            disabled={deleteLoading}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={deleteLoading}
          >
            {deleteLoading ? "Deleting..." : "Delete Book"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ManageBooksPage;