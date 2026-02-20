import GuestUsage from '../models/GuestUsage.js';

// Helper function to extract IP address from request
const getIpAddress = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }

    const realIp = req.headers['x-real-ip'];
    if (realIp) {
        return realIp;
    }

    return req.socket.remoteAddress || req.connection.remoteAddress;
};

// Check guest usage limit
export const checkGuestLimit = async (req, res) => {
    try {
        const ipAddress = getIpAddress(req);
        const fingerprint = req.headers['x-fingerprint'];

        if (!fingerprint) {
            return res.status(400).json({
                error: 'Missing fingerprint',
                message: 'Browser fingerprint is required'
            });
        }

        // Find guest usage record
        let guestUsage = await GuestUsage.findOne({ ipAddress, fingerprint });

        if (!guestUsage) {
            // No usage record found - guest has 5 actions available
            return res.json({
                usageCount: 0,
                remainingActions: 5,
                maxUsage: 5,
                isBlocked: false,
                resetTime: null
            });
        }

        // Check if 24-hour period has passed
        if (guestUsage.shouldReset()) {
            guestUsage.resetUsage();
            await guestUsage.save();
        }

        const resetTime = new Date(guestUsage.firstActionAt.getTime() + 24 * 60 * 60 * 1000);
        const isBlocked = guestUsage.isBlocked();

        res.json({
            usageCount: guestUsage.usageCount,
            remainingActions: Math.max(0, 5 - guestUsage.usageCount),
            maxUsage: 5,
            isBlocked,
            resetTime: resetTime.toISOString(),
            lastActionAt: guestUsage.lastActionAt
        });
    } catch (error) {
        console.error('Check guest limit error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to check guest usage limit'
        });
    }
};

// Reset guest usage (admin endpoint - optional)
export const resetGuestUsage = async (req, res) => {
    try {
        const { ipAddress, fingerprint } = req.body;

        if (!ipAddress || !fingerprint) {
            return res.status(400).json({
                error: 'Missing parameters',
                message: 'IP address and fingerprint are required'
            });
        }

        const guestUsage = await GuestUsage.findOne({ ipAddress, fingerprint });

        if (!guestUsage) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Guest usage record not found'
            });
        }

        guestUsage.resetUsage();
        await guestUsage.save();

        res.json({
            success: true,
            message: 'Guest usage has been reset',
            usageCount: guestUsage.usageCount,
            remainingActions: 5
        });
    } catch (error) {
        console.error('Reset guest usage error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to reset guest usage'
        });
    }
};

// Track a guest action (explicit increment)
export const trackGuestAction = async (req, res) => {
    try {
        const ipAddress = getIpAddress(req);
        const fingerprint = req.headers['x-fingerprint'];

        if (!fingerprint) {
            return res.status(400).json({
                error: 'Missing fingerprint',
                message: 'Browser fingerprint is required'
            });
        }

        // Find or create guest usage record
        let guestUsage = await GuestUsage.findOne({ ipAddress, fingerprint });

        if (!guestUsage) {
            guestUsage = new GuestUsage({
                ipAddress,
                fingerprint,
                usageCount: 0,
                firstActionAt: new Date()
            });
        }

        // Check for daily reset
        if (guestUsage.shouldReset()) {
            guestUsage.resetUsage();
        }

        // Check if blocked
        if (guestUsage.isBlocked()) {
            const resetTime = new Date(guestUsage.firstActionAt.getTime() + 24 * 60 * 60 * 1000);
            return res.status(403).json({
                error: 'Limit reached',
                message: 'You have reached your daily limit of 5 free actions.',
                usageCount: guestUsage.usageCount,
                remainingActions: 0,
                maxUsage: 5,
                isBlocked: true,
                resetTime: resetTime.toISOString()
            });
        }

        // Increment usage
        guestUsage.usageCount += 1;
        guestUsage.lastActionAt = new Date();
        await guestUsage.save();

        const resetTime = new Date(guestUsage.firstActionAt.getTime() + 24 * 60 * 60 * 1000);

        res.json({
            success: true,
            usageCount: guestUsage.usageCount,
            remainingActions: Math.max(0, 5 - guestUsage.usageCount),
            maxUsage: 5,
            isBlocked: guestUsage.usageCount >= 5,
            resetTime: resetTime.toISOString()
        });

    } catch (error) {
        console.error('Track guest action error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to track guest action'
        });
    }
};
