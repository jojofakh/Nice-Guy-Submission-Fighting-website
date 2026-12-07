import { Link, NavLink } from 'react-router';
import logo from '../assets/ngsf-logo.png';

export default function NavBar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src={logo} alt="" />
        <span>NGSF</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/member">Member</NavLink>
        <NavLink to="/admin">Admin</NavLink>
        <NavLink to="/login">Log in</NavLink>
        <NavLink to="/register" className="nav-button">Join</NavLink>
      </nav>
    </header>
  );
}
