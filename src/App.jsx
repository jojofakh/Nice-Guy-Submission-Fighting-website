import { useState } from 'react';
import { Routes, Route } from 'react-router';

import NavBar from './components/NavBar';
import Footer from './components/Footer';
import RequireLogin from './components/RequireLogin';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

import Dashboard from './pages/member/Dashboard';
import Schedule from './pages/member/Schedule';
import Announcements from './pages/member/Announcements';
import MyAttendance from './pages/member/MyAttendance';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageClasses from './pages/admin/ManageClasses';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';
import RecordAttendance from './pages/admin/RecordAttendance';

import * as sample from './data';

export default function App() {
  // All of the app's data lives here and is passed down to the pages as props
  // (lifting state up), so every page always shows the same data.
  const [accounts, setAccounts] = useState(sample.accounts);
  const [classes] = useState(sample.classes);
  const [announcements] = useState(sample.announcements);
  const [attendance] = useState(sample.attendance);

  // The account that is logged in, or null when nobody is.
  const [user, setUser] = useState(null);

  // Returns the account when the email and password match, otherwise null.
  function handleLogin(email, password) {
    const account = accounts.find(
      item => item.email.toLowerCase() === email.toLowerCase() && item.password === password
    );
    if (account) setUser(account);
    return account || null;
  }

  function handleLogout() {
    setUser(null);
  }

  // Creates a new member account and logs it in.
  // Returns an error message, or '' when it worked.
  function handleRegister(fullName, email, password) {
    const taken = accounts.some(item => item.email.toLowerCase() === email.toLowerCase());
    if (taken) return 'An account with that email already exists.';

    const newAccount = {
      id: Date.now(),
      fullName,
      email,
      password,
      role: 'member',
      joined: new Date().toISOString().slice(0, 10)
    };
    setAccounts(prev => [...prev, newAccount]);
    setUser(newAccount);
    return '';
  }

  return (
    <div className="app">
      <NavBar user={user} onLogout={handleLogout} />

      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register onRegister={handleRegister} />} />

          {/* Member pages: anyone who is logged in */}
          <Route
            path="/member"
            element={
              <RequireLogin user={user}>
                <Dashboard
                  user={user}
                  classes={classes}
                  announcements={announcements}
                  attendance={attendance}
                />
              </RequireLogin>
            }
          />
          <Route
            path="/member/schedule"
            element={
              <RequireLogin user={user}>
                <Schedule classes={classes} />
              </RequireLogin>
            }
          />
          <Route
            path="/member/announcements"
            element={
              <RequireLogin user={user}>
                <Announcements announcements={announcements} />
              </RequireLogin>
            }
          />
          <Route
            path="/member/attendance"
            element={
              <RequireLogin user={user}>
                <MyAttendance user={user} classes={classes} attendance={attendance} />
              </RequireLogin>
            }
          />

          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/classes" element={<ManageClasses />} />
          <Route path="/admin/announcements" element={<ManageAnnouncements />} />
          <Route path="/admin/attendance" element={<RecordAttendance />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
