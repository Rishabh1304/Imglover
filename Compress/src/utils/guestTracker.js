// Guest tracking utility for browser fingerprinting and local storage management

// Generate a unique browser fingerprint
export const generateFingerprint = async () => {
    try {
        const components = [];

        // Canvas fingerprinting
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (ctx) {
            canvas.width = 200;
            canvas.height = 50;
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillStyle = '#f60';
            ctx.fillRect(125, 1, 62, 20);
            ctx.fillStyle = '#069';
            ctx.fillText('Guest Tracker 🎨', 2, 15);
            ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
            ctx.fillText('Browser Fingerprint', 4, 17);
            components.push(canvas.toDataURL());
        }

        // User agent
        components.push(navigator.userAgent);

        // Screen resolution and color depth
        components.push(`${screen.width}x${screen.height}x${screen.colorDepth}`);

        // Timezone offset
        components.push(new Date().getTimezoneOffset().toString());

        // Language
        components.push(navigator.language);

        // Platform
        components.push(navigator.platform);

        // Hardware concurrency
        components.push((navigator.hardwareConcurrency || 'unknown').toString());

        // Create fingerprint string
        const fingerprintString = components.join('|');

        // Generate SHA-256 hash
        const hashBuffer = await crypto.subtle.digest(
            'SHA-256',
            new TextEncoder().encode(fingerprintString)
        );

        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        return hashHex;
    } catch (error) {
        console.error('Fingerprint generation error:', error);
        // Fallback fingerprint based on basic info
        return btoa(`${navigator.userAgent}-${screen.width}-${screen.height}-${Date.now()}`);
    }
};

// Cookie management
export const setGuestCookie = (value, hours = 24) => {
    try {
        const expires = new Date();
        expires.setHours(expires.getHours() + hours);
        document.cookie = `guest_id=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
        return true;
    } catch (error) {
        console.error('Set cookie error:', error);
        return false;
    }
};

export const getGuestCookie = () => {
    try {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'guest_id') {
                return value;
            }
        }
        return null;
    } catch (error) {
        console.error('Get cookie error:', error);
        return null;
    }
};

// LocalStorage management
export const setLocalStorage = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('LocalStorage set error:', error);
        return false;
    }
};

export const getLocalStorage = (key) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error('LocalStorage get error:', error);
        return null;
    }
};

export const removeLocalStorage = (key) => {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('LocalStorage remove error:', error);
        return false;
    }
};

// Guest usage tracking
const GUEST_USAGE_KEY = 'guest_usage_count';
const GUEST_RESET_TIME_KEY = 'guest_reset_time';

export const incrementLocalUsageCount = () => {
    try {
        const currentCount = getLocalUsageCount();
        const newCount = currentCount + 1;
        setLocalStorage(GUEST_USAGE_KEY, newCount);

        // Set reset time if this is the first action
        if (currentCount === 0) {
            const resetTime = new Date();
            resetTime.setHours(resetTime.getHours() + 24);
            setLocalStorage(GUEST_RESET_TIME_KEY, resetTime.toISOString());
        }

        return newCount;
    } catch (error) {
        console.error('Increment usage count error:', error);
        return 0;
    }
};

export const getLocalUsageCount = () => {
    try {
        const count = getLocalStorage(GUEST_USAGE_KEY);
        return typeof count === 'number' ? count : 0;
    } catch (error) {
        console.error('Get usage count error:', error);
        return 0;
    }
};

export const getLocalResetTime = () => {
    try {
        const resetTime = getLocalStorage(GUEST_RESET_TIME_KEY);
        return resetTime ? new Date(resetTime) : null;
    } catch (error) {
        console.error('Get reset time error:', error);
        return null;
    }
};

export const resetLocalTracking = () => {
    try {
        removeLocalStorage(GUEST_USAGE_KEY);
        removeLocalStorage(GUEST_RESET_TIME_KEY);
        removeLocalStorage('guest_fingerprint');
        // Also clear the cookie
        document.cookie = 'guest_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        return true;
    } catch (error) {
        console.error('Reset tracking error:', error);
        return false;
    }
};

export const isGuestLimitReached = () => {
    try {
        const count = getLocalUsageCount();
        return count >= 5;
    } catch (error) {
        console.error('Check limit error:', error);
        return false;
    }
};

export const getRemainingActions = () => {
    try {
        const count = getLocalUsageCount();
        return Math.max(0, 5 - count);
    } catch (error) {
        console.error('Get remaining actions error:', error);
        return 5;
    }
};
