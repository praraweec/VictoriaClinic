const login = async () => {
    //ล้างข้อความ
    const messageDOM = document.getElementById('message');
    messageDOM.style.display = 'none';

    const email = document.querySelector('input[name=Email]').value;
    const password = document.querySelector('input[name=password]').value;

    try {
        if (!email || !password) {
            throw { message: 'กรุณากรอกข้อมูลให้ครบถ้วน', errors: ['Email and Password are required'] };
        }

        const response = await api.auth.login({ email, password });

        // เก็บชื่อไปใช้ต่อหน้าhome
        if (response.data && response.data.user_id) {
            localStorage.setItem('user_id', response.data.user_id);
            localStorage.setItem('firstname', response.data.firstname);
        }

        messageDOM.innerText = 'ยินดีต้อนรับสู่ Victoria Clinic';
        messageDOM.className = 'message success';
        messageDOM.style.display = 'block';
        
        setTimeout(() => {
           window.location.href = '../home/home.html';
        }, 1500);

    } catch (err) { 
        let msg = err.message || 'Access Denied';
        let list = err.errors || [];

        // ถ้ามาจาก Server (Axios)
        if (err.response && err.response.data) {
            msg = err.response.data.message || msg;
            list = err.response.data.errors || [];
        }

        let html = `<div><strong>${msg}</strong></div><ul>`;
        list.forEach(e => { html += `<li>${e}</li>`; });
        html += `</ul>`;

        messageDOM.innerHTML = html;
        messageDOM.className = 'message danger';
        messageDOM.style.display = 'block';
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