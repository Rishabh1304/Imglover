import React, { createContext, useState, useContext, useEffect } from 'react';
import { resetLocalTracking } from '../utils/guestTracker';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Load user from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        try {
            if (storedToken && storedUser && storedUser !== 'undefined') {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
            } else if (storedUser === 'undefined') {
                localStorage.removeItem('user');
            }
        } catch (e) {
            console.error('Error parsing stored user:', e);
            localStorage.removeItem('user');
        }
        setLoading(false);
    }, []);

    const saveSession = (userData, userToken = null) => {
        if (!userData || userData === 'undefined') return;

        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));

        if (userToken) {
            setToken(userToken);
            localStorage.setItem('token', userToken);
        }
    };

    const signup = async (username, email, password, confirmPassword) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password, confirmPassword }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Signup failed');
            }

            // Save to state and localStorage
            saveSession(data.user, data.token);

            // Clear guest tracking data after successful signup
            resetLocalTracking();

            return { success: true, message: data.message };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const login = async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Save to state and localStorage
            saveSession(data.user, data.token);

            // Clear guest tracking data after successful login
            resetLocalTracking();

            return { success: true, message: data.message };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    const getProfile = async () => {
        if (!token) return null;

        try {
            const response = await fetch(`${API_URL}/api/auth/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch profile');
            }

            // Sync with local state if different
            if (data.user && JSON.stringify(data.user) !== JSON.stringify(user)) {
                saveSession(data.user);
            }

            return data.user;
        } catch (error) {
            console.error('Get profile error:', error);
            return null;
        }
    };

    const updateUserProfile = async (userData) => {
        if (!token) return { success: false, message: 'Not authenticated' };

        try {
            const response = await fetch(`${API_URL}/api/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update profile');
            }

            // Update local state
            saveSession(data.user);

            return { success: true, message: 'Profile updated successfully', user: data.user };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const incrementPremiumUsage = async () => {
        // All features are now free and unlimited
        return { success: true, count: 0 };
    };

    const activatePlan = async (planId) => {
        if (!token) return { success: false, message: 'Not authenticated' };

        try {
            const response = await fetch(`${API_URL}/api/auth/activate-plan`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ planId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to activate plan');
            }

            // Update local state
            saveSession(data.user);

            return { success: true, message: data.message };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const value = {
        user,
        token,
        loading,
        signup,
        login,
        logout,
        getProfile,
        updateUserProfile,
        incrementPremiumUsage,
        activatePlan,
        isAuthenticated: !!token,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
