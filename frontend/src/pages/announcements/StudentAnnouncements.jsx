
import { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import './Announcement.scss';

const StudentAnnouncements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                setLoading(true);
                const res = await api.get('/announcements/list.php');
                setAnnouncements(res.data?.data?.announcements || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load announcements');
            } finally {
                setLoading(false);
            }
        };

        fetchAnnouncements();
    }, []);

    return (
        <DashboardLayout>
            <div className="announcement-page">
                <div className="announcement-heading">
                    <div>
                        <h2>Announcements</h2>
                        <p>Check the latest updates and important notices.</p>
                    </div>
                    <span className="announcement-count">
                        {announcements.length} Announcements
                    </span>
                </div>

                {loading ? (
                    <p className="announcement-empty">Loading announcements...</p>
                ) : error ? (
                    <p className="announcement-error">{error}</p>
                ) : announcements.length === 0 ? (
                    <div className="announcement-empty-card">
                        <h3>No Announcements Yet</h3>
                        <p>There are no published announcements for you right now.</p>
                    </div>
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
                                    <span className="announcement-status published">
                                        Published
                                    </span>
                                </div>

                                <p className="announcement-message">{item.message}</p>

                                <div className="announcement-card-bottom">
                                    <span className="announcement-audience">
                                        Audience: {item.audience === 'all' ? 'Everyone' : 'Students'}
                                    </span>
                                    <span className="announcement-author">
                                        By: {item.author_name || 'Admin'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default StudentAnnouncements;
