// เช็คว่าหมอว่างวันนี้เวลานี้ไหม
const hasBookedSlotConflict = async (conn, { staff_id, appointment_date, slot_id, exclude_appointment_id = null }) => {
    const sql = `
        SELECT appointment_id
        FROM appointments
        WHERE staff_id = ?
        AND appointment_date = ?
        AND slot_id = ?
        AND status = 'booked'
        ${exclude_appointment_id ? 'AND appointment_id <> ?' : ''}
        LIMIT 1
    `;
    const params = exclude_appointment_id
        ? [staff_id, appointment_date, slot_id, exclude_appointment_id]
        : [staff_id, appointment_date, slot_id];

    const [rows] = await conn.query(sql, params);
    return rows.length > 0;
};

const cancelappointment = async (req, res) => {
    const id = req.params.id;
    await req.conn.query(
        `UPDATE appointments SET status = ? WHERE appointment_id = ?`,
        ['cancelled', id]
    );

    res.json({
        message: "ยกเลิกนัดสำเร็จ"
    });
};

const createappointment = async (req, res) => {
    const { user_id, service_id, staff_id, appointment_date, slot_id } = req.body;

    try {
        if (!user_id || !service_id || !staff_id || !appointment_date || !slot_id) {
            return res.status(400).json({ message: "กรุณากรอกข้อมูลการจองให้ครบถ้วน" });
        }

        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        if (appointment_date < today) {
            return res.status(400).json({ message: "วันนัดต้องเป็นวันนี้หรือวันถัดไป" });
        }

        const isConflict = await hasBookedSlotConflict(req.conn, {
            staff_id,
            appointment_date,
            slot_id
        });

        if (isConflict) {
            return res.status(409).json({ message: "ช่วงเวลานี้ถูกจองไปแล้ว กรุณาเลือกเวลาอื่น" });
        }

        const sql = `
            INSERT INTO appointments (user_id, service_id, staff_id, appointment_date, slot_id, status)
            VALUES (?, ?, ?, ?, ?, 'booked')
        `;
        await req.conn.query(sql, [user_id, service_id, staff_id, appointment_date, slot_id]);

        res.status(201).json({ message: "จองนัดหมายสำเร็จแล้ว" });
    } catch (err) {
        console.error("Insert Error:", err);
        res.status(500).json({ message: "เกิดข้อผิดพลาด: " + err.message });
    }
};

const reappointment = async (req, res) => {
    const appointment_id = req.params.id;
    const { appointment_date, slot_id } = req.body;

    try {
        if (!appointment_date || !slot_id) {
            return res.status(400).json({ message: "กรุณาเลือกวันและเวลานัดใหม่ให้ครบถ้วน" });
        }

        const [appointmentRows] = await req.conn.query(`
            SELECT staff_id,
                   DATE_FORMAT(appointment_date, '%Y-%m-%d') AS appointment_date,
                   slot_id
            FROM appointments
            WHERE appointment_id = ?
            LIMIT 1
        `, [appointment_id]);

        if (appointmentRows.length === 0) {
            return res.status(404).json({ message: "ไม่พบนัดหมายที่ต้องการเลื่อน" });
        }

        const currentAppointment = appointmentRows[0];
        const staff_id = currentAppointment.staff_id;
        const currentAppointmentDate = currentAppointment.appointment_date;

        if (appointment_date < currentAppointmentDate) {
            return res.status(400).json({ message: "วันนัดใหม่ต้องไม่น้อยกว่าวันนัดเดิม" });
        }

        if (
            String(currentAppointment.slot_id) === String(slot_id) &&
            currentAppointmentDate === appointment_date
        ) {
            return res.status(400).json({ message: "กรุณาเลือกวันหรือเวลาใหม่ ไม่สามารถเลื่อนไปวันและเวลาเดิมได้" });
        }

        const isConflict = await hasBookedSlotConflict(req.conn, {
            staff_id,
            appointment_date,
            slot_id,
            exclude_appointment_id: appointment_id
        });

        if (isConflict) {
            return res.status(409).json({ message: "ช่วงเวลานี้ถูกจองไปแล้ว กรุณาเลือกเวลาอื่น" });
        }

        await req.conn.query(`
            UPDATE appointments
            SET appointment_date = ?,
            slot_id = ?,
            status = ?
            WHERE appointment_id = ?
        `, [appointment_date, slot_id, 'booked', appointment_id]);

        res.json({
            message: "UPDATE SUCCESSFULLY"
        });
    } catch (err) {
        console.error("Reappointment error:", err);
        res.status(500).json({ message: "เกิดข้อผิดพลาด: " + err.message });
    }
};

const getallappointment = async (req, res) => {
    const results = await req.conn.query(`
        SELECT a.appointment_id,
        DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
        a.status,
        u.firstname,
        u.lastname,
        u.phone,
        s.service_name,
        s.price,
        st.staff_name,
        t.start_time,
        t.end_time
        FROM appointments a
        JOIN users u ON a.user_id = u.user_id
        JOIN services s ON a.service_id = s.service_id
        JOIN staff st ON a.staff_id = st.staff_id
        JOIN time_slots t ON a.slot_id = t.slot_id
        ORDER BY a.appointment_date, t.start_time
    `);
    res.json(results[0]);
};

const getappointment_byID = async (req, res) => {
    const id = req.params.id;
    const results = await req.conn.query(`
        SELECT a.appointment_id,
        DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
        a.status,
        a.staff_id,
        a.slot_id,
        u.firstname,
        u.lastname,
        u.phone,
        s.service_name,
        s.price,
        st.staff_name,
        t.start_time,
        t.end_time
        FROM appointments a
        JOIN users u ON a.user_id = u.user_id
        JOIN services s ON a.service_id = s.service_id
        JOIN staff st ON a.staff_id = st.staff_id
        JOIN time_slots t ON a.slot_id = t.slot_id
        WHERE u.user_id = ?
        ORDER BY a.appointment_date, t.start_time
    `, [id]);
    res.json(results[0]);
};

const getOccupiedSlots = async (req, res) => {
    const { staff_id, date, exclude_appointment_id } = req.query;

    try {
        const sql = `
            SELECT t.start_time
            FROM appointments a
            JOIN time_slots t ON a.slot_id = t.slot_id
            WHERE a.staff_id = ?
            AND a.appointment_date = ?
            AND a.status = 'booked'
            ${exclude_appointment_id ? 'AND a.appointment_id <> ?' : ''}
        `;
        const params = exclude_appointment_id ? [staff_id, date, exclude_appointment_id] : [staff_id, date];
        const [rows] = await req.conn.query(sql, params);

        const occupiedTimes = rows.map((row) => row.start_time);
        res.json(occupiedTimes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getAllTimeSlots = async (req, res) => {
    try {
        const [rows] = await req.conn.query("SELECT * FROM time_slots");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    cancelappointment,
    createappointment,
    reappointment,
    getallappointment,
    getappointment_byID,
    getOccupiedSlots,
    getAllTimeSlots,
};
