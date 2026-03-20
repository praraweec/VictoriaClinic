const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/services.controller');

router.get('/getAllservices',serviceController.allservices);

module.exports= router;
