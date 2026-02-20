import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, logout, isAuthenticated, updateUserProfile, loading } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [language, setLanguage] = useState('en');
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: user?.username || '',
        profilePhoto: user?.profilePhoto || ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username,
                profilePhoto: user.profilePhoto || ''
            });
        }
    }, [user]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePhoto: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = async () => {
        const result = await updateUserProfile(formData);
        if (result.success) {
            setIsEditing(false);
            alert('Profile updated successfully!');
        } else {
            alert('Failed to update profile: ' + result.message);
        }
    };

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, loading, navigate]);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
    }

    if (!isAuthenticated) {
        return null; // Return null while redirecting
    }

    // Mock Subscription Data
    const subscription = {
        plan: user?.accountType === 'premium' ? 'Premium Plan' : 'Free Plan',
        status: 'Active',
        expiry: user?.accountType === 'premium' ? '2025-12-31' : 'N/A',
        billingHistory: [
            { date: '2024-01-01', amount: '$0.00', status: 'Paid' },
        ]
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleDeleteAccount = () => {
        if (window.confirm('Are you sure you want to permanently delete your account? This action cannot be undone.')) {
            alert('Account deletion request sent.');
            // Implement actual deletion logic here
        }
    };

    return (
        <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
            <div className="card p-4" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div className="text-center mb-4">
                    <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 15px' }}>
                        {formData.profilePhoto ? (
                            <img
                                src={formData.profilePhoto}
                                alt="Profile"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    border: '2px solid var(--accent-color)'
                                }}
                            />
                        ) : (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '40px',
                                fontWeight: 'bold'
                            }}>
                                {user?.username?.charAt(0).toUpperCase()}
                            </div>
                        )}

                        {isEditing && (
                            <label style={{
                                position: 'absolute',
                                bottom: '0',
                                right: '0',
                                background: 'var(--accent-color)',
                                color: 'white',
                                borderRadius: '50%',
                                width: '30px',
                                height: '30px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: '2px solid white'
                            }}>
                                <span>+</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        )}
                    </div>

                    {isEditing ? (
                        <div style={{ marginBottom: '10px' }}>
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                style={{
                                    fontSize: '24px',
                                    fontWeight: 'bold',
                                    textAlign: 'center',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '4px 12px',
                                    width: '100%',
                                    maxWidth: '300px'
                                }}
                            />
                        </div>
                    ) : (
                        <h2>{user?.username}</h2>
                    )}

                    <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>

                    <div style={{ marginTop: '16px' }}>
                        {isEditing ? (
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                <button className="btn-primary" onClick={handleSaveProfile}>Save</button>
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setFormData({
                                            username: user.username,
                                            profilePhoto: user.profilePhoto || ''
                                        });
                                    }}
                                    style={{
                                        padding: '10px 20px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-color)',
                                        background: 'transparent',
                                        color: 'var(--text-primary)',
                                        cursor: 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                style={{
                                    background: 'transparent',
                                    border: '1px solid var(--accent-color)',
                                    color: 'var(--accent-color)',
                                    padding: '6px 16px',
                                    borderRadius: '20px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '12px'
                                }}
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        background: user?.accountType === 'premium' ? 'var(--accent-color)' : 'var(--bg-tertiary)',
                        color: user?.accountType === 'premium' ? 'white' : 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        marginTop: '16px'
                    }}>
                        {subscription.plan}
                    </span>
                </div>

                <div className="grid-sections" style={{ display: 'grid', gap: '24px' }}>

                    {/* Basic Info Section */}
                    <div className="section" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
                        <h3 className="mb-3">Basic Information</h3>
                        <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                            <div>
                                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>FULL NAME</label>
                                <p>{user?.username}</p>
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>EMAIL ADDRESS</label>
                                <p>{user?.email}</p>
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>JOINED ON</label>
                                <p>{new Date().toLocaleDateString()}</p> {/* Mock date for now */}
                            </div>
                        </div>
                    </div>

                    {/* Subscription Section */}
                    <div className="section" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
                        <h3 className="mb-3">Subscription & Plan</h3>
                        <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <div>
                                    <h4 style={{ margin: 0 }}>{subscription.plan}</h4>
                                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                                        Expires on: {subscription.expiry}
                                    </p>
                                </div>
                                <button className="btn-primary" onClick={() => navigate('/subscription')}>
                                    {user?.accountType === 'premium' ? 'Manage' : 'Upgrade'}
                                </button>
                            </div>
                            <h5 className="mb-2" style={{ fontSize: '14px' }}>Billing History</h5>
                            <div style={{ fontSize: '13px' }}>
                                {subscription.billingHistory.map((bill, index) => (
                                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                                        <span>{bill.date}</span>
                                        <span>{bill.amount}</span>
                                        <span style={{ color: 'var(--success-color)' }}>{bill.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="section" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
                        <h3 className="mb-3">Preferences</h3>
                        <div style={{ maxWidth: '300px' }}>
                            <label className="mb-1" style={{ display: 'block' }}>Language</label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                style={{ width: '100%' }}
                            >
                                <option value="en">English (US)</option>
                                <option value="es">Español</option>
                                <option value="fr">Français</option>
                            </select>
                        </div>
                    </div>

                    {/* Account Actions */}
                    <div className="section" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
                        <h3 className="mb-3">Support & Account</h3>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <button
                                onClick={handleLogout}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'transparent',
                                    color: 'var(--text-primary)',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Log Out
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--error-color)',
                                    background: 'transparent',
                                    color: 'var(--error-color)',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;
