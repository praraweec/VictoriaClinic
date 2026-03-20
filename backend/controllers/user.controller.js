const validateData = (userData) => {
    let errors = [];
    if (!userData.firstname) {
        errors.push('กรุณากรอกชื่อ');
    }
    if (!userData.lastname) {
        errors.push('กรุณากรอกนามสกุล');
    } if (!userData.age) {
        errors.push('กรุณากรอกอายุ');
    }
    if (!userData.gender) {
        errors.push('กรุณากรอกเพศ');
    }
    if (!userData.phone) {
        errors.push('กรุณากรอกเบอร์โทรศัพท์');
    }
    if (!userData.email) {
        errors.push('กรุณากรอกอีเมล');
    }
    if (!userData.password) {
        errors.push('กรุณากรอกรหัสผ่าน');
    }
    return errors;
}

//register
const register =  async (req, res) => {
    try {
        let user = req.body;
        const errors = validateData(user);
        if (errors.length > 0) {
            throw {
                message: 'ข้อมูลไม่ครบถ้วน',
                errors: errors
            }
        }
        const [result] = await req.conn.execute(
            'INSERT INTO users (firstname,lastname,age,gender,email,password,phone) VALUES (?,?,?,?,?,?,?)',
            [user.firstname, user.lastname, user.age, user.gender, user.email, user.password, user.phone]
        )

        res.json({
            message: "Register success",
            user_id: result.insertId
        })

    } catch (err) {

        console.error(err)

        res.status(500).json({
            message: "Register failed"
        })

    }
};

//login

const login = async (req, res) => {
    const { email, password } = req.body;

    // 1. ตรวจสอบว่ามีอีเมลนี้ในระบบไหม
    const [results] = await req.conn.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (results.length === 0) {
        return res.status(401).json({
            message: "ไม่มีผู้ใช้นี้ในระบบ"
        });
    }

    const user = results[0];

    // 2. ตรวจสอบรหัสผ่าน
    if (user.password === password) {
        // ล็อกอินสำเร็จ: ส่ง user_id และ firstname กลับไปด้วย
        res.json({
            message: "login สำเร็จ",
            user_id: user.user_id,
            firstname: user.firstname
        });
    } else {
        res.status(401).json({
            message: "รหัสผ่านไม่ถูกต้อง"
        });
    }
};

const getalluser = async (req, res) => {
    const results = await conn.query('SELECT * FROM users');
    res.json(results[0]);
}

// delete user by id
const deleteuser = async (req, res) => {
    try {
        let id = req.params.id;
        const results = await req.conn.query('DELETE FROM users WHERE user_id = ?', id);
        res.json({
            message: "Delete success"
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: "Delete failed"
        })
    }

}

module.exports ={
    register,
    login,
    getalluser,
    deleteuser
};



