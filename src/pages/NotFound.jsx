import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="center-box">
      <h2>404 - Page Not Found</h2>
      <p>That page doesn't exist.</p>
      <Link to="/">Back to home</Link>
    </div>
  );
}
