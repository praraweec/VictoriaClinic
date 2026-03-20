const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');


router.post('/register',userController.register);
router.post('/login',userController.login);
router.get('/allusers',userController.getalluser);
router.delete('/deleteuser',userController.deleteuser);

module.exports = router;
