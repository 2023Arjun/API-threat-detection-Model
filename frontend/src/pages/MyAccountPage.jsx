import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Tab,
  Tabs,
  Table,
  Badge,
  Button,
  Alert,
} from "react-bootstrap";
import { getMyBorrows } from "../services/borrowService.js";
import {
  getMyReservations,
  cancelReservation,
} from "../services/reservationService.js";
import {
  getMyNotifications,
  markAsRead,
} from "../services/notificationService.js";
import { returnBook } from "../services/borrowService.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  FaUser,
  FaBook,
  FaCalendarCheck,
  FaBell,
  FaCheckCircle,
  FaTimesCircle,
  FaUndo,
} from "react-icons/fa";

const MyAccountPage = () => {
  const [borrows, setBorrows] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [borrowsData, reservationsData, notificationsData] =
        await Promise.all([
          getMyBorrows(),
          getMyReservations(),
          getMyNotifications(),
        ]);
      setBorrows(borrowsData);
      setReservations(reservationsData);
      setNotifications(notificationsData);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (transactionId) => {
    try {
      setError("");
      setSuccess("");
      await returnBook(transactionId);
      setSuccess("Book returned successfully!");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to return book");
    }
  };

  const handleCancelReservation = async (reservationId) => {
    try {
      setError("");
      setSuccess("");
      await cancelReservation(reservationId);
      setSuccess("Reservation cancelled successfully!");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel reservation");
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);
      loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to mark notification as read"
      );
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const activeBorrows = borrows.filter((b) => b.status === "active");
  const overdueBorrows = borrows.filter((b) => b.status === "overdue");
  const pastBorrows = borrows.filter((b) => b.status === "returned");

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2>
            <FaUser className="me-2" />
            My Account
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

      {success && (
        <Row className="mb-3">
          <Col>
            <Alert variant="success" dismissible onClose={() => setSuccess("")}>
              {success}
            </Alert>
          </Col>
        </Row>
      )}

      <Tabs defaultActiveKey="borrows" className="mb-4">
        <Tab
          eventKey="borrows"
          title={
            <>
              <FaBook className="me-1" />
              My Borrows
            </>
          }
        >
          <Card>
            <Card.Body>
              <h5 className="mb-3">Active Borrows</h5>
              {activeBorrows.length === 0 ? (
                <p className="text-muted">No active borrows</p>
              ) : (
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Author</th>
                      <th>Borrow Date</th>
                      <th>Due Date</th>
                      <th>Fee</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeBorrows.map((borrow) => {
                      const totalFee = parseFloat(borrow.totalFee || 0);
                      const extraFees = parseFloat(borrow.extraFees || 0);
                      return (
                        <tr key={borrow.id}>
                          <td>{borrow.bookCopy?.book?.title}</td>
                          <td>{borrow.bookCopy?.book?.author}</td>
                          <td>
                            {new Date(borrow.borrowDate).toLocaleDateString()}
                          </td>
                          <td>
                            {new Date(borrow.dueDate).toLocaleDateString()}
                          </td>
                          <td>
                            {totalFee > 0 ? (
                              <span>
                                £{totalFee.toFixed(2)}
                                {extraFees > 0 && (
                                  <small className="text-muted d-block">
                                    (includes £{extraFees.toFixed(2)} in fees)
                                  </small>
                                )}
                              </span>
                            ) : (
                              <span className="text-muted">£0.00</span>
                            )}
                          </td>
                          <td>
                            <Badge
                              bg={
                                borrow.status === "overdue"
                                  ? "danger"
                                  : "success"
                              }
                            >
                              {borrow.status}
                            </Badge>
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleReturn(borrow.id)}
                            >
                              <FaUndo className="me-1" />
                              Return
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}

              {overdueBorrows.length > 0 && (
                <>
                  <h5 className="mb-3 mt-4">Overdue Books</h5>
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Author</th>
                        <th>Due Date</th>
                        <th>Fee</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overdueBorrows.map((borrow) => (
                        <tr key={borrow.id}>
                          <td>{borrow.bookCopy?.book?.title}</td>
                          <td>{borrow.bookCopy?.book?.author}</td>
                          <td>
                            {new Date(borrow.dueDate).toLocaleDateString()}
                          </td>
                          <td>
                            £{parseFloat(borrow.totalFee || 0).toFixed(2)}
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleReturn(borrow.id)}
                            >
                              <FaUndo className="me-1" />
                              Return
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              )}

              {pastBorrows.length > 0 && (
                <>
                  <h5 className="mb-3 mt-4">Borrow History</h5>
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Author</th>
                        <th>Borrow Date</th>
                        <th>Return Date</th>
                        <th>Fee</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastBorrows.map((borrow) => {
                        const totalFee = parseFloat(borrow.totalFee || 0);
                        const extraFees = parseFloat(borrow.extraFees || 0);
                        return (
                          <tr key={borrow.id}>
                            <td>{borrow.bookCopy?.book?.title}</td>
                            <td>{borrow.bookCopy?.book?.author}</td>
                            <td>
                              {new Date(borrow.borrowDate).toLocaleDateString()}
                            </td>
                            <td>
                              {borrow.returnDate
                                ? new Date(
                                    borrow.returnDate
                                  ).toLocaleDateString()
                                : "-"}
                            </td>
                            <td>
                              {totalFee > 0 ? (
                                <span>
                                  £{totalFee.toFixed(2)}
                                  {extraFees > 0 && (
                                    <small className="text-muted d-block">
                                      (includes £{extraFees.toFixed(2)} in fees)
                                    </small>
                                  )}
                                </span>
                              ) : (
                                <span className="text-muted">£0.00</span>
                              )}
                            </td>
                            <td>
                              <Badge bg="secondary">{borrow.status}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab
          eventKey="reservations"
          title={
            <>
              <FaCalendarCheck className="me-1" />
              Reservations
            </>
          }
        >
          <Card>
            <Card.Body>
              {reservations.filter((r) => r.status !== "cancelled").length ===
              0 ? (
                <p className="text-muted">No active reservations</p>
              ) : (
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Author</th>
                      <th>Reservation Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations
                      .filter((r) => r.status !== "cancelled")
                      .map((reservation) => (
                        <tr key={reservation.id}>
                          <td>{reservation.book?.title}</td>
                          <td>{reservation.book?.author}</td>
                          <td>
                            {new Date(
                              reservation.reservationDate
                            ).toLocaleDateString()}
                          </td>
                          <td>
                            <Badge
                              bg={
                                reservation.status === "notified"
                                  ? "success"
                                  : reservation.status === "borrowed"
                                  ? "info"
                                  : "warning"
                              }
                            >
                              {reservation.status}
                            </Badge>
                          </td>
                          <td>
                            {reservation.status !== "cancelled" &&
                              reservation.status !== "borrowed" && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() =>
                                    handleCancelReservation(reservation.id)
                                  }
                                >
                                  <FaTimesCircle className="me-1" />
                                  Cancel
                                </Button>
                              )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab
          eventKey="notifications"
          title={
            <>
              <FaBell className="me-1" />
              Notifications
              {notifications.filter((n) => !n.isRead).length > 0 && (
                <Badge bg="danger" className="ms-2">
                  {notifications.filter((n) => !n.isRead).length}
                </Badge>
              )}
            </>
          }
        >
          <Card>
            <Card.Body>
              {notifications.length === 0 ? (
                <p className="text-muted">No notifications</p>
              ) : (
                <div className="list-group">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`list-group-item ${
                        !notification.isRead ? "list-group-item-warning" : ""
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{notification.message}</h6>
                          <small className="text-muted">
                            {new Date(notification.createdAt).toLocaleString()}
                          </small>
                        </div>
                        {!notification.isRead && (
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleMarkAsRead(notification.id)}
                          >
                            <FaCheckCircle className="me-1" />
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default MyAccountPage;
