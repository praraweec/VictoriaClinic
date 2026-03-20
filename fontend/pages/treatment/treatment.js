
const treatmentData = [
    { name: "เลเซอร์หน้าใส", price: "2,500", type: "pink" },
    { name: "ฉีดวิตามินผิว", price: "1,800",type: "yellow" },
    { name: "ยกกระชับใบหน้า", price: "5,900",type: "pink" },
    { name: "รักษาสิวครบวงจร", price: "990",type: "yellow" },
    { name: "ฟิลเลอร์", price: "9,000",type: "pink" },
];

function displayTreatments() {
    const container = document.getElementById('treatment-display');
    
    treatmentData.forEach(item => {
        const card = document.createElement('div');
        card.className = `t-card ${item.type}-border`;
        
        card.innerHTML = `
            <h3>${item.name}</h3>
            <p class="price-tag">฿${item.price}</p>
        `;
        //เอาการ์ดที่ทำไปใส่หน้าเว็บ
        container.appendChild(card);
    });
}



displayTreatments();