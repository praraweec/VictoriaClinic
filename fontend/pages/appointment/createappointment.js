window.onload = async () => {
    const appointmentDateInput = document.getElementById('appointment_date');
    const today = getTodayInputDate();
    //ตั้งให้วันนัดน้อยสุดเป็นวันนี้
    appointmentDateInput.min = today;
    await loadServices();
    await loadStaffs();
};

function getTodayInputDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
//กันเลือกวันย้อนหลัง
function enforceMinAppointmentDate(showAlert = false) {
    const appointmentDateInput = document.getElementById('appointment_date');
    const today = getTodayInputDate();

    appointmentDateInput.min = today;

    if (appointmentDateInput.value && appointmentDateInput.value < today) {
        appointmentDateInput.value = today;
        document.getElementById('selectedTime').value = "";
        document.getElementById('selectedSlotId').value = "";

        if (showAlert) {
            Swal.fire({
                title: 'เลือกวันย้อนหลังไม่ได้',
                text: 'วันนัดต้องเป็นวันนี้หรือวันถัดไป',
                icon: 'warning'
            });
        }

        return false;
    }

    return true;
}

async function loadServices() {
    const serviceSelect = document.getElementById('serviceSelect');

    try {
        const response = await axios.get('http://localhost:8000/services/getallservices');
        let html = '<option value="">-- กรุณาเลือกบริการ --</option>';

        response.data.forEach((service) => {
            html += `<option value="${service.service_id}">${service.service_name}</option>`;
        });

        serviceSelect.innerHTML = html;
    } catch (err) {
        console.error("Load services error", err);
    }
}

async function loadStaffs() {
    const staffSelect = document.getElementById('staffSelect');

    try {
        const response = await axios.get('http://localhost:8000/staff/getAllstaff');
        let html = '<option value="">-- กรุณาเลือกคุณหมอ --</option>';

        response.data.forEach((staff) => {
            html += `<option value="${staff.staff_id}">คุณหมอ${staff.staff_name}</option>`;
        });

        staffSelect.innerHTML = html;
    } catch (err) {
        console.error("Load staff error", err);
    }
}

//เลือกเวลา
async function updateAvailableSlots() {
    const staffId = document.getElementById('staffSelect').value;
    const date = document.getElementById('appointment_date').value;
    const container = document.getElementById('timeSlotsContainer');

    document.getElementById('selectedTime').value = "";
    document.getElementById('selectedSlotId').value = "";

    if (!staffId || !date) {
        container.innerHTML = '<p style="color: #999;">กรุณาเลือกคุณหมอและวันที่ก่อน</p>';
        return;
    }

    try {
        // ดึงเวลากับหมอที่มีนัดแล้ว
        const occupiedRes = await axios.get(`http://localhost:8000/appointment/occupied?staff_id=${staffId}&date=${date}`);
        const occupiedTimes = occupiedRes.data;

        const allSlotsRes = await axios.get('http://localhost:8000/appointment/timeslots');
        const allSlots = allSlotsRes.data;

        container.innerHTML = '';

        allSlots.forEach((slot) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'slot-btn';

            const displayTime = slot.start_time.substring(0, 5);
            btn.innerText = displayTime;
            // เช็คว่าเวลานี้โดนจองไปหรือยัง
            const isOccupied = occupiedTimes.some((occTime) =>
                occTime.substring(0, 5) === displayTime);

            if (isOccupied) {
                btn.disabled = true;
                btn.classList.add('occupied');
            } else {
                btn.onclick = () => {
                    document.querySelectorAll('#timeSlotsContainer .slot-btn')
                        .forEach((item) => item.classList.remove('active'));
                    btn.classList.add('active');
                    document.getElementById('selectedTime').value = displayTime;
                    document.getElementById('selectedSlotId').value = slot.slot_id;
                };
            }
            // เพิ่มปุ่ม
            container.appendChild(btn);
        });
    } catch (err) {
        console.error("Error loading slots", err);
    }
}


// ผู้ใช้เปลี่ยนค่า เปลี่ยนหมอ เปลี่ยนวัน
// เปลี่ยนหมอ
document.getElementById('staffSelect').addEventListener('change', updateAvailableSlots);
// เปลี่ยนวัน
document.getElementById('appointment_date').addEventListener('change', () => {
    // ตรวจว่าวันย้อนหลังไหม
    if (!enforceMinAppointmentDate(true)) {
        updateAvailableSlots();
        return;
    }

    updateAvailableSlots();
});

document.getElementById('appointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const userId = localStorage.getItem('user_id');
    const selectedSlotId = document.getElementById('selectedSlotId').value;
    const appointmentDate = document.getElementById('appointment_date').value;

    if (!userId) {
        alert("กรุณาเข้าสู่ระบบก่อนจองนัดหมาย");
        window.location.href = '../login/login.html';
        return;
    }

    if (!selectedSlotId) {
        Swal.fire({
            title: 'กรุณาเลือกเวลาก่อนกดจอง',
            text: 'รบกวนเลือกเวลาที่ต้องการก่อนกดจองนะคะ',
            icon: 'warning',
            iconColor: '#fbbf24',
            confirmButtonText: 'ไปเลือกเวลา',
            confirmButtonColor: '#fbbf24',
            customClass: {
                popup: 'my-rounded-popup'
            }
        });
        return;
    }
    // ถ้าวันที่ย้อนหลัง
    if (!enforceMinAppointmentDate(true) || appointmentDate < getTodayInputDate()) {
        return;
    }

    const appointmentData = {
        user_id: userId,
        service_id: document.getElementById('serviceSelect').value,
        staff_id: document.getElementById('staffSelect').value,
        appointment_date: appointmentDate,
        slot_id: selectedSlotId,
        status: 'booked'
    };

    try {
        await axios.post('http://localhost:8000/appointment/createappointment', appointmentData);

        Swal.fire({
            title: 'จองนัดหมายสำเร็จ!',
            icon: 'success',
            iconColor: '#ec4899',
            confirmButtonText: 'ตกลง',
            confirmButtonColor: '#38bdf8',
            background: '#fff',
            customClass: {
                popup: 'my-rounded-popup'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '../home/home.html';
            }
        });
    } catch (err) {
        if (err.response?.status === 409) {
            await updateAvailableSlots();
        }

        Swal.fire({
            title: 'จองไม่สำเร็จ',
            text: err.response?.data?.message || 'กรุณาลองใหม่อีกครั้ง',
            icon: 'error',
            confirmButtonColor: '#ec4899'
        });
    }
});
