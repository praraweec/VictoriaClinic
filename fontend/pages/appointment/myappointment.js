window.onload = async () => {
    await loadAppointments();
};
//โหลดนัดผู็ใช้
async function loadAppointments() {
    const listDOM = document.getElementById('appointment-list');
    const userId = localStorage.getItem('user_id');

    if (!userId) {
        Swal.fire({
            title: 'กรุณาเข้าสู่ระบบ',
            text: 'กรุณาเข้าสู่ระบบก่อนดูข้อมูลนัดหมาย',
            icon: 'info',
            confirmButtonColor: '#ec4899'
        }).then(() => {
            window.location.href = '../login/login.html';
        });
        return;
    }

    try {
        const response = await axios.get(`http://localhost:8000/appointment/${userId}/getappointment_byID`);
        const appointments = response.data;
        //ถ้าไม่มีนัด
        if (!appointments || appointments.length === 0) {
            listDOM.innerHTML = `<tr><td colspan="5">คุณยังไม่มีรายการนัดหมาย</td></tr>`;
            return;
        }

        let html = '';
        appointments.forEach(appt => {
            const statusClass = appt.status === 'booked' ? 'status-pending' :
                appt.status === 'cancelled' ? 'status-cancel' : 'status-success';

            const statusText = appt.status === 'booked' ? 'นัดหมายแล้ว' :
                appt.status === 'cancelled' ? 'ยกเลิกแล้ว' : 'สำเร็จ';
            //ค.ศ
            const dateStr = new Date(appt.appointment_date).toLocaleDateString('en-GB');
        
            const startTime = appt.start_time ? appt.start_time.substring(0, 5) : '--:--';
            const endTime = appt.end_time ? appt.end_time.substring(0, 5) : '--:--';

            //ถ้าสถานะเป็น booked ถึงจะแสดงปุ่มยกเลิก
            const cancelBtn = appt.status === 'booked'
                ? `<button class="btn-action btn-cancel-mini" onclick="handleCancel('${appt.appointment_id}')">ยกเลิก</button>`
                : `<span style="color: gray;">-</span>`;

            html += `
                <tr>
                    <td>${dateStr}</td>
                    <td>${startTime} - ${endTime} น.</td>
                    <td><strong>${appt.service_name}</strong></td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>${cancelBtn}</td>
                </tr>
            `;
        });
        listDOM.innerHTML = html;

    } catch (err) {
        console.error('Load Error:', err);
        listDOM.innerHTML = `<tr><td colspan="5" style="color:red;">โหลดข้อมูลไม่สำเร็จ</td></tr>`;
    }
}

// ฟังก์ชันสำหรับยกเลิกนัดหมาย 
async function handleCancel(appointmentId) {
    Swal.fire({
        title: 'แน่ใจนะคะที่จะยกเลิก?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ec4899',
        cancelButtonColor: '#9ca3af',
        confirmButtonText: 'ใช่, ยกเลิกเลย!',
        cancelButtonText: 'เปลี่ยนใจแล้ว',
        borderRadius: '20px'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                // เรียก API ยกเลิก
                await axios.put(`http://localhost:8000/appointment/cancelappointment/${appointmentId}`);

                Swal.fire({
                    title: 'ยกเลิกสำเร็จ!',
                    text: 'นัดหมายของคุณถูกยกเลิกเรียบร้อยแล้วค่ะ',
                    icon: 'success',
                    confirmButtonColor: '#38bdf8'
                });

                await loadAppointments();

            } catch (err) {
                Swal.fire({
                    title: 'เกิดข้อผิดพลาด!',
                    text: err.response?.data?.message || 'ไม่สามารถยกเลิกได้ในขณะนี้',
                    icon: 'error'
                });
            }
        }
    });
}

