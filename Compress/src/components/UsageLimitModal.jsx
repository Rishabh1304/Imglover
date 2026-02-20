import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGuestRestriction } from '../context/GuestRestrictionContext';
import '../styles/UsageLimitModal.css';

const UsageLimitModal = ({ show, onClose }) => {
    const navigate = useNavigate();
    const { resetTime, guestUsageCount } = useGuestRestriction();
    const [timeRemaining, setTimeRemaining] = useState('');

    useEffect(() => {
        if (!resetTime) return;

        const updateTimer = () => {
            const now = new Date();
            const diff = resetTime - now;

            if (diff <= 0) {
                setTimeRemaining('Resetting...');
                // Reload page to reset
                setTimeout(() => window.location.reload(), 1000);
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [resetTime]);

    if (!show) return null;

    const handleSignUp = () => {
        navigate('/signup');
    };

    const handleLogin = () => {
        navigate('/login');
    };

    return (
        <div className="usage-limit-modal-overlay">
            <div className="usage-limit-modal">
                <div className="modal-icon">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="var(--primary-color)" strokeWidth="2" />
                        <path d="M12 6V12L16 14" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </div>

                <h2>Daily Limit Reached</h2>
                <p className="modal-message">
                    Your daily free limit is complete. Please sign up or log in to continue.
                </p>

                <div className="usage-stats">
                    <div className="stat-item">
                        <span className="stat-label">Actions Used</span>
                        <span className="stat-value">{guestUsageCount}/5</span>
                    </div>
                    {timeRemaining && (
                        <div className="stat-item">
                            <span className="stat-label">Resets In</span>
                            <span className="stat-value reset-timer">{timeRemaining}</span>
                        </div>
                    )}
                </div>

                <div className="modal-actions">
                    <button className="btn-primary" onClick={handleSignUp}>
                        Sign Up for Free
                    </button>
                    <button className="btn-secondary" onClick={handleLogin}>
                        Log In
                    </button>
                </div>

                <p className="modal-footer">
                    Create a free account to unlock unlimited access to all features!
                </p>
            </div>
        </div>
    );
};

export default UsageLimitModal;
