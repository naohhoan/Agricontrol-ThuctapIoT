document.addEventListener('DOMContentLoaded', function () {
    // --- DOM Elements ---
    const currentTimeEl = document.getElementById('current-time');
    const lastUpdateEl = document.getElementById('last-update');
    const tempValueEl = document.getElementById('temp-value');
    const humidityValueEl = document.getElementById('humidity-value');
    const lightValueEl = document.getElementById('light-value');
    const moistureValueEl = document.getElementById('moisture-value');
    const moistureProgressEl = document.getElementById('moisture-progress');
    const moistureStatusEl = document.getElementById('moisture-status');
    const alertListEl = document.getElementById('alert-list');
    const irrigationStatusEl = document.getElementById('irrigation-status');
    const irrigationToggle = document.getElementById('irrigation-toggle');
    const zoneAEl = document.getElementById('zone-a');
    const zoneBEl = document.getElementById('zone-b');
    const zoneCEl = document.getElementById('zone-c');


    // --- Mock Data and State ---
    let chart;
    let irrigationOn = false;

    // --- Functions ---

    // Cập nhật thời gian
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const dateString = now.toLocaleDateString('vi-VN');
        currentTimeEl.textContent = `${timeString}, ${dateString}`;
    }

    // Tạo dữ liệu ảo
    function generateMockData() {
        const temp = (25 + Math.random() * 10).toFixed(1); // 25.0 - 35.0
        const humidity = (50 + Math.random() * 30).toFixed(0); // 50 - 80
        const light = (5000 + Math.random() * 10000).toFixed(0); // 5000 - 15000
        const soilMoisture = (30 + Math.random() * 50).toFixed(0); // 30 - 80

        return { temp, humidity, light, soilMoisture };
    }

    // Cập nhật giao diện với dữ liệu mới
    function updateDashboard() {
        const data = generateMockData();

        // Cập nhật các giá trị
        tempValueEl.textContent = `${data.temp}°C`;
        humidityValueEl.textContent = `${data.humidity}%`;
        lightValueEl.textContent = `${data.light} lux`;
        moistureValueEl.textContent = `${data.soilMoisture}%`;

        // Cập nhật thanh tiến trình độ ẩm đất
        moistureProgressEl.style.width = `${data.soilMoisture}%`;
        if (data.soilMoisture < 40) {
            moistureStatusEl.textContent = 'Cần tưới';
            moistureStatusEl.style.color = 'var(--warning-color)';
        } else if (data.soilMoisture > 75) {
            moistureStatusEl.textContent = 'Ẩm cao';
            moistureStatusEl.style.color = 'var(--info-color)';
        } else {
            moistureStatusEl.textContent = 'Tối ưu';
            moistureStatusEl.style.color = 'var(--accent-color)';
        }

        // Cập nhật cảnh báo
        updateAlerts(data);

        // Cập nhật biểu đồ
        updateChart(data);

        // Cập nhật thời gian "lần cuối cập nhật"
        lastUpdateEl.textContent = new Date().toLocaleTimeString('vi-VN');
    }

    // Cập nhật danh sách cảnh báo
    function updateAlerts(data) {
        alertListEl.innerHTML = ''; // Xóa cảnh báo cũ
        let hasAlert = false;

        if (data.temp > 33) {
            addAlert('danger', 'Nhiệt độ cao bất thường!');
            hasAlert = true;
        }
        if (data.soilMoisture < 40) {
            addAlert('warning', 'Độ ẩm đất thấp, cần tưới nước.');
            hasAlert = true;
        }

        if (!hasAlert) {
            addAlert('info', 'Hệ thống hoạt động bình thường.');
        }
    }

    function addAlert(type, message) {
        const li = document.createElement('li');
        li.className = `alert-item ${type}`;
        const icon = type === 'danger' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        li.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
        alertListEl.appendChild(li);
    }

    // Khởi tạo và cập nhật biểu đồ
    function initializeChart() {
        const ctx = document.getElementById('environmentChart').getContext('2d');
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array(12).fill(''),
                datasets: [
                    {
                        label: 'Nhiệt độ (°C)',
                        data: [],
                        borderColor: 'var(--danger-color)',
                        backgroundColor: 'rgba(244, 67, 54, 0.1)',
                        yAxisID: 'y-temp',
                        tension: 0.3,
                        fill: true,
                    },
                    {
                        label: 'Độ ẩm KK (%)',
                        data: [],
                        borderColor: 'var(--info-color)',
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        yAxisID: 'y-humidity',
                        tension: 0.3,
                        fill: true,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'var(--border-color)' } },
                    'y-temp': { type: 'linear', position: 'left', ticks: { color: 'var(--danger-color)' }, grid: { drawOnChartArea: false } },
                    'y-humidity': { type: 'linear', position: 'right', ticks: { color: 'var(--info-color)' }, grid: { color: 'var(--border-color)' } }
                },
                plugins: { legend: { labels: { color: 'var(--text-primary)' } } }
            }
        });
    }

    function updateChart(data) {
        const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        chart.data.labels.push(now);
        chart.data.datasets[0].data.push(data.temp);
        chart.data.datasets[1].data.push(data.humidity);

        if (chart.data.labels.length > 12) {
            chart.data.labels.shift();
            chart.data.datasets.forEach(dataset => dataset.data.shift());
        }
        chart.update('none');
    }

    // Xử lý bật/tắt hệ thống tưới
    function toggleIrrigation() {
        irrigationOn = irrigationToggle.checked;
        if (irrigationOn) {
            irrigationStatusEl.textContent = 'Đang tưới';
            irrigationStatusEl.className = 'status-on';
        } else {
            irrigationStatusEl.textContent = 'Đã tắt';
            irrigationStatusEl.className = 'status-off';
        }
    }

    // Xử lý chọn khu vực tưới
    function selectZone(selectedZoneEl) {
        // Loại bỏ lớp 'active' khỏi tất cả các khu vực
        zoneAEl.classList.remove('active');
        zoneBEl.classList.remove('active');
        zoneCEl.classList.remove('active');

        // Thêm lớp 'active' cho khu vực được chọn
        selectedZoneEl.classList.add('active');

        // Ở đây bạn có thể thêm logic để hiển thị dữ liệu hoặc điều khiển riêng cho từng khu vực
        console.log(`Khu vực ${selectedZoneEl.textContent} đã được chọn.`);
        // Ví dụ: cập nhật một widget khác dựa trên khu vực được chọn
        // Hoặc gửi lệnh điều khiển IoT cho khu vực cụ thể
    }

    // --- Event Listeners and Intervals ---
    irrigationToggle.addEventListener('change', toggleIrrigation);
    zoneAEl.addEventListener('click', () => selectZone(zoneAEl));
    zoneBEl.addEventListener('click', () => selectZone(zoneBEl));
    zoneCEl.addEventListener('click', () => selectZone(zoneCEl));

    // Khởi chạy
    updateTime();
    initializeChart();
    updateDashboard();
    // Đảm bảo khu A được chọn ban đầu
    selectZone(zoneAEl);

    setInterval(updateTime, 1000); // Cập nhật đồng hồ mỗi giây
    setInterval(updateDashboard, 5000); // Cập nhật dữ liệu dashboard mỗi 5 giây
});