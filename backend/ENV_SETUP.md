# Environment Variables Configuration

Please add the following variables to your `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
FRONTEND_URL=http://localhost:5173

# MongoDB Configuration
# Replace with your MongoDB connection string
# For local MongoDB: mongodb://localhost:27017/image-tools-db
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/image-tools-db
MONGODB_URI=mongodb://localhost:27017/image-tools-db

# JWT Configuration
# Generate a secure random string for JWT_SECRET (you can use: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
```

## Quick Setup Instructions

1. **For Local MongoDB:**
   - Install MongoDB on your machine
   - Use: `MONGODB_URI=mongodb://localhost:27017/image-tools-db`

2. **For MongoDB Atlas (Cloud):**
   - Create a free account at https://www.mongodb.com/cloud/atlas
   - Create a cluster
   - Get your connection string
   - Replace username, password, and cluster URL in the MONGODB_URI

3. **Generate JWT Secret:**
   Run this command in your terminal:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Copy the output and use it as your JWT_SECRET

## Current Configuration

Your `.env` file should also have any existing variables. Make sure to add the new ones above!
