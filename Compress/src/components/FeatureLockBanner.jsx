import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/FeatureLockBanner.css';

const FeatureLockBanner = ({ featureName }) => {
    const navigate = useNavigate();

    return (
        <div className="feature-lock-banner">
            <div className="lock-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
                    <path d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11" stroke="currentColor" strokeWidth="2" />
                    <circle cx="12" cy="16" r="1.5" fill="currentColor" />
                </svg>
            </div>

            <div className="lock-content">
                <h3>🔒 Premium Feature</h3>
                <p>This feature requires an account. Sign up for free to unlock!</p>
                {featureName && (
                    <p className="feature-name">Feature: <strong>{featureName}</strong></p>
                )}
            </div>

            <div className="lock-actions">
                <button
                    className="btn-lock-primary"
                    onClick={() => navigate('/signup')}
                >
                    Sign Up Free
                </button>
                <button
                    className="btn-lock-secondary"
                    onClick={() => navigate('/login')}
                >
                    Log In
                </button>
            </div>

            <div className="lock-benefits">
                <h4>Unlock all premium features:</h4>
                <ul>
                    <li>✓ Convert images (PNG, JPG, WEBP)</li>
                    <li>✓ Add watermarks to images</li>
                    <li>✓ Blur faces automatically</li>
                    <li>✓ Remove backgrounds</li>
                    <li>✓ Unlimited daily actions</li>
                </ul>
            </div>
        </div>
    );
};

export default FeatureLockBanner;
