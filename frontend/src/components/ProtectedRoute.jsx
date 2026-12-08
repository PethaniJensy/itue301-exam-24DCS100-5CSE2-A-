import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wrap a page with this to protect it.
// No token -> go to login. Wrong role (when "role" prop is given) -> go to /my-parcels.
function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  if (!token) return <Navigate to="/" />;
  if (role && userRole !== role) return <Navigate to="/my-parcels" />;

  return children;
}

export default ProtectedRoute;
