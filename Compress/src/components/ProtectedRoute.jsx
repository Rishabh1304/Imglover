import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FeatureLockBanner from './FeatureLockBanner';

const ProtectedRoute = ({ children, featureType, featureName }) => {
    // All features are now fully unlocked for every user
    return <>{children}</>;
};

export default ProtectedRoute;
