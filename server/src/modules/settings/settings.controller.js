const settingsService = require('./settings.service');
const { ok } = require('../../utils/response');
const ApiError = require('../../utils/ApiError');
const { toPublicUploadUrl } = require('../../utils/uploadUrl');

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
    if (!req.file) {
      throw new ApiError(400, 'Please select an image file (PNG, JPG, JPEG, or WEBP)');
    }
    const url = toPublicUploadUrl(req.file.path);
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

