import express from 'express';
import multer from 'multer';
import {
    compressImage,
    resizeImage,
    cropImage,
    convertToJpg,
    convertToPng,
    convertToWebp,
    addWatermark
} from '../controllers/imageController.js';

const router = express.Router();

// Configure multer for file uploads (in-memory storage)
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Image processing routes - All unlocked for everyone
router.post('/compress', upload.single('image'), compressImage);
router.post('/resize', upload.single('image'), resizeImage);
router.post('/crop', upload.single('image'), cropImage);

router.post('/convert/jpg', upload.single('image'), convertToJpg);
router.post('/convert/png', upload.single('image'), convertToPng);
router.post('/convert/webp', upload.single('image'), convertToWebp);

router.post('/remove-background', upload.single('image'), (req, res) => res.status(501).json({ error: 'Not implemented' }));
router.post('/blur-face', upload.single('image'), (req, res) => res.status(501).json({ error: 'Not implemented' }));
router.post('/watermark', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'watermark', maxCount: 1 }]), addWatermark);

export default router;
