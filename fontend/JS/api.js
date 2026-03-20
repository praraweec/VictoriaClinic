const BASE_URL = 'http://localhost:8000';

const api = {
    auth: {
        login: (data) => axios.post(`${BASE_URL}/users/login`, data),
        register: (data) => axios.post(`${BASE_URL}/users/register`, data),
    },
    bookings: {
        // ตรวจสอบว่าในไฟล์ index.js (Backend) ใช้คำว่า /appointment หรือ /appointments (เติม s ไหม?)
        create: (data) => axios.post(`${BASE_URL}/appointment/createappointment`, data),
        getAll: () => axios.get(`${BASE_URL}/appointment/getAllappointment`),
        cgetOccupied: (staffId, date) => axios.get(`${BASE_URL}/appointment/occupied?staff_id=${staffId}&date=${date}`),
        
        cancel: (id) => axios.patch(`${BASE_URL}/appointment/cancelappointment/${id}`),
        getappointment_byID: (id) => axios.get(`${BASE_URL}/appointment/getappointment_byID/${id}`)
        
        
    },
    treatments: {
        getAll: () => axios.get(`${BASE_URL}/services/getAllservices`)
    },
    staff: {
        getAll: () => axios.get(`${BASE_URL}/staff/getallstaffs`), // ดึงรายชื่อหมอทั้งหมด
    },
};