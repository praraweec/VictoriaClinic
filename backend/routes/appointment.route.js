const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');


router.get('/getAllappointment', appointmentController.getallappointment);
router.get('/occupied', appointmentController.getOccupiedSlots);
router.get('/timeslots', appointmentController.getAllTimeSlots);
router.get('/:id/getappointment_byID', appointmentController.getappointment_byID);


router.put('/reappointment/:id', appointmentController.reappointment);

router.put('/cancelappointment/:id', appointmentController.cancelappointment);


router.post('/createappointment', appointmentController.createappointment);

module.exports = router;