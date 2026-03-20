const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staff.controller');

router.get('/getAllstaff',staffController.getAllstaff);

module.exports = router;
