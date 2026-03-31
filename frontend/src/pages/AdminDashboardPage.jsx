import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Table, Badge } from "react-bootstrap";
import { getAllBorrows, getOverdue, getDashboardMetrics } from "../services/adminService.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { 
  FaTachometerAlt, 
  FaBook, 
  FaUsers, 
  FaExclamationTriangle,
  FaClock
} from "react-icons/fa";

const AdminDashboardPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [borrows, setBorrows] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [metricsData, borrowsData, overdueData] = await Promise.all([
        getDashboardMetrics(),
        getAllBorrows(),
        getOverdue(),
      ]);
      setMetrics(metricsData);
      setBorrows(borrowsData);
      setOverdue(overdueData);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2>
            <FaTachometerAlt className="me-2" />
            Admin Dashboard
          </h2>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <ErrorMessage message={error} onClose={() => setError("")} />
          </Col>
        </Row>
      )}

      {metrics && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <FaBook className="fs-1 text-primary mb-2" />
                <h4>{metrics.totalBooks}</h4>
                <p className="text-muted mb-0">Total Books</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <FaUsers className="fs-1 text-info mb-2" />
                <h4>{metrics.totalUsers}</h4>
                <p className="text-muted mb-0">Total Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <FaClock className="fs-1 text-warning mb-2" />
                <h4>{metrics.activeBorrows}</h4>
                <p className="text-muted mb-0">Active Borrows</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <FaExclamationTriangle className="fs-1 text-danger mb-2" />
                <h4>{metrics.overdueCount}</h4>
                <p className="text-muted mb-0">Overdue</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row>
        <Col md={6} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Active Borrows</h5>
            </Card.Header>
            <Card.Body>
              {borrows.length === 0 ? (
                <p className="text-muted">No active borrows</p>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Book</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {borrows.slice(0, 10).map((borrow) => (
                      <tr key={borrow.id}>
                        <td>{borrow.user?.name}</td>
                        <td>{borrow.bookCopy?.book?.title}</td>
                        <td>{new Date(borrow.dueDate).toLocaleDateString()}</td>
                        <td>
                          <Badge bg="success">{borrow.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Overdue Books</h5>
            </Card.Header>
            <Card.Body>
              {overdue.length === 0 ? (
                <p className="text-muted">No overdue books</p>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Book</th>
                      <th>Due Date</th>
                      <th>Days Overdue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdue.map((borrow) => {
                      const daysOverdue = Math.ceil(
                        (new Date() - new Date(borrow.dueDate)) / (1000 * 60 * 60 * 24)
                      );
                      return (
                        <tr key={borrow.id}>
                          <td>{borrow.user?.name}</td>
                          <td>{borrow.bookCopy?.book?.title}</td>
                          <td>{new Date(borrow.dueDate).toLocaleDateString()}</td>
                          <td>
                            <Badge bg="danger">{daysOverdue} days</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboardPage;


