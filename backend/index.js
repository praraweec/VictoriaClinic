const express = require('express');
const bodyParser = require('body-parser');
const initMySQL = require('./config/db');
const cors = require('cors');

const app = express();
const port = 8000;
let conn = null;

app.use(cors());
app.use(bodyParser.json());

// 1. ย้าย Middleware มาไว้ที่เดียวตรงนี้ (เพื่อให้ทุก Route เห็น conn เหมือนกัน)
app.use(async (req, res, next) => {
    if (!conn) {
        conn = await initMySQL();
    }
    req.conn = conn;
    next();
});

// 2. เรียกใช้ Routes ตามปกติ
const userRoute = require('./routes/user.route');
const appointmentRoute = require('./routes/appointment.route');
const servicesRoute = require('./routes/services.route');
const staffRoute = require('./routes/staff.route');

app.use('/users', userRoute);
app.use('/appointment', appointmentRoute); // สังเกตว่า Path คือ /appointment
app.use('/services', servicesRoute);
app.use('/staff', staffRoute);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});