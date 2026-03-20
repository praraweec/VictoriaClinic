const validateData = (userData) => {
    let errors = [];

    if (!userData.firstname) errors.push('กรุณากรอกชื่อ');
    if (!userData.lastname) errors.push('กรุณากรอกนามสกุล');
    if (!userData.age) errors.push('กรุณากรอกอายุ');
    if (!userData.gender) errors.push('กรุณาเลือกเพศ');
    
    // ดักเบอร์โทร 10 หลัก
    if (!userData.phone) {
        errors.push('กรุณากรอกเบอร์โทรศัพท์');
    } else if (userData.phone.length !== 10) {
        errors.push('เบอร์โทรศัพท์ต้องมี 10 หลัก');
    }

    if (!userData.email) errors.push('กรุณากรอกอีเมล');

    // ดักรหัสผ่าน 6 หลัก
    if (!userData.password) {
        errors.push('กรุณากรอกรหัสผ่าน');
    } else if (userData.password.length < 6) {
        errors.push('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
    }

    return errors; // ส่งรายการ Error กลับไป
}