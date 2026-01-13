const { embedDashboard } = window.supersetEmbeddedSdk || {};
 
if (!embedDashboard) {
    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Error: SDK not loaded.';
    throw new Error('supersetEmbeddedSdk not found.');
}
 
// Start with minimal embedConfig; `id` and `supersetDomain` will be set from the backend meta
const embedConfig = {
    id: null,
    supersetDomain: null,
    mountPoint: document.getElementById("my-superset-container"),
    dashboardUiConfig: {
        hideTitle: true,
        filters: { expanded: true },
    },
};
 
/**
 * Hàm lấy Token từ Backend
 */
async function fetchGuestTokenFromBackend() {
    if (!embedConfig.id) throw new Error('dashboard id not set in embedConfig');
 
    const res = await fetch("http://localhost:8000/dashboard/guest-token", {
        method: "GET",
        credentials: "include",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
    });
 
    if (!res.ok) throw new Error(`HTTP error when fetching guest token: ${res.status}`);
 
    const data = await res.json();
    const token = data.guest_token ?? data.token;
    if (!token) throw new Error('guest_token not present in response');
    return token;
}
 
/**
 * Hàm khởi tạo nhúng
 */
async function initEmbed() {
    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Đang nhúng Dashboard...';
 
    try {
        const metaRes = await fetch("http://localhost:8000/dashboard/guest-token", { method: "GET", credentials: "include" });
        if (!metaRes.ok) throw new Error(`Failed to fetch meta: ${metaRes.status}`);
        const meta = await metaRes.json();
 
        // 2. Cập nhật embedConfig với id và supersetDomain từ backend
        if (!meta || !meta.dashboard_id) throw new Error('dashboard_id missing from meta response');
        embedConfig.id = meta.dashboard_id;
        if (meta.superset_url) embedConfig.supersetDomain = meta.superset_url;
 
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