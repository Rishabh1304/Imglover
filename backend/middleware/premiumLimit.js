import User from '../models/User.js';

export const checkPremiumLimit = async (req, res, next) => {
    try {
        // Must be authenticated (handled by previous middleware or check here)
        // We assume req.user is set or we re-verify. 
        // NOTE: blockPremiumForGuests sets req.userId. authMiddleware sets req.user.
        // let's rely on req.userId or req.user.id

        const userId = req.user?.id || req.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // If user is Premium, allow
        // Note: Logic assumes 'accountType' field exists or we check plan. 
        // Existing User model doesn't show 'accountType', so we check logic elsewhere.
        // Profile.jsx logic: user?.accountType === 'premium'.
        // Wait, does User model have `accountType`?
        // Let's check User model again.

        // Checking User model content in Step 72/86: 
        // It DOES NOT have accountType in the schema! 
        // The Profile.jsx has "mock" usage: "user?.accountType === 'premium' ? ... : ..."
        // I need to ADD accountType to the User model too if I want real checking.
        // For now, I will assume everyone is FREE unless specified.
        // I will add accountType field to User model as well.

        if (user.accountType === 'premium') {
            return next();
        }

        // For now, any logged-in user can use it (limit removed as requested)
        return next();

        // Increment usage
        // We increment HERE for simplicity before the action.
        user.premiumUsageCount += 1;
        await user.save();

        next();
    } catch (error) {
        console.error('Premium limit check error:', error);
        res.status(500).json({ error: 'Server error checking limits' });
    }
};
