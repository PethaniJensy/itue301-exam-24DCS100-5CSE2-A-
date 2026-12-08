import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="nav">
      {!token && <Link to="/">Login</Link>}
      {token && <Link to="/book">Book Parcel</Link>}
      {token && <Link to="/my-parcels">My Parcels</Link>}
      {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      {token && <button onClick={handleLogout}>Logout</button>}
    </div>
  );
}

export default NavBar;
