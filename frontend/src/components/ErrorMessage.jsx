import { Alert } from "react-bootstrap";
import { FaExclamationTriangle } from "react-icons/fa";

const ErrorMessage = ({ message, onClose }) => {
  return (
    <Alert variant="danger" dismissible onClose={onClose}>
      <FaExclamationTriangle className="me-2" />
      {message}
    </Alert>
  );
};

export default ErrorMessage;


