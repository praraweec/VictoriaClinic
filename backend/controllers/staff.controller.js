const getAllstaff=  async (req, res) => {
    const results = await req.conn.query('SELECT * FROM staff');
    res.json(results[0]);
}
module.exports={
    getAllstaff
}