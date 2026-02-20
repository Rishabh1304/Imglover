import sharp from 'sharp';

// Compress Image
export const compressImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const quality = parseInt(req.body.quality) || 80;

        const compressedImage = await sharp(req.file.buffer)
            .jpeg({ quality })
            .toBuffer();

        res.set({
            'Content-Type': 'image/jpeg',
            'Content-Disposition': `attachment; filename="compressed_${req.file.originalname}"`,
            'Content-Length': compressedImage.length
        });

        res.send(compressedImage);
    } catch (error) {
        console.error('Compression error:', error);
        res.status(500).json({ error: 'Failed to compress image', message: error.message });
    }
};

// Resize Image
export const resizeImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const width = parseInt(req.body.width);
        const height = parseInt(req.body.height);

        if (!width || !height) {
            return res.status(400).json({ error: 'Width and height are required' });
        }

        const resizedImage = await sharp(req.file.buffer)
            .resize(width, height, { fit: 'fill' })
            .toBuffer();

        const metadata = await sharp(resizedImage).metadata();

        res.set({
            'Content-Type': `image/${metadata.format}`,
            'Content-Disposition': `attachment; filename="resized_${req.file.originalname}"`,
        });

        res.send(resizedImage);
    } catch (error) {
        console.error('Resize error:', error);
        res.status(500).json({ error: 'Failed to resize image', message: error.message });
    }
};

// Crop Image
export const cropImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const { left, top, width, height } = req.body;

        if (!left || !top || !width || !height) {
            return res.status(400).json({ error: 'Crop coordinates (left, top, width, height) are required' });
        }

        const croppedImage = await sharp(req.file.buffer)
            .extract({
                left: parseInt(left),
                top: parseInt(top),
                width: parseInt(width),
                height: parseInt(height)
            })
            .toBuffer();

        const metadata = await sharp(croppedImage).metadata();

        res.set({
            'Content-Type': `image/${metadata.format}`,
            'Content-Disposition': `attachment; filename="cropped_${req.file.originalname}"`,
        });

        res.send(croppedImage);
    } catch (error) {
        console.error('Crop error:', error);
        res.status(500).json({ error: 'Failed to crop image', message: error.message });
    }
};

// Convert to JPG
export const convertToJpg = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const jpgImage = await sharp(req.file.buffer)
            .jpeg({ quality: 90 })
            .toBuffer();

        const filename = req.file.originalname.replace(/\.\w+$/, '.jpg');

        res.set({
            'Content-Type': 'image/jpeg',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });

        res.send(jpgImage);
    } catch (error) {
        console.error('JPG conversion error:', error);
        res.status(500).json({ error: 'Failed to convert to JPG', message: error.message });
    }
};

// Convert to PNG
export const convertToPng = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const pngImage = await sharp(req.file.buffer)
            .png()
            .toBuffer();

        const filename = req.file.originalname.replace(/\.\w+$/, '.png');

        res.set({
            'Content-Type': 'image/png',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });

        res.send(pngImage);
    } catch (error) {
        console.error('PNG conversion error:', error);
        res.status(500).json({ error: 'Failed to convert to PNG', message: error.message });
    }
};

// Convert to WebP
export const convertToWebp = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const webpImage = await sharp(req.file.buffer)
            .webp({ quality: 90 })
            .toBuffer();

        const filename = req.file.originalname.replace(/\.\w+$/, '.webp');

        res.set({
            'Content-Type': 'image/webp',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });

        res.send(webpImage);
    } catch (error) {
        console.error('WebP conversion error:', error);
        res.status(500).json({ error: 'Failed to convert to WebP', message: error.message });
    }
};

// Add Watermark
export const addWatermark = async (req, res) => {
    try {
        if (!req.files || !req.files.image || !req.files.watermark) {
            return res.status(400).json({ error: 'Both image and watermark files are required' });
        }

        const image = req.files.image[0];
        const watermark = req.files.watermark[0];

        const imageMetadata = await sharp(image.buffer).metadata();

        // Resize watermark to be 20% of image width
        const watermarkWidth = Math.floor(imageMetadata.width * 0.2);

        const resizedWatermark = await sharp(watermark.buffer)
            .resize(watermarkWidth)
            .toBuffer();

        const watermarkedImage = await sharp(image.buffer)
            .composite([{
                input: resizedWatermark,
                gravity: 'southeast'
            }])
            .toBuffer();

        res.set({
            'Content-Type': `image/${imageMetadata.format}`,
            'Content-Disposition': `attachment; filename="watermarked_${image.originalname}"`,
        });

        res.send(watermarkedImage);
    } catch (error) {
        console.error('Watermark error:', error);
        res.status(500).json({ error: 'Failed to add watermark', message: error.message });
    }
};
