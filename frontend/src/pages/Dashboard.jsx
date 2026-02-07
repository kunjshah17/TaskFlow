
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('inbox');
    const [todos, setTodos] = useState([]);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingTodoId, setEditingTodoId] = useState(null);
    const [parentTodoId, setParentTodoId] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [detailsData, setDetailsData] = useState(null);
    const [newTodo, setNewTodo] = useState({
        description: '',
        deadline: '',
        priority: '1', // Default to High (1)
        notes: ''
    });
    const [sortBy, setSortBy] = useState('');
    const [expandedNodes, setExpandedNodes] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        const fetchTodos = async () => {
            if (!user || activeTab === 'profile') return;

            try {
                // We use the configured api instance which has the base url /api/v1/user
                // So we just need to append /:userId/view
                const response = await api.get(`/${user._id}/view?status=${activeTab}&sorting=${sortBy}`);
                if (response.data && response.data.data) {
                    setTodos(response.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch todos", err);
                setError("Could not load tasks.");
            }
        };

        if (user) {
            fetchTodos();
        }
    }, [activeTab, user, sortBy]);

    const handleCreateOrEditTodo = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newTodo,
                priority: parseInt(newTodo.priority),
                deadline: new Date(newTodo.deadline).toISOString(),
                createdBy: user._id
            };

            if (editingTodoId) {
                // Edit Mode
                await api.post(`/${user._id}/todos/editTodo`, { ...payload, _id: editingTodoId });
            } else {
                // Create Mode (Parent or Child)
                const createPayload = { ...payload };
                if (parentTodoId) {
                    createPayload.parentTodo = parentTodoId;
                }
                await api.post(`/${user._id}/todos/createNewTodo`, createPayload);
            }

            closeModal();
            // Refresh list
            closeModal();
            // Refresh list
            const response = await api.get(`/${user._id}/view?status=${activeTab}&sorting=${sortBy}`);
            if (response.data && response.data.data) {
                setTodos(response.data.data);
            }
        } catch (err) {
            console.error("Failed to save todo", err);
        }
    };

    const handleToggleComplete = async (todo) => {
        try {
            await api.post(`/${user._id}/todos/changeTodoStatus`, {
                ...todo,
                isCompleted: !todo.isCompleted
            });
            // Refresh list
            const response = await api.get(`/${user._id}/view?status=${activeTab}&sorting=${sortBy}`);
            if (response.data && response.data.data) {
                setTodos(response.data.data);
            }
        } catch (err) {
            console.error("Failed to toggle status", err);
        }
    };

    const handleHardDelete = async (todo) => {
        if (!window.confirm("Are you sure you want to permanently delete this task? This cannot be undone.")) {
            return;
        }
        try {
            await api.post(`/${user._id}/todos/delete`, {
                ...todo
            });
            // Refresh list
            const response = await api.get(`/${user._id}/view?status=${activeTab}`);
            if (response.data && response.data.data) {
                setTodos(response.data.data);
            }
        } catch (err) {
            console.error("Failed to delete todo permanently", err);
        }
    };

    const handleArchive = async (todo) => {
        try {
            await api.post(`/${user._id}/todos/softDeleteOrRecover`, {
                ...todo,
                isDeleted: !todo.isDeleted
            });
            // Refresh list
            const response = await api.get(`/${user._id}/view?status=${activeTab}`);
            if (response.data && response.data.data) {
                setTodos(response.data.data);
            }
        } catch (err) {
            console.error("Failed to archive/restore", err);
        }
    };

    const openEditModal = (todo) => {
        setEditingTodoId(todo._id);
        setNewTodo({
            description: todo.description,
            deadline: new Date(todo.deadline).toISOString().slice(0, 16),
            priority: todo.priority.toString(),
            notes: todo.notes || ''
        });
        setShowCreateModal(true);
    };

    const openSubTodoModal = (parentId) => {
        setParentTodoId(parentId);
        setNewTodo({ description: '', deadline: '', priority: '1', notes: '' });
        setShowCreateModal(true);
    };

    const closeModal = () => {
        setShowCreateModal(false);
        setEditingTodoId(null);
        setParentTodoId(null);
        setNewTodo({ description: '', deadline: '', priority: '1', notes: '' });
    };

    const handleRemovePhoto = async () => {
        if (!confirm("Are you sure you want to remove your profile photo?")) return;
        try {
            const response = await api.post(`/${user._id}/removeProfilePhoto`);
            if (response.data && response.data.data) {
                const updatedUser = { ...user, profilePhoto: null };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
            }
        } catch (err) {
            console.error("Failed to remove photo", err);
            alert("Failed to remove photo");
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profile', file);

        try {
            const response = await api.post(`/${user._id}/uploadProfilePhoto`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (response.data && response.data.data) {
                const updatedUser = { ...user, profilePhoto: response.data.data.profilePhoto };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
            }
        } catch (err) {
            console.error("Failed to upload photo", err);
            alert("Failed to upload photo");
        }
    };

    const handleViewDetails = async (todoId) => {
        try {
            const response = await api.get(`/${user._id}/todos/details?todoId=${todoId}`);
            if (response.data && response.data.data) {
                setDetailsData(response.data.data);
                setShowDetailsModal(true);
            }
        } catch (err) {
            console.error("Failed to fetch details", err);
        }
    };

    const closeDetailsModal = () => {
        setShowDetailsModal(false);
        setDetailsData(null);
    };

    const handleLogout = async () => {
        try {
            await api.post(`/${user._id}/logout`);
        } catch (error) {
            console.error("Logout failed on server", error);
        } finally {
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    const toggleNode = (id) => {
        setExpandedNodes(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    // Helper to get children
    const getChildTodos = (parentId) => todos.filter(t => t.parentTodo === parentId);

    // Recursive component function
    const renderTodoNode = (todo) => {
        const children = getChildTodos(todo._id);
        const isSubTask = !!todo.parentTodo;
        const isExpanded = !!expandedNodes[todo._id];
        const hasChildren = children.length > 0;

        return (
            <div key={todo._id} className="todo-group">
                <div className={`todo-item card ${isSubTask ? 'sub-task' : ''}`} style={{ display: 'flex', alignItems: 'center' }}>
                    {/* Toggle Button */}
                    {hasChildren ? (
                        <button
                            onClick={() => toggleNode(todo._id)}
                            style={{
                                background: '#e1e5ea',
                                border: 'none',
                                cursor: 'pointer',
                                marginRight: '10px',
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.8rem',
                                color: '#555',
                                transition: 'background 0.2s'
                            }}
                            title={isExpanded ? "Collapse" : "Expand"}
                        >
                            {isExpanded ? '▼' : '▶'}
                        </button>
                    ) : (
                        <span style={{ width: '28px', display: 'inline-block' }}></span>
                    )}

                    <button
                        onClick={() => handleToggleComplete(todo)}
                        className={`toggle-complete-btn ${todo.isCompleted ? 'completed' : ''}`}
                        title={todo.isCompleted ? "Mark Incomplete" : "Mark Complete"}
                    >
                        {todo.isCompleted && <span className="check-icon">✓</span>}
                    </button>
                    <div className="todo-content" style={{ flex: 1 }}>
                        <h4 style={{ color: todo.isCompleted ? '#27ae60' : todo.isDeleted ? '#95a5a6' : 'inherit', marginBottom: '5px' }}>
                            {todo.description}
                            {todo.isDeleted && <span style={{ fontSize: '0.8rem', color: '#fff', background: '#95a5a6', padding: '2px 6px', borderRadius: '4px', marginLeft: '8px' }}>Archived</span>}
                        </h4>
                        <p className="todo-deadline">📅 {new Date(todo.deadline).toLocaleDateString()}</p>
                        {todo.notes && <p className="todo-notes">📝 {todo.notes}</p>}
                    </div>
                    <div className="todo-actions">
                        {activeTab === 'inbox' && (
                            <>
                                <button onClick={() => openSubTodoModal(todo._id)} className="icon-btn sub-task-btn" title="Add Sub-task">➕</button>
                                <button onClick={() => openEditModal(todo)} className="icon-btn edit-btn" title="Edit">✏️</button>
                            </>
                        )}
                        <button onClick={() => handleArchive(todo)} className="icon-btn delete-btn" title={todo.isDeleted ? "Restore" : "Archive"}>
                            {todo.isDeleted ? '♻️' : '🗑️'}
                        </button>
                        {todo.isDeleted && (
                            <button onClick={() => handleHardDelete(todo)} className="icon-btn delete-permanent-btn" title="Delete Permanently" style={{ marginLeft: '5px' }}>
                                ❌
                            </button>
                        )}
                        {(activeTab === 'completed' || activeTab === 'archive') && (
                            <button onClick={() => handleViewDetails(todo._id)} className="icon-btn details-btn" title="View Details" style={{ marginLeft: '5px' }}>ℹ️</button>
                        )}
                    </div>
                    {todo.priority && <span className={`priority-badge p-${todo.priority}`}>
                        {todo.priority === 1 ? 'High' : todo.priority === 2 ? 'Medium' : 'Low'}
                    </span>}
                </div>

                {/* Recursively render children */}
                {hasChildren && isExpanded && (
                    <div className="sub-tasks-container" style={{ paddingLeft: '20px' }}>
                        {children.map(child => renderTodoNode(child))}
                    </div>
                )}
            </div>
        );
    };

    const renderTodoList = () => {
        if (todos.length === 0) {
            if (error) return null;
            // ... (keep logic for empty state messages) ...
            let emptyTitle = "No tasks found";
            let emptyDesc = "You don't have any tasks here.";
            let emptyIcon = "📝";

            switch (activeTab) {
                case 'inbox':
                    emptyTitle = "You're all caught up!";
                    emptyDesc = "Create a new task to get started.";
                    emptyIcon = "🎉";
                    break;
                case 'completed':
                    emptyTitle = "No completed tasks yet";
                    emptyDesc = "Finish some tasks to see them here.";
                    emptyIcon = "✅";
                    break;
                case 'archive':
                    emptyTitle = "Archive is empty";
                    emptyDesc = "Deleted tasks will appear here.";
                    emptyIcon = "📦";
                    break;
            }

            return (
                <div className="empty-state">
                    <div className="empty-icon">{emptyIcon}</div>
                    <h3>{emptyTitle}</h3>
                    <p>{emptyDesc}</p>
                </div>
            );
        }

        if (activeTab === 'inbox') {
            // For Inbox, maintain hierarchy (Group by Root)
            const rootTodos = todos.filter(t => !t.parentTodo);
            return (
                <div className="todo-list">
                    {rootTodos.map(todo => renderTodoNode(todo))}
                </div>
            );
        } else {
            // For Completed/Archive, avoid duplicates.
            // Only render items if they are:
            // 1. True roots (no parent)
            // 2. Orphans (parent is NOT in the current list)
            const displayableTodos = todos.filter(t =>
                !t.parentTodo || !todos.find(p => p._id === t.parentTodo)
            );

            return (
                <div className="todo-list">
                    {displayableTodos.map(todo => renderTodoNode(todo))}
                </div>
            );
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <div>
                        <h2>My Profile</h2>
                        {user && (
                            <div className="profile-details-container" style={{ textAlign: 'center', maxWidth: '400px', margin: '0 auto' }}>
                                <div className="profile-photo-wrapper" style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 20px' }}>
                                    <img
                                        src={user.profilePhoto || "https://ui-avatars.com/api/?name=" + user.fullName + "&background=random"}
                                        alt="Profile"
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    />
                                    <label htmlFor="photo-upload" className="photo-upload-btn" style={{ position: 'absolute', bottom: '0', right: '10px', background: '#4a90e2', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} title="Change Photo">
                                        📷
                                    </label>
                                    {user.profilePhoto && (
                                        <button
                                            onClick={handleRemovePhoto}
                                            className="photo-remove-btn"
                                            style={{ position: 'absolute', top: '0', right: '10px', background: '#e74c3c', color: 'white', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
                                            title="Remove Photo"
                                        >
                                            ✕
                                        </button>
                                    )}
                                    <input
                                        type="file"
                                        id="photo-upload"
                                        accept="image/*"
                                        onChange={handlePhotoUpload}
                                        style={{ display: 'none' }}
                                    />
                                </div>
                                <div className="profile-info card" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Name:</strong> {user.fullName}</p>
                                    <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Email:</strong> {user.email}</p>
                                    <button onClick={handleLogout} className="btn-secondary" style={{ marginTop: '10px', width: 'auto', padding: '10px 30px' }}>Logout</button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 'inbox':
                return (
                    <div>
                        <div className="section-header">
                            <h2>Inbox</h2>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <select
                                    className="sort-dropdown"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                >
                                    <option value="">Sort By</option>
                                    <option value="createdAt">Date Created</option>
                                    <option value="priority">Priority</option>
                                    <option value="deadline">Deadline</option>
                                </select>
                                <button onClick={() => setShowCreateModal(true)} className="btn-primary create-btn">+ New Task</button>
                            </div>
                        </div>
                        {error && (
                            <div className="error-alert">
                                <span>⚠️</span>
                                <p>{error}</p>
                                <button onClick={() => window.location.reload()} className="retry-btn">Retry</button>
                            </div>
                        )}
                        {renderTodoList()}
                    </div>
                );
            case 'completed':
                return (
                    <div>
                        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2>Completed Tasks</h2>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <select
                                    className="sort-dropdown"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                >
                                    <option value="">Sort By</option>
                                    <option value="createdAt">Date Created</option>
                                    <option value="priority">Priority</option>
                                    <option value="deadline">Deadline</option>
                                </select>
                            </div>
                        </div>
                        {error && (
                            <div className="error-alert">
                                <span>⚠️</span>
                                <p>{error}</p>
                                <button onClick={() => window.location.reload()} className="retry-btn">Retry</button>
                            </div>
                        )}
                        {renderTodoList()}
                    </div>
                );
            case 'archive':
                return (
                    <div>
                        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2>Archive</h2>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <select
                                    className="sort-dropdown"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                >
                                    <option value="">Sort By</option>
                                    <option value="createdAt">Date Created</option>
                                    <option value="priority">Priority</option>
                                    <option value="deadline">Deadline</option>
                                </select>
                            </div>
                        </div>
                        {error && (
                            <div className="error-alert">
                                <span>⚠️</span>
                                <p>{error}</p>
                                <button onClick={() => window.location.reload()} className="retry-btn">Retry</button>
                            </div>
                        )}
                        {renderTodoList()}
                    </div>
                );
            default:
                return <div>Select a tab</div>;
        }
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h3>TaskFlow</h3>
                </div>
                <nav className="sidebar-nav">
                    <button
                        className={`sidebar-item ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                        {user && (
                            <img
                                src={user.profilePhoto || "https://ui-avatars.com/api/?name=" + user.fullName + "&background=random"}
                                alt="User"
                                style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                        )}
                        <span>{user ? user.fullName : 'Profile'}</span>
                    </button>
                    <button
                        className={`sidebar-item ${activeTab === 'inbox' ? 'active' : ''}`}
                        onClick={() => setActiveTab('inbox')}
                    >
                        📥 Inbox
                    </button>
                    <button
                        className={`sidebar-item ${activeTab === 'completed' ? 'active' : ''}`}
                        onClick={() => setActiveTab('completed')}
                    >
                        ✅ Completed
                    </button>
                    <button
                        className={`sidebar-item ${activeTab === 'archive' ? 'active' : ''}`}
                        onClick={() => setActiveTab('archive')}
                    >
                        📦 Archive
                    </button>
                </nav>
            </aside>
            <main className="main-content">
                <div className="content-card">
                    {renderContent()}
                </div>
            </main>

            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingTodoId ? 'Edit Task' : parentTodoId ? 'Add Sub-Task' : 'Create New Task'}</h3>
                        <form onSubmit={handleCreateOrEditTodo}>
                            <div className="form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    required
                                    value={newTodo.description}
                                    onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                                    placeholder="What needs to be done?"
                                />
                            </div>
                            <div className="form-group">
                                <label>Deadline</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={newTodo.deadline}
                                    onChange={(e) => setNewTodo({ ...newTodo, deadline: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Priority</label>
                                <select
                                    value={newTodo.priority}
                                    onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value })}
                                >
                                    <option value="1">High</option>
                                    <option value="2">Medium</option>
                                    <option value="3">Low</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Notes (Optional)</label>
                                <textarea
                                    value={newTodo.notes}
                                    onChange={(e) => setNewTodo({ ...newTodo, notes: e.target.value })}
                                    placeholder="Add any extra details..."
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">{editingTodoId ? 'Save Changes' : 'Create Task'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDetailsModal && detailsData && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '600px' }}>
                        <div className="details-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Task Details</h3>
                            <button onClick={closeDetailsModal} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                        </div>

                        <div className="current-todo-details" style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px', borderLeft: detailsData.todo.isCompleted ? '5px solid #27ae60' : '5px solid #3498db' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ margin: '0 0 10px 0', color: detailsData.todo.isCompleted ? '#27ae60' : '#2c3e50', fontSize: '1.2rem' }}>
                                    {detailsData.todo.description}
                                </h4>
                                {detailsData.todo.isDeleted && <span style={{ background: '#95a5a6', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>Archived</span>}
                            </div>
                            <p><strong>Status:</strong> <span style={{ color: detailsData.todo.isCompleted ? '#27ae60' : '#e67e22', fontWeight: 'bold' }}>{detailsData.todo.isCompleted ? 'Completed' : 'Pending'}</span></p>
                            <p><strong>Priority:</strong> {detailsData.todo.priority === 1 ? 'High' : detailsData.todo.priority === 2 ? 'Medium' : 'Low'}</p>
                            <p><strong>Deadline:</strong> {new Date(detailsData.todo.deadline).toLocaleString()}</p>
                            {detailsData.todo.notes && <p><strong>Notes:</strong> {detailsData.todo.notes}</p>}
                        </div>

                        {detailsData.parentContext && (
                            <div className="parent-context" style={{ marginBottom: '20px' }}>
                                <h4>Parent Task</h4>
                                <div
                                    className="todo-item card"
                                    style={{ cursor: 'pointer', opacity: 0.8 }}
                                    onClick={() => handleViewDetails(detailsData.parentContext.parent._id)}
                                >
                                    <p style={{ margin: 0, color: detailsData.parentContext.parent.isCompleted ? '#27ae60' : 'inherit' }}>
                                        {detailsData.parentContext.parent.isCompleted ? '✅' : '⏳'} {detailsData.parentContext.parent.description}
                                        {detailsData.parentContext.parent.isDeleted && <span style={{ fontSize: '0.8rem', color: '#95a5a6', marginLeft: '5px' }}>(Archived)</span>}
                                    </p>
                                </div>
                            </div>
                        )}

                        {detailsData.subTodos && detailsData.subTodos.length > 0 && (
                            <div className="sub-todos-list">
                                <h4>Sub-Tasks ({detailsData.subTodos.length})</h4>
                                <div className="sub-tasks-grid" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {detailsData.subTodos.map(sub => (
                                        <div
                                            key={sub._id}
                                            className="todo-item card"
                                            style={{ cursor: 'pointer', padding: '10px' }}
                                            onClick={() => handleViewDetails(sub._id)}
                                        >
                                            <p style={{ margin: 0, color: sub.isCompleted ? '#27ae60' : '#2c3e50' }}>
                                                {sub.isCompleted ? '✅' : '⏳'} {sub.description}
                                                {sub.isDeleted && <span style={{ fontSize: '0.8rem', color: '#95a5a6', marginLeft: '5px' }}>(Archived)</span>}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
