const { v4: uuidv4 } = require('uuid');
const prisma = require('../../config/db');
const settingsService = require('./settings.service');
const { ok } = require('../../utils/response');
const ApiError = require('../../utils/ApiError');

async function getPublicWebsiteConfigHandler(req, res, next) {
  try {
    const data = await settingsService.getPublicWebsiteConfig();
    return ok(res, data, 'Public website configuration retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function uploadWebsiteImageHandler(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      throw new ApiError(400, 'Please select an image file (PNG, JPG, JPEG, or WEBP)');
    }
    const id = uuidv4();
    await prisma.uploaded_files.create({
      data: {
        id,
        filename: req.file.originalname || 'image',
        mime_type: req.file.mimetype || 'image/png',
        size_bytes: req.file.size || req.file.buffer.length,
        data: req.file.buffer
      }
    });
    const url = `/api/v1/files/${id}`;
    return ok(res, { url, filename: req.file.originalname }, 'Image uploaded successfully');
  } catch (err) {
    next(err);
  }
}

async function getAllSettingsHandler(req, res, next) {
  try {
    const data = await settingsService.getAllSettings();
    return ok(res, data, 'System settings retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function updateSettingsHandler(req, res, next) {
  try {
    const data = await settingsService.updateSettings(req.body, req.user, req);
    return ok(res, data, 'System settings updated successfully');
  } catch (err) {
    next(err);
  }
}

async function sendTestEmailHandler(req, res, next) {
  try {
    const { to, subject, body } = req.body;
    const result = await settingsService.sendTestEmail({ to, subject, body });
    return ok(res, result, 'Test email processed successfully');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicWebsiteConfigHandler,
  getAllSettingsHandler,
  updateSettingsHandler,
  uploadWebsiteImageHandler,
  sendTestEmailHandler
};

