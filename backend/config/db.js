const mysql = require('mysql2/promise');

let conn = null;

const initMySQL = async () => {
    if(!conn){
    conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '1234',
        database: 'clinic_booking',
        port: 3307
    });
    console.log('Connected to MySQL database');
    }
    return conn;
};

module.exports = initMySQL;