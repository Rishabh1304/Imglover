# Image Processing Backend

Backend API server for image processing operations built with Node.js, Express, and Sharp.

## Features

- ✨ Image Compression
- 📏 Image Resizing
- ✂️ Image Cropping
- 🔄 Format Conversion (JPG, PNG, WebP)
- 🏷️ Watermark Addition

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Start production server:
```bash
npm start
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/compress` - Compress image (body: quality)
- `POST /api/resize` - Resize image (body: width, height)
- `POST /api/crop` - Crop image (body: left, top, width, height)
- `POST /api/convert/jpg` - Convert to JPG
- `POST /api/convert/png` - Convert to PNG
- `POST /api/convert/webp` - Convert to WebP
- `POST /api/watermark` - Add watermark (files: image, watermark)

## Environment Variables

Create a `.env` file:
```
PORT=5000
FRONTEND_URL=http://localhost:5173
```
