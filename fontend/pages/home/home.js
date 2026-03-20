window.onload = () => {
    
    const userName = localStorage.getItem('firstname') || 'คนไข้';
    document.getElementById('user-name').innerText = userName;

    // เช็คว่าloginหรือยัง
    if (!localStorage.getItem('user_id')) {
        window.location.href = '../login/login.html';
    }
};

// Logout
function Logout() {
    Swal.fire({
        title: 'ออกจากระบบ?',
        text: "คุณต้องการออกจากระบบ Victoria Clinic ใช่ไหมคะ?",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#ec4899',
        cancelButtonColor: '#aaa',
        confirmButtonText: 'ใช่ค่ะ',
        cancelButtonText: 'อยู่ต่อ'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.clear(); 
            window.location.href = '../login/login.html';
        }
    });
}
function viewTreatments() {
    window.location.href = '../treatment/treatment.html';
}
function myAppointments() {
    window.location.href = '../appointment/appointment.html'; 
}
function createAppointment() {
    window.location.href = '../appointment/createappointment.html';
}

async function reschedule() {
    const appointmentId = prompt("กรุณาระบุเลขที่นัดหมายที่ต้องการเลื่อน:");
    const newDate = prompt("ระบุวันที่ใหม่ (YYYY-MM-DD):");

    if (appointmentId && newDate) {
        try {
            const response = await axios.put(`http://localhost:8000/appointment/reappointment`, {
                id: appointmentId,
                date: newDate
            });
            alert("เลื่อนนัดหมายสำเร็จแล้วค่ะ ✨");
            // สั่งโหลดใหม่
            if (typeof loadAppointments === 'function') loadAppointments();
        } catch (err) {
            alert("ไม่สามารถเลื่อนนัดได้: " + (err.response?.data?.message || "เกิดข้อผิดพลาด"));
        }
    }
}


async function cancelAppt() {
    const appointmentId = prompt("กรุณาระบุเลขที่นัดหมายที่ต้องการยกเลิก:");
    
    if (appointmentId && confirm("ยืนยันการยกเลิกนัดหมายนี้ใช่หรือไม่?")) {
        try {
            await api.bookings.cancel({ id: appointmentId });
            alert("ยกเลิกนัดหมายเรียบร้อยแล้วครับ");
        } catch (err) {
            alert("เกิดข้อผิดพลาดในการยกเลิก");
        }
    }
}