const { embedDashboard } = window.supersetEmbeddedSdk || {};

if (!embedDashboard) {
    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Error: SDK not loaded.';
    throw new Error('supersetEmbeddedSdk not found.');
}

// Cấu hình ban đầu
const embedConfig = {
    id: "450a6d83-8f1b-46ce-b2db-1eed66181a56",
    supersetDomain: "https://superset-mxy1afxq.fdp.fptcloud.com", // Giá trị mặc định
    mountPoint: document.getElementById("my-superset-container"),
    dashboardUiConfig: {
        hideTitle: true,
        filters: { expanded: true },
    },
};

/**
 * Hàm lấy Token từ Backend (Sửa để khớp với JSON Response của bạn)
 */
async function fetchGuestTokenFromBackend() {
    try {
        // Lưu ý: Dùng GET vì bạn đang gọi fetchGuestTokenMeta bằng GET thành công
        const res = await fetch("http://localhost:8000/dashboard/guest-token", {
            method: "GET", // Đảm bảo khớp với method backend đang chạy
            credentials: "include",
            headers: {
                "Accept": "application/json",
            }
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data = await res.json();
        
        // Theo JSON của bạn: data.guest_token
        console.log("Token nhận được:", data.guest_token);
        return data.guest_token; 
    } catch (error) {
        console.error("Lỗi lấy token:", error);
        throw error;
    }
}

/**
 * Hàm khởi tạo nhúng
 */
async function initEmbed() {
    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Đang nhúng Dashboard...';

    try {
        // 1. Gọi API để lấy thông tin meta (superset_url) trước
        const res = await fetch("http://localhost:8000/dashboard/guest-token", {
            method: "GET",
            credentials: "include"
        });
        const meta = await res.json();
        console.log()

        // 2. Cập nhật URL Superset từ backend trả về
        if (meta && meta.superset_url) {
            embedConfig.supersetDomain = meta.superset_url;
        }

        // 3. Gán hàm fetch token vào config
        embedConfig.fetchGuestToken = () => fetchGuestTokenFromBackend();

        // 4. Thực hiện nhúng
        await embedDashboard(embedConfig);
        
        if (statusEl) statusEl.textContent = 'Thành công!';
    } catch (err) {
        console.error("Lỗi Init:", err);
        if (statusEl) statusEl.textContent = 'Lỗi: ' + err.message;
    }
}

initEmbed();