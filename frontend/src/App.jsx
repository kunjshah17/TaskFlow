
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';

import Dashboard from './pages/Dashboard';

import Signup from './pages/Signup';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function Home() {
  return (
    <div className="home-container">
      <h1>TaskFlow</h1>
      <p>Organize your life, one task at a time.</p>
      <div className="action-buttons">
        <Link to="/login" className="btn-secondary">Login</Link>
        <Link to="/register" className="btn-primary">Get Started</Link>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
