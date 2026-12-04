const express = require('express');
const router = express.Router();

const { authenticate, requireRole } = require('../../middleware/auth');
const { createMemoryUploader } = require('../../middleware/upload');
const settingsController = require('./settings.controller');

const websiteUploader = createMemoryUploader('website');

// Public Website Configuration (Hero slides, About Us, Contact, Section Visibility)
router.get('/public', settingsController.getPublicWebsiteConfigHandler);

// System & Website management settings are restricted to Admin
router.use(authenticate, requireRole('admin'));

router.get('/', settingsController.getAllSettingsHandler);
router.put('/', settingsController.updateSettingsHandler);
router.post('/upload-image', websiteUploader.single('image'), settingsController.uploadWebsiteImageHandler);
router.post('/test-email', settingsController.sendTestEmailHandler);

module.exports = router;

