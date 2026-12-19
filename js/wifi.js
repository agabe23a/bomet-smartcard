(() => {
    const S = window.SmartCardStore;
    let showPassword = false;

    function getActiveNetwork() {
        const state = S.getState();
        return state.wifiNetworks.find((n) => n.active) || state.wifiNetworks[0];
    }

    function render() {
        const state = S.getState();
        const net = getActiveNetwork();
        if (!net) return;

        const sel = document.getElementById("wifiSelect");
        sel.innerHTML = state.wifiNetworks
            .map((n) => `<option value="${S.escapeHtml(n.id)}">${S.escapeHtml(n.label)} (${S.escapeHtml(n.ssid)})</option>`)
            .join("");
        sel.value = net.id;

        document.getElementById("wifiLabel").textContent = net.label;
        document.getElementById("wifiSecurityTag").textContent = net.security === "nopass" ? "OPEN" : "WPA/WPA2";
        document.getElementById("wifiSsidVal").textContent = net.ssid;
        document.getElementById("wifiPassVal").textContent = showPassword ? (net.password || "(None)") : "••••••••••••";
        document.getElementById("togglePassBtn").textContent = showPassword ? "Hide" : "Show";

        const esc = (v) => String(v || "").replace(/([\\;,:"])/g, "\\$1");
        const payload = net.security === "nopass"
            ? `WIFI:T:nopass;S:${esc(net.ssid)};;`
            : `WIFI:T:${net.security};S:${esc(net.ssid)};P:${esc(net.password)};;`;

        const qrImg = document.getElementById("wifiQrImg");
        qrImg.onerror = () => S.showToast("Could not load Wi-Fi QR image (check internet).", true);
        qrImg.src =
            `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=M&margin=2&data=${encodeURIComponent(payload)}`;
    }

    function bindEvents() {
        const state = S.getState();
        document.getElementById("themeToggleBtn").addEventListener("click", S.toggleTheme);

        document.getElementById("wifiSelect").addEventListener("change", (e) => {
            state.wifiNetworks.forEach((n) => { n.active = n.id === e.target.value; });
            S.saveState();
            render();
        });

        document.getElementById("togglePassBtn").addEventListener("click", () => {
            showPassword = !showPassword;
            render();
        });

        document.getElementById("copyWifiPassBtn").addEventListener("click", async () => {
            try {
                const net = getActiveNetwork();
                await S.copyText(net.password || "");
                S.showToast("Wi-Fi password copied!");
            } catch {
                S.showToast("Clipboard blocked — tap Show to view password.", true);
            }
        });

        document.getElementById("printWifiBtn").addEventListener("click", () => window.print());

        document.getElementById("wifiForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const label = document.getElementById("newWifiLabel").value.trim();
            const ssid = document.getElementById("newWifiSsid").value.trim();
            const password = document.getElementById("newWifiPass").value.trim();
            const security = document.getElementById("newWifiSec").value;
            state.wifiNetworks.forEach((n) => { n.active = false; });
            state.wifiNetworks.unshift({
                id: `wifi_${Date.now()}`,
                label, ssid, password, security, active: true
            });
            S.saveState();
            e.target.reset();
            render();
            S.showToast("Network saved & activated!");
        });
    }

    S.applyTheme();
    render();
    bindEvents();
})();
