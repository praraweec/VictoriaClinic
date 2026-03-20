const express = require('express');
const bodyParser = require('body-parser');
const initMySQL = require('./config/db');
const cors = require('cors');

const app = express();
const port = 8000;
let conn = null;

app.use(cors());
app.use(bodyParser.json());


app.use(async (req, res, next) => {
    if (!conn) {
        conn = await initMySQL();
    }
    req.conn = conn;
    next();
});

const userRoute = require('./routes/user.route');
const appointmentRoute = require('./routes/appointment.route');
const servicesRoute = require('./routes/services.route');
const staffRoute = require('./routes/staff.route');

app.use('/users', userRoute);
app.use('/appointment', appointmentRoute); 
app.use('/services', servicesRoute);
app.use('/staff', staffRoute);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});