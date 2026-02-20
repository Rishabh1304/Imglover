import GuestUsage from '../models/GuestUsage.js';
import jwt from 'jsonwebtoken';

// Helper function to extract IP address from request
const getIpAddress = (req) => {
    // Check for proxy headers first
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }

    const realIp = req.headers['x-real-ip'];
    if (realIp) {
        return realIp;
    }

    // Fallback to socket IP
    return req.socket.remoteAddress || req.connection.remoteAddress;
};

// Middleware to track guest usage and enforce limits
export const trackGuestUsage = async (req, res, next) => {
    try {
        // Check if user is authenticated - if yes, skip guest tracking
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                if (decoded) {
                    // User is authenticated, skip guest tracking
                    req.isAuthenticated = true;
                    return next();
                }
            } catch (err) {
                // Invalid token, treat as guest
                req.isAuthenticated = false;
            }
        }

        // Get IP address and fingerprint
        const ipAddress = getIpAddress(req);
        const fingerprint = req.headers['x-fingerprint'];

        if (!fingerprint) {
            return res.status(400).json({
                error: 'Missing fingerprint',
                message: 'Browser fingerprint is required for guest access'
            });
        }

        // Find or create guest usage record
        let guestUsage = await GuestUsage.findOne({ ipAddress, fingerprint });

        if (!guestUsage) {
            // Create new guest usage record
            guestUsage = new GuestUsage({
                ipAddress,
                fingerprint,
                usageCount: 0,
                firstActionAt: new Date(),
                lastActionAt: new Date()
            });
        } else {
            // Check if 24-hour period has passed and reset if needed
            if (guestUsage.shouldReset()) {
                guestUsage.resetUsage();
            }
        }

        // Check if guest is blocked
        if (guestUsage.isBlocked()) {
            const resetTime = new Date(guestUsage.firstActionAt.getTime() + 24 * 60 * 60 * 1000);
            return res.status(429).json({
                error: 'Daily limit reached',
                message: 'Your daily free limit is complete. Please sign up or log in to continue.',
                usageCount: guestUsage.usageCount,
                maxUsage: 5,
                resetTime: resetTime.toISOString(),
                remainingActions: 0
            });
        }

        // Increment usage count
        guestUsage.usageCount += 1;
        guestUsage.lastActionAt = new Date();

        // Save the updated usage
        await guestUsage.save();

        // Attach guest info to request for downstream use
        req.guestInfo = {
            ipAddress,
            fingerprint,
            usageCount: guestUsage.usageCount,
            remainingActions: 5 - guestUsage.usageCount,
            resetTime: new Date(guestUsage.firstActionAt.getTime() + 24 * 60 * 60 * 1000)
        };

        next();
    } catch (error) {
        console.error('Guest tracking error:', error);
        return res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to track guest usage'
        });
    }
};

// Middleware to block premium features for guests
export const blockPremiumForGuests = async (req, res, next) => {
    try {
        // Check if user is authenticated
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(403).json({
                error: 'Authentication required',
                message: 'This premium feature requires an account. Please sign up or log in to continue.',
                isPremiumFeature: true
            });
        }

        const token = authHeader.substring(7);

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.userId = decoded.userId;
            req.isAuthenticated = true;
            next();
        } catch (err) {
            return res.status(403).json({
                error: 'Invalid authentication',
                message: 'This premium feature requires an account. Please sign up or log in to continue.',
                isPremiumFeature: true
            });
        }
    } catch (error) {
        console.error('Premium blocking error:', error);
        return res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to verify authentication'
        });
    }
};
