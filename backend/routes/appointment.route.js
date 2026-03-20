const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');

// --- ดึงข้อมูล (GET) ---
router.get('/getAllappointment', appointmentController.getallappointment);
router.get('/occupied', appointmentController.getOccupiedSlots);
router.get('/timeslots', appointmentController.getAllTimeSlots);
router.get('/:id/getappointment_byID', appointmentController.getappointment_byID);

// --- แก้ไขข้อมูล (PUT) ---
router.put('/reappointment/:id', appointmentController.reappointment);
// เพิ่มสำหรับฟีเจอร์ยกเลิกนัด
router.put('/cancelappointment/:id', appointmentController.cancelappointment);

// ✨ เพิ่มส่วนนี้: สำหรับจองนัดหมายใหม่ (POST) ✨
router.post('/createappointment', appointmentController.createappointment);

module.exports = router;