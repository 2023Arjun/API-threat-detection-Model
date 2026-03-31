import { Spinner } from "react-bootstrap";

const LoadingSpinner = ({ size = "md" }) => {
  return (
    <div className="text-center p-5">
      <Spinner animation="border" variant="primary" size={size} />
      <p className="mt-3">Loading...</p>
    </div>
  );
};

export default LoadingSpinner;


