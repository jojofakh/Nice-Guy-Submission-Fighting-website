import { Routes, Route } from 'react-router';

import NavBar from './components/NavBar';
import Footer from './components/Footer';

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

export default function App() {
  return (
    <div className="app">
      <NavBar />

      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/member" element={<Dashboard />} />
          <Route path="/member/schedule" element={<Schedule />} />
          <Route path="/member/announcements" element={<Announcements />} />
          <Route path="/member/attendance" element={<MyAttendance />} />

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
