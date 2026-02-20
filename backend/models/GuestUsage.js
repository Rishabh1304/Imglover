import mongoose from 'mongoose';

const guestUsageSchema = new mongoose.Schema({
    ipAddress: {
        type: String,
        required: true,
        index: true
    },
    fingerprint: {
        type: String,
        required: true,
        index: true
    },
    usageCount: {
        type: Number,
        default: 0,
        max: 5
    },
    firstActionAt: {
        type: Date,
        default: Date.now
    },
    lastActionAt: {
        type: Date,
        default: Date.now
    },
    blockedUntil: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Compound index for faster queries
guestUsageSchema.index({ ipAddress: 1, fingerprint: 1 }, { unique: true });

// TTL index to auto-delete records after 48 hours
guestUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 }); // 48 hours

// Method to check if 24-hour period has passed
guestUsageSchema.methods.shouldReset = function () {
    const now = new Date();
    const hoursSinceFirstAction = (now - this.firstActionAt) / (1000 * 60 * 60);
    return hoursSinceFirstAction >= 24;
};

// Method to reset usage
guestUsageSchema.methods.resetUsage = function () {
    this.usageCount = 0;
    this.firstActionAt = new Date();
    this.lastActionAt = new Date();
    this.blockedUntil = null;
};

// Method to check if guest is currently blocked
guestUsageSchema.methods.isBlocked = function () {
    if (this.blockedUntil && this.blockedUntil > new Date()) {
        return true;
    }
    return this.usageCount >= 5;
};

const GuestUsage = mongoose.model('GuestUsage', guestUsageSchema);

export default GuestUsage;
