import React, { createContext, useState, useContext, useEffect } from 'react';
import {
    generateFingerprint,
    incrementLocalUsageCount,
    getLocalUsageCount,
    resetLocalTracking,
    isGuestLimitReached as checkLocalLimit,
    getRemainingActions as getLocalRemainingActions,
    setLocalStorage,
    getLocalStorage
} from '../utils/guestTracker';
import { useAuth } from './AuthContext';

const GuestRestrictionContext = createContext(null);

export const useGuestRestriction = () => {
    const context = useContext(GuestRestrictionContext);
    if (!context) {
        throw new Error('useGuestRestriction must be used within a GuestRestrictionProvider');
    }
    return context;
};

// Premium features that require authentication
const PREMIUM_FEATURES = [
    'convert-png',
    'convert-jpg',
    'convert-webp',
    'watermark',
    'blur-face',
    'remove-background'
];

export const GuestRestrictionProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [fingerprint, setFingerprint] = useState('');
    const [guestUsageCount, setGuestUsageCount] = useState(0);
    const [remainingActions, setRemainingActions] = useState(Infinity);
    const [isGuestLimitReached, setIsGuestLimitReached] = useState(false);
    const [resetTime, setResetTime] = useState(null);
    const [loading, setLoading] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Generate fingerprint on mount
    useEffect(() => {
        const initFingerprint = async () => {
            try {
                // Check if fingerprint already exists in localStorage
                let storedFingerprint = getLocalStorage('guest_fingerprint');

                if (!storedFingerprint) {
                    // Generate new fingerprint
                    storedFingerprint = await generateFingerprint();
                    setLocalStorage('guest_fingerprint', storedFingerprint);
                }

                setFingerprint(storedFingerprint);
            } catch (error) {
                console.error('Fingerprint initialization error:', error);
            } finally {
                setLoading(false);
            }
        };

        initFingerprint();
    }, []);

    // Fetch guest status from backend
    const fetchGuestStatus = async () => {
        if (isAuthenticated || !fingerprint) return;

        try {
            const response = await fetch(`${API_URL}/api/guest/check-limit`, {
                headers: {
                    'X-Fingerprint': fingerprint
                }
            });

            if (response.ok) {
                const data = await response.json();
                setGuestUsageCount(data.usageCount);
                setRemainingActions(data.remainingActions);
                setIsGuestLimitReached(data.isBlocked);
                if (data.resetTime) {
                    setResetTime(new Date(data.resetTime));
                }
            }
        } catch (error) {
            console.error('Fetch guest status error:', error);
            // Fallback to local tracking
            const localCount = getLocalUsageCount();
            setGuestUsageCount(localCount);
            setRemainingActions(Math.max(0, 5 - localCount));
            setIsGuestLimitReached(checkLocalLimit());
        }
    };

    // Disable restriction tracking
    useEffect(() => {
        // Restriction mapping disabled as per user request
    }, []);

    // Check if a feature is premium
    const isPremiumFeature = (featureName) => {
        const normalized = featureName.toLowerCase().replace(/\s+/g, '-');
        return PREMIUM_FEATURES.some(premium => normalized.includes(premium));
    };

    // Every feature is now allowed for everyone
    const checkGuestAccess = (featureName) => {
        return { allowed: true, reason: '' };
    };

    // No need to increment usage anymore
    const incrementGuestUsage = () => {
        return Infinity;
    };

    // Track action in backend
    const trackGuestActionInBackend = async () => {
        if (!fingerprint) return;

        try {
            const response = await fetch(`${API_URL}/api/guest/track-action`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Fingerprint': fingerprint
                }
            });

            if (response.ok) {
                const data = await response.json();
                setGuestUsageCount(data.usageCount);
                setRemainingActions(data.remainingActions);
                setIsGuestLimitReached(data.isBlocked);
                if (data.resetTime) {
                    setResetTime(new Date(data.resetTime));
                }
            }
        } catch (error) {
            console.error('Track action error:', error);
        }
    };

    // Reset guest restrictions (called after login/signup)
    const resetGuestRestrictions = () => {
        resetLocalTracking();
        setGuestUsageCount(0);
        setRemainingActions(5);
        setIsGuestLimitReached(false);
        setResetTime(null);
    };

    const value = {
        fingerprint,
        guestUsageCount,
        remainingActions,
        isGuestLimitReached,
        resetTime,
        loading,
        checkGuestAccess,
        incrementGuestUsage,
        isPremiumFeature,
        resetGuestRestrictions,
        fetchGuestStatus
    };

    return (
        <GuestRestrictionContext.Provider value={value}>
            {children}
        </GuestRestrictionContext.Provider>
    );
};
