
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const ADMIN_API_BASE = "http://localhost:3000/api/v3/admin";

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [user, setUser] = useState(null);
    const [dashboardStats, setDashboardStats] = useState(null);
    const [usersList, setUsersList] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser.role !== 'admin') {
                navigate('/dashboard');
            } else {
                setUser(parsedUser);
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setError('');

            try {
                if (activeTab === 'dashboard') {
                    const response = await api.get(`${ADMIN_API_BASE}/dashboard`);
                    if (response.data && response.data.data) {
                        setDashboardStats(response.data.data);
                    }
                } else if (activeTab === 'users') {
                    const response = await api.get(`${ADMIN_API_BASE}/userManagement`);
                    if (response.data && response.data.data) {
                        setUsersList(response.data.data);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch admin data", err);
                setError("Failed to load data.");
            }
        };

        if (user) {
            fetchData();
        }
    }, [activeTab, user]);

    const handleLogout = async () => {
        try {
            await api.post(`${ADMIN_API_BASE}/logout`);
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('profile', file);
        try {
            const response = await api.post(`${ADMIN_API_BASE}/uploadProfilePhoto`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            if (response.data && response.data.data) {
                const updatedUser = { ...user, profilePhoto: response.data.data.profilePhoto };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
            }
        } catch (err) {
            console.error("Upload failed", err);
            alert("Failed to upload photo");
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <div>
                        <h2>Admin Profile</h2>
                        {user && (
                            <div className="profile-details-container" style={{ textAlign: 'center', maxWidth: '400px', margin: '0 auto' }}>
                                <div className="profile-photo-wrapper" style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 20px' }}>
                                    <img
                                        src={user.profilePhoto || `https://ui-avatars.com/api/?name=${user.fullName}&background=random`}
                                        alt="Profile"
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    />
                                    <label htmlFor="photo-upload" className="photo-upload-btn" style={{ position: 'absolute', bottom: '0', right: '10px', background: '#4a90e2', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                                        📷
                                    </label>
                                    <input type="file" id="photo-upload" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                                </div>
                                <div className="profile-info card" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Name:</strong> {user.fullName}</p>
                                    <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Email:</strong> {user.email}</p>
                                    <span style={{ background: '#e74c3c', color: 'white', padding: '5px 10px', borderRadius: '4px', fontSize: '0.9rem' }}>Admin</span>
                                    <button onClick={handleLogout} className="btn-secondary" style={{ marginTop: '10px', width: 'auto', padding: '10px 30px' }}>Logout</button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 'dashboard':
                return (
                    <div>
                        <h2>Admin Dashboard</h2>
                        {dashboardStats ? (
                            <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
                                <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h3>Total Users</h3>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3498db' }}>{dashboardStats.totalUsers}</p>
                                </div>
                                <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h3>Completed Tasks</h3>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#27ae60' }}>{dashboardStats.completedTodos}</p>
                                </div>
                                <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h3>Pending Tasks</h3>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f39c12' }}>{dashboardStats.pendingTodos}</p>
                                </div>
                                <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h3>Archived Tasks</h3>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#95a5a6' }}>{dashboardStats.archiveTodos}</p>
                                </div>
                            </div>
                        ) : <p>Loading stats...</p>}
                    </div>
                );
            case 'users':
                return (
                    <div>
                        <h2>User Management ({usersList.length})</h2>
                        <div className="users-table-container" style={{ overflowX: 'auto', marginTop: '20px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hiddenboxShadow: 0 2px 4px rgba(0,0,0,0.1)' }}>
                                <thead style={{ background: '#f8f9fa' }}>
                                    <tr>
                                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Name</th>
                                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Email</th>
                                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Completed</th>
                                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Pending</th>
                                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Archived</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usersList.map(u => (
                                        <tr key={u._id} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '12px' }}>{u.fullName}</td>
                                            <td style={{ padding: '12px' }}>{u.email}</td>
                                            <td style={{ padding: '12px', textAlign: 'center', color: '#27ae60' }}>{u.completedTodos}</td>
                                            <td style={{ padding: '12px', textAlign: 'center', color: '#f39c12' }}>{u.pendingTodos}</td>
                                            <td style={{ padding: '12px', textAlign: 'center', color: '#95a5a6' }}>{u.archiveTodos}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h3>Admin Panel</h3>
                </div>
                <nav className="sidebar-nav">
                    <button className={`sidebar-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                        👤 Profile
                    </button>
                    <button className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
                        📊 Dashboard
                    </button>
                    <button className={`sidebar-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
                        👥 Users
                    </button>
                </nav>
            </aside>
            <main className="main-content">
                <header className="top-header">
                    <div className="user-welcome">
                        <span>Welcome, Admin {user?.fullName}</span>
                    </div>
                </header>
                <div className="content-area">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
