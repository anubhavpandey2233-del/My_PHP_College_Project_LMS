
import { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Loading from '../../components/common/Loading';
import { FaCertificate, FaEye, FaGraduationCap } from 'react-icons/fa';

const Certificates = () => {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const res = await api.get('/certificates/list.php');

            if (res.data.status) {
                setCertificates(res.data.data || []);
            } else {
                setError(res.data.message || 'Unable to load certificates.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load certificates. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const viewCertificate = (certificate) => {
        const certificateUrl = certificate.certificate_url;

        if (!certificateUrl) {
            alert('Certificate PDF URL not found.');
            return;
        }

        window.open(certificateUrl, '_blank');
    };
    if (loading) {
        return (
            <DashboardLayout>
                <Loading />
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="container-fluid">
                <div className="d-flex align-items-center gap-3 mb-4">
                    <div
                        className="bg-success bg-opacity-10 text-success rounded-3 d-flex align-items-center justify-content-center"
                        style={{ width: '55px', height: '55px' }}
                    >
                        <FaCertificate size={27} />
                    </div>

                    <div>
                        <h2 className="mb-1">My Certificates</h2>
                        <p className="text-muted mb-0">
                            View and download your course completion certificates.
                        </p>
                    </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body d-flex align-items-center justify-content-between">
                        <div>
                            <h6 className="text-muted mb-1">Total Certificates</h6>
                            <h3 className="mb-0">{certificates.length}</h3>
                        </div>

                        <FaGraduationCap size={38} className="text-success" />
                    </div>
                </div>

                {error ? (
                    <div className="alert alert-danger">{error}</div>
                ) : certificates.length > 0 ? (
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0">Your Achievements</h5>
                        </div>

                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="ps-4">#</th>
                                            <th>Course Name</th>
                                            <th>Certificate ID</th>
                                            <th>Issue Date</th>
                                            <th>Status</th>
                                            <th className="text-center">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {certificates.map((certificate, index) => (
                                            <tr key={certificate.id}>
                                                <td className="ps-4">{index + 1}</td>

                                                <td>
                                                    <div className="fw-semibold">
                                                        {certificate.course_title}
                                                    </div>
                                                    <small className="text-muted">
                                                        Course Completion Certificate
                                                    </small>
                                                </td>

                                                <td>
                                                    <small>{certificate.certificate_code}</small>
                                                </td>

                                                <td>
                                                    {certificate.issued_at
                                                        ? new Date(certificate.issued_at).toLocaleDateString('en-IN')
                                                        : 'N/A'}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`badge ${certificate.status === 'issued'
                                                                ? 'bg-success'
                                                                : 'bg-secondary'
                                                            }`}
                                                    >
                                                        {certificate.status}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                   <button
  type="button"
  className="btn btn-primary"
  onClick={() => viewCertificate(certificate)}
>
  🏆 View Certificate
</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center py-5">
                            <FaCertificate
                                size={55}
                                className="text-muted mb-3"
                            />

                            <h5>No Certificates Yet</h5>

                            <p className="text-muted mb-0">
                                Complete your courses to earn certificates.
                                Your generated certificates will appear here.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default Certificates;
