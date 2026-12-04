const express = require('express');
const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');

const router = express.Router();

// Public file serving from MySQL uploaded_files table
router.get('/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id || id.length > 64) {
      throw new ApiError(400, 'Invalid file identifier');
    }

    const file = await prisma.uploaded_files.findUnique({
      where: { id }
    });

    if (!file) {
      throw new ApiError(404, 'File not found');
    }

    const safeName = (file.filename || 'file').replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(Buffer.from(file.data));
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
