document.addEventListener('DOMContentLoaded', function () {
    const notificationBell = document.getElementById('notification-bell');
    const notificationBadge = document.getElementById('notification-badge');
    const notificationPanel = document.getElementById('notification-panel');

    // Hàm để tải và hiển thị thông báo từ localStorage
    function loadAndDisplayNotifications() {
        if (!notificationPanel || !notificationBadge) return;

        const activeNotifications = JSON.parse(localStorage.getItem('activeNotifications')) || [];
        const activeCount = activeNotifications.filter(n => n.status === 'active').length;

        notificationBadge.textContent = activeCount;
        notificationBadge.style.display = activeCount > 0 ? 'block' : 'none';

        notificationPanel.innerHTML = '';
        
        // Thêm nút xóa tất cả
        if (activeNotifications.length > 0) {
            const clearBtn = document.createElement('div');
            clearBtn.className = 'notification-item text-center text-danger fw-bold';
            clearBtn.style.cursor = 'pointer';
            clearBtn.style.backgroundColor = '#f8f9fa';
            clearBtn.textContent = 'Xóa tất cả thông báo';
            clearBtn.onclick = function(e) {
                e.stopPropagation();
                if (confirm('Bạn muốn xóa tất cả thông báo?')) {
                    localStorage.removeItem('activeNotifications');
                    window.dispatchEvent(new Event('notificationsCleared'));
                    loadAndDisplayNotifications();
                }
            };
            notificationPanel.appendChild(clearBtn);
        }

        activeNotifications.forEach(notif => {
            const item = document.createElement('div');
            item.className = 'notification-item';
            if (notif.status === 'active') item.classList.add('active-alert');
            if (notif.status === 'resolved') item.classList.add('resolved');

            if (notif.action) {
                item.dataset.action = notif.action;
            }
            item.textContent = notif.message;
            notificationPanel.appendChild(item);
        });
    }

    // Gắn sự kiện click cho chuông và các mục thông báo
    if (notificationBell) {
        notificationBell.addEventListener('click', function (event) {
            event.stopPropagation(); // Ngăn sự kiện lan ra body
            notificationPanel.style.display = notificationPanel.style.display === 'block' ? 'none' : 'block';
        });
    }

    document.body.addEventListener('click', function (event) {
        const target = event.target;
        if (notificationPanel && !notificationBell.contains(target) && !notificationPanel.contains(target)) {
            notificationPanel.style.display = 'none';
        }
        if (target.closest('.notification-item') && target.closest('.notification-item').dataset.action) {
            const action = target.closest('.notification-item').dataset.action;
            if (action.startsWith('navigate:')) {
                window.location.href = action.split(':')[1];
            }
        }
    });

    // Tải thông báo khi trang được mở và cập nhật mỗi giây
    loadAndDisplayNotifications();
    setInterval(loadAndDisplayNotifications, 1000);
});