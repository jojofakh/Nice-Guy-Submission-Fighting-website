import { Link, NavLink, useNavigate } from 'react-router';
import logo from '../assets/ngsf-logo.png';

export default function NavBar({ user, onLogout }) {
  const navigate = useNavigate();

  function handleLogoutClick() {
    onLogout();
    navigate('/');
  }

  // Different links for visitors, members and admins (conditional rendering).
  let links;
  if (!user) {
    links = (
      <>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/login">Log in</NavLink>
        <NavLink to="/register" className="nav-button">Join</NavLink>
      </>
    );
  } else if (user.role === 'admin') {
    links = (
      <>
        <NavLink to="/admin" end>Overview</NavLink>
        <NavLink to="/admin/classes">Classes</NavLink>
        <NavLink to="/admin/announcements">Announcements</NavLink>
        <NavLink to="/admin/attendance">Attendance</NavLink>
      </>
    );
  } else {
    links = (
      <>
        <NavLink to="/member" end>Dashboard</NavLink>
        <NavLink to="/member/schedule">Schedule</NavLink>
        <NavLink to="/member/announcements">Announcements</NavLink>
        <NavLink to="/member/attendance">My Attendance</NavLink>
      </>
    );
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src={logo} alt="" />
        <span>NGSF</span>
      </Link>

      <nav className="nav-links">
        {links}
        {user && (
          <>
            <span className="nav-user">{user.fullName}</span>
            <button type="button" onClick={handleLogoutClick}>Log out</button>
          </>
        )}
      </nav>
    </header>
  );
}
