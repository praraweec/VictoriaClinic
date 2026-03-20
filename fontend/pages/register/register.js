const BASE_URL = "http://localhost:8000";

const submitData = async () => {
    //ล้างข้อความเก่าออก
    const messageDOM = document.getElementById('message');
    messageDOM.innerHTML = '';
    messageDOM.className = 'message';

    let userData = {
        firstname: document.querySelector('input[name=firstname]').value,
        lastname: document.querySelector('input[name=lastname]').value,
        age: document.querySelector('input[name=age]').value,
        gender: document.querySelector('input[name=gender]:checked')?.value || '',
        phone: document.querySelector('input[name=phone]').value,
        email: document.querySelector('input[name=Email]').value,
        password: document.querySelector('input[name=password]').value
    };

    try {
        const errors = validateData(userData);
        if (errors.length > 0) {
            throw { message: 'กรุณากรอกข้อมูลให้ครบถ้วน', errors: errors };
        }

        await axios.post(`${BASE_URL}/users/register`, userData);
        messageDOM.innerText = 'ลงทะเบียนสำเร็จ!';
        messageDOM.className = 'message success';

    } catch (err) { 
        let displayMessage = err.message || 'เกิดข้อผิดพลาด';
        let displayErrors = err.errors || [];

        // ถ้า Error มาจาก Server (Axios)
        if (err.response && err.response.data) {
            displayMessage = err.response.data.message || displayMessage;
            displayErrors = err.response.data.errors || displayErrors;
        }

        let htmlData = `<div>${displayMessage}</div><ul>`;
        displayErrors.forEach(e => {
            htmlData += `<li>${e}</li>`;
        });
        htmlData += `</ul>`;

        messageDOM.innerHTML = htmlData;
        messageDOM.className = 'message danger';
    }
}

function togglePassword() {
    const input = document.getElementById("password");
    const button = document.getElementById("togglePasswordBtn");
    const isShowing = input.type === "text";

    input.type = isShowing ? "password" : "text";

    if (button) {
        button.innerText = isShowing ? "ดูรหัสผ่าน" : "ซ่อนรหัสผ่าน";
    }
}
