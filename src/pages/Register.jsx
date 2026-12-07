import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

// Checks the form and returns an object with one message per bad field.
function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!form.email.includes('@') || !form.email.includes('.')) errors.email = 'Enter a valid email.';
  if (form.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (form.confirm !== form.password) errors.confirm = 'Passwords do not match.';
  return errors;
}

export default function Register({ onRegister }) {
  // One state object for the whole form.
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // One change handler for every input, using the input's name.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const error = onRegister(form.fullName.trim(), form.email.trim(), form.password);
    if (error) {
      setMessage(error);
      return;
    }
    navigate('/member');
  }

  return (
    <div className="card form-card">
      <h2>Create an Account</h2>
      <p className="muted">Sign up to see the class schedule, announcements and your attendance.</p>

      {message && <p role="alert" className="error">{message}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} />
          {errors.fullName && <p className="field-error">{errors.fullName}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" value={form.confirm} onChange={handleChange} />
          {errors.confirm && <p className="field-error">{errors.confirm}</p>}
        </div>

        <button type="submit">Create account</button>
      </form>

      <p>
        Already a member? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
