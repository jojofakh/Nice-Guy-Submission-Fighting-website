import { Link } from 'react-router';

// Shows the page inside it (children) only when the right person is logged in.
// With adminOnly, members see "Access denied" instead.
export default function RequireLogin({ user, adminOnly = false, children }) {
  if (!user) {
    return (
      <div className="center-box card">
        <h2>Please log in</h2>
        <p>You need to be logged in to see this page.</p>
        <Link to="/login" className="button">Log in</Link>
      </div>
    );
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="center-box card">
        <h2>Access denied</h2>
        <p>Only coaches and the gym owner can open this page.</p>
        <Link to="/member" className="button">Go to my dashboard</Link>
      </div>
    );
  }

  return children;
}
