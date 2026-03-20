// path get all services
const allservices = async (req, res) => {
    const results = await req.conn.query('SELECT * FROM services');
    res.json(results[0]);
}

module.exports ={
    allservices
}