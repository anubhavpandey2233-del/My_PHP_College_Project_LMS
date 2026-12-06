
import { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import './Announcement.scss';

const initialForm = {
    title: '',
    message: '',
    audience: 'all',
    status: 'draft'
};

const AdminAnnouncements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const res = await api.get('/announcements/list.php');
            setAnnouncements(res.data?.data?.announcements || []);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to load announcements');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.title.trim() || !form.message.trim()) {
            alert('Please enter title and message');
            return;
        }

        try {
            setSaving(true);

            if (editingId) {
                await api.post('/announcements/update.php', {
                    id: editingId,
                    ...form
                });
                alert('Announcement updated successfully');
            } else {
                await api.post('/announcements/create.php', form);
                alert('Announcement created successfully');
            }

            setForm(initialForm);
            setEditingId(null);
            fetchAnnouncements();
        } catch (error) {
            alert(error.response?.data?.message || 'Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (announcement) => {
        setEditingId(announcement.id);
        setForm({
            title: announcement.title,
            message: announcement.message,
            audience: announcement.audience,
            status: announcement.status
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this announcement?')) {
            return;
        }

        try {
            await api.post('/announcements/delete.php', { id });
            alert('Announcement deleted successfully');
            fetchAnnouncements();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to delete announcement');
        }
    };

    const handleCancel = () => {
        setForm(initialForm);
        setEditingId(null);
    };

    return (
        <DashboardLayout>
            <div className="announcement-page">
                <div className="announcement-heading">
                    <div>
                        <h2>Announcements</h2>
                        <p>Create and manage announcements for teachers and students.</p>
                    </div>
                    <span className="announcement-count">
                        {announcements.length} Announcements
                    </span>
                </div>

                <div className="announcement-form-card">
                    <h3>{editingId ? 'Edit Announcement' : 'Create Announcement'}</h3>

                    <form onSubmit={handleSubmit}>
                        <div className="announcement-field">
                            <label>Announcement Title</label>
                            <input
                                type="text"
                                name="title"
                                placeholder="Enter announcement title"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="announcement-field">
                            <label>Message</label>
                            <textarea
                                name="message"
                                placeholder="Write your announcement..."
                                rows="5"
                                value={form.message}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="announcement-form-row">
                            <div className="announcement-field">
                                <label>Audience</label>
                                <select
                                    name="audience"
                                    value={form.audience}
                                    onChange={handleChange}
                                >
                                    <option value="all">Everyone</option>
                                    <option value="teachers">Teachers Only</option>
                                    <option value="students">Students Only</option>
                                </select>
                            </div>

                            <div className="announcement-field">
                                <label>Status</label>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                        </div>

                        <div className="announcement-form-actions">
                            <button type="submit" disabled={saving}>
                                {saving
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Update Announcement'
                                        : 'Create Announcement'}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="announcement-cancel-btn"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="announcement-list-section">
                    <h3>All Announcements</h3>

                    {loading ? (
                        <p className="announcement-empty">Loading announcements...</p>
                    ) : announcements.length === 0 ? (
                        <p className="announcement-empty">No announcements found.</p>
                    ) : (
                        <div className="announcement-list">
                            {announcements.map((item) => (
                                <div className="announcement-card" key={item.id}>
                                    <div className="announcement-card-top">
                                        <div>
                                            <h4>{item.title}</h4>
                                            <p className="announcement-date">
                                                {item.created_at
                                                    ? new Date(item.created_at).toLocaleString()
                                                    : ''}
                                            </p>
                                        </div>

                                        <span className={`announcement-status ${item.status}`}>
                                            {item.status}
                                        </span>
                                    </div>

                                    <p className="announcement-message">{item.message}</p>

                                    <div className="announcement-card-bottom">
                                        <span className="announcement-audience">
                                            Audience: {item.audience}
                                        </span>

                                        <div className="announcement-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(item)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="announcement-delete-btn"
                                                onClick={() => handleDelete(item.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminAnnouncements;
