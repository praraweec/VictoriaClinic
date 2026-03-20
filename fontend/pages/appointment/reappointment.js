window.onload = async () => {
    await loadUserAppointments();
};
// แปลงวันที่เป็น ปีเดือนวัน
function toInputDateString(value) {
    if (!value) {
        return '';
    }

    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const date = new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
// วัน-เดือน-ปี
function toDisplayDateString(value) {
    const inputDate = toInputDateString(value);
    if (!inputDate) {
        return '';
    }

    // แยกปีเดือนวัน
    const [year, month, day] = inputDate.split('-');
    return `${day}/${month}/${year}`;
}

function getSelectedAppointmentOption() {
    const appointmentSelect = document.getElementById('appointmentSelect');
    return appointmentSelect.options[appointmentSelect.selectedIndex];
}

// ห้ามเลือกวันก่อนหน้า
function enforceMinReappointmentDate(showAlert = false) {
    const selectedOption = getSelectedAppointmentOption();
    const originalDate = selectedOption?.getAttribute('data-date');
    const appointmentDateInput = document.getElementById('appointment_date');
    // ไม่มีวันเดิม
    if (!originalDate) {
        return true;
    }

    appointmentDateInput.min = originalDate;
    // เช็คว่าผู้ใช้เลือกวันผิดไหม
    if (appointmentDateInput.value && appointmentDateInput.value < originalDate) {
        appointmentDateInput.value = originalDate;
        document.getElementById('selectedSlotId').value = '';

        if (showAlert) {
            Swal.fire({
                title: 'เลือกวันย้อนหลังไม่ได้',
                text: 'วันนัดใหม่ต้องไม่น้อยกว่าวันนัดเดิม',
                icon: 'warning'
            });
        }

        return false;
    }

    return true;
}
// โหลดนัดผู้ใช้
async function loadUserAppointments() {
    const userId = localStorage.getItem('user_id');
    const appointmentSelect = document.getElementById('appointmentSelect');

    try {
        // ดูนัดของผู้ใช้คนนี้
        const response = await axios.get(`http://localhost:8000/appointment/${userId}/getappointment_byID`);
        let html = '<option value="">-- เลือกนัดหมายที่ต้องการเลื่อน --</option>';
        // ลูปเช็คนัดว่ามีสถานะอะไร
        response.data.forEach((appt) => {
            if (appt.status === 'booked') {
                const appointmentDate = toInputDateString(appt.appointment_date);
                const dateStr = toDisplayDateString(appt.appointment_date);
                // เก็บค่าข้อมูลนัดในตัวเลือก
                html += `<option value="${appt.appointment_id}"
                            data-staff="${appt.staff_id}"
                            data-service="${appt.service_name}"
                            data-date="${appointmentDate}"
                            data-time="${appt.start_time.substring(0, 5)}"
                            data-slot-id="${appt.slot_id || ''}">
                            ${appt.service_name} (${dateStr} ${appt.start_time.substring(0, 5)} น.)
                         </option>`;
            }
        });

        appointmentSelect.innerHTML = html;
    } catch (err) {
        console.error("Load error", err);
    }
}
// ถ้าผู้ใช้เลือกนัดใหม่
document.getElementById('appointmentSelect').addEventListener('change', (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    // ดึงข้อมูลนัดจากตัวเลือกที่ผู้ใช้เลือก
    const serviceName = selectedOption.getAttribute('data-service');
    const staffId = selectedOption.getAttribute('data-staff');
    const originalDate = selectedOption.getAttribute('data-date');
    // แสดง
    document.getElementById('displayService').innerText = serviceName || 'โปรดเลือกนัดหมาย';
    document.getElementById('staffId').value = staffId || '';
    document.getElementById('selectedSlotId').value = '';
    // ห้ามเลือกวันก่อนหน้า
    document.getElementById('appointment_date').min = originalDate || '';
    document.getElementById('appointment_date').value = originalDate || '';
    // ส่งไปตรวจวัน
    enforceMinReappointmentDate(false);

    updateAvailableSlots();
});
// เปลี่ยนวัน เช็ค โหลดเวลา
document.getElementById('appointment_date').addEventListener('change', () => {
    if (!enforceMinReappointmentDate(true)) {
        updateAvailableSlots();
        return;
    }

    document.getElementById('selectedSlotId').value = '';
    updateAvailableSlots();
});
// สร้างปุ่มเวลาใหม่
async function updateAvailableSlots() {
    // ดึงข้อมูลจากหน้าเว็บ
    const appointmentId = document.getElementById('appointmentSelect').value;
    const selectedOption = getSelectedAppointmentOption();
    const staffId = document.getElementById('staffId').value;
    const date = document.getElementById('appointment_date').value;
    const container = document.getElementById('timeSlotsContainer');
    const originalDate = selectedOption?.getAttribute('data-date');
    const originalTime = selectedOption?.getAttribute('data-time');

    container.innerHTML = '';

    if (!staffId || !date) {
        return;
    }

    try {
        const occupiedRes = await axios.get('http://localhost:8000/appointment/occupied', {
            params: {
                staff_id: staffId,
                date,
                // ไม่นับเวลาของนัดนี้
                exclude_appointment_id: appointmentId || undefined
            }
        });
        const occupiedTimes = occupiedRes.data;
        // เอาเวลาทั้งหมด
        const allSlotsRes = await axios.get('http://localhost:8000/appointment/timeslots');
        const allSlots = allSlotsRes.data;
        // สร้างปุ่ม
        allSlots.forEach((slot) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'slot-btn';

            const displayTime = slot.start_time.substring(0, 5);
            btn.innerText = displayTime;
            // เช็คเวลา
            const isOccupied = occupiedTimes.some((occTime) => occTime.substring(0, 5) === displayTime);
            const isOriginalSlot = originalDate === date && originalTime === displayTime;

            if (isOccupied || isOriginalSlot) {
                btn.disabled = true;
                btn.classList.add('occupied');
            } else {
                btn.onclick = () => {
                    document.querySelectorAll('#timeSlotsContainer .slot-btn').forEach((item) => item.classList.remove('active'));
                    btn.classList.add('active');
                    document.getElementById('selectedSlotId').value = slot.slot_id;
                };
            }

            container.appendChild(btn);
        });
    } catch (err) {
        console.error("Error loading slots", err);
    }
}

// เปลี่ยนนนัด
document.getElementById('reappointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    // เอาค่ามาจากที่ผู้ใช้เลือก
    const appointmentId = document.getElementById('appointmentSelect').value;
    const selectedOption = getSelectedAppointmentOption();
    const newDate = document.getElementById('appointment_date').value;
    const newSlotId = document.getElementById('selectedSlotId').value;
    const originalDate = selectedOption?.getAttribute('data-date');
    const originalTime = selectedOption?.getAttribute('data-time');
    const selectedButton = document.querySelector('#timeSlotsContainer .slot-btn.active');
    const selectedTime = selectedButton?.innerText;

    if (!appointmentId) {
        return Swal.fire({
            title: 'กรุณาเลือกนัดหมาย',
            text: 'กรุณาเลือกรายการที่ต้องการเลื่อนก่อน',
            icon: 'warning'
        });
    }

    if (!newDate) {
        return Swal.fire({
            title: 'กรุณาเลือกวันใหม่',
            text: 'โปรดเลือกวันที่ต้องการเลื่อนนัด',
            icon: 'warning'
        });
    }

    if (!newSlotId) {
        return Swal.fire({
            title: 'กรุณาเลือกเวลาใหม่',
            text: 'ช่วงเวลาที่ต้องการเลื่อนยังไม่ได้ถูกเลือก',
            icon: 'warning'
        });
    }

    if (!enforceMinReappointmentDate(true)) {
        return;
    }

    if (originalDate && newDate < originalDate) {
        return Swal.fire({
            title: 'เลือกวันย้อนหลังไม่ได้',
            text: 'วันนัดใหม่ต้องไม่น้อยกว่าวันนัดเดิม',
            icon: 'warning'
        });
    }

    if (originalDate === newDate && originalTime === selectedTime) {
        return Swal.fire({
            title: 'กรุณาเลือกวันหรือเวลาใหม่',
            text: 'ไม่สามารถเลื่อนนัดไปวันและเวลาเดิมได้',
            icon: 'warning'
        });
    }

    try {
        await axios.put(`http://localhost:8000/appointment/reappointment/${appointmentId}`, {
            appointment_date: newDate,
            slot_id: newSlotId
        });

        Swal.fire({
            title: 'เลื่อนนัดหมายสำเร็จ!',
            text: 'ระบบอัปเดตวันและเวลาใหม่เรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#38bdf8'
        }).then(() => {
            window.location.href = 'appointment.html';
        });
    } catch (err) {
        console.error("Reappointment error:", err);
        Swal.fire({
            title: 'ไม่สามารถเลื่อนนัดได้',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
            icon: 'error'
        });
    }
});
