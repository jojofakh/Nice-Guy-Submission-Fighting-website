import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

export default function Login({ onLogin }) {
  // Controlled inputs: the values live in state.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault(); // Stop the page from reloading.

    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Enter your email.';
    if (!password) newErrors.password = 'Enter your password.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const account = onLogin(email.trim(), password);
    if (!account) {
      setMessage('Email or password is incorrect.');
      return;
    }

    // Admins go to the admin pages, members to their dashboard.
    navigate(account.role === 'admin' ? '/admin' : '/member');
  }

  return (
    <div className="card form-card">
      <h2>Log In</h2>
      <p className="muted">Welcome back. Log in to see your classes and announcements.</p>

      {message && <p role="alert" className="error">{message}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <button type="submit">Log in</button>
      </form>

      <p>
        New to the gym? <Link to="/register">Create an account</Link>
      </p>

      <div className="demo-accounts">
        <p><strong>Demo accounts</strong> (password <code>ngsf2026</code>)</p>
        <p>Member: <code>jordan@ngsf.com</code></p>
        <p>Admin: <code>alex@ngsf.com</code></p>
      </div>
    </div>
  );
}
