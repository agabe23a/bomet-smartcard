(() => {
    const STORAGE_KEY = "smartcard_platform_v4";

    const DEFAULT_STATE = {
        theme: "dark",
        lang: "en",
        backend: {
            provider: "local", // "local" | "supabase"
            supabaseUrl: "",
            supabaseAnonKey: ""
        },
        subscription: {
            plan: "pro", // "free" | "pro" | "team"
            whiteLabel: false,
            customDomain: "",
            verifiedBadge: true,
            webhookUrl: ""
        },
        activeCardId: "agabe-dev",
        cards: [
            {
                id: "agabe-dev",
                persona: "Developer",
                name: "AGABE NGEYWO",
                handle: "@agabe",
                role: "Innovator • Developer • Student Leader",
                org: "SmartCard Labs",
                department: "Engineering",
                phone: "+254111302860",
                email: "agabe4013@gmail.com",
                facebook: "https://facebook.com/agabengeywo/",
                bio: "Building smart digital systems, NFC workflows, and practical tech solutions.",
                mode: "networking",
                availability: "available",
                privacyMode: false,
                revoked: false,
                mpesa: "Till 543210 • SmartCard Pay",
                eventTitle: "Innovation & Tech Meetup Check-In",
                slots: "Today 4:00 PM, Tomorrow 10:00 AM, Fri 2:00 PM",
                docs: [
                    { label: "Download CV / Resume", url: "https://example.com/cv.pdf" },
                    { label: "Project Portfolio", url: "https://github.com/" }
                ],
                noticeboard: [
                    "Open for web & NFC automation projects this week",
                    "New: SmartCard v4 Multi-Page Platform launched"
                ],
                credentials: [
                    "Verified Innovator",
                    "Full-Stack Builder",
                    "Student Tech Lead"
                ],
                reviewUrl: "https://g.page/r/example-review",
                voiceDataUrl: ""
            },
            {
                id: "agabe-biz",
                persona: "Business",
                name: "AGABE NGEYWO",
                handle: "@agabe-studio",
                role: "Founder • Digital Systems Consultant",
                org: "SmartCard Studio",
                department: "Consulting",
                phone: "+254111302860",
                email: "agabe4013@gmail.com",
                facebook: "https://facebook.com/agabengeywo/",
                bio: "Helping teams, campuses, and businesses digitize networking, queues, and payments.",
                mode: "business",
                availability: "available",
                privacyMode: false,
                revoked: false,
                mpesa: "Paybill 400200 • Acc: SMARTCARD",
                eventTitle: "Client Discovery Session",
                slots: "Mon 11:00 AM, Wed 3:00 PM",
                docs: [
                    { label: "Service Rate Card", url: "https://example.com/rates.pdf" }
                ],
                noticeboard: [
                    "20% Launch Discount on Team NFC Cards"
                ],
                credentials: [
                    "Verified Business",
                    "NFC Systems Partner"
                ],
                reviewUrl: "https://g.page/r/example-review",
                voiceDataUrl: ""
            }
        ],
        wifiNetworks: [
            { id: "wifi-1", label: "My Personal Hotspot", ssid: "Agabe_Hotspot", password: "SmartConnect2026", security: "WPA", active: true },
            { id: "wifi-2", label: "Office Guest Wi-Fi", ssid: "SmartCard_Office", password: "OfficeGuest#26", security: "WPA", active: false }
        ],
        circles: [
            {
                id: "circle-tech",
                code: "TECH2026",
                title: "Innovation & Builders Meetup",
                host: "@agabe",
                members: ["@agabe", "@agabe-studio"]
            }
        ],
        queue: {
            serving: 11,
            nextNumber: 14,
            tickets: [
                { number: 12, name: "Faith Chebet", phone: "+254712345678", status: "waiting" },
                { number: 13, name: "Brian Kiprop", phone: "+254722112233", status: "waiting" }
            ]
        },
        stats: {
            views: 14,
            clicks: { whatsapp: 4, call: 2, email: 1, social: 2, save: 3 },
            referrals: { direct: 11, shared: 3 },
            devices: { mobile: 9, tablet: 2, desktop: 3 }
        },
        leads: []
    };

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return clone(DEFAULT_STATE);
            const parsed = JSON.parse(raw);
            return {
                ...clone(DEFAULT_STATE),
                ...parsed,
                subscription: { ...DEFAULT_STATE.subscription, ...(parsed.subscription || {}) },
                backend: { ...DEFAULT_STATE.backend, ...(parsed.backend || {}) },
                stats: {
                    ...DEFAULT_STATE.stats,
                    ...(parsed.stats || {}),
                    clicks: { ...DEFAULT_STATE.stats.clicks, ...(parsed.stats?.clicks || {}) },
                    referrals: { ...DEFAULT_STATE.stats.referrals, ...(parsed.stats?.referrals || {}) },
                    devices: { ...DEFAULT_STATE.stats.devices, ...(parsed.stats?.devices || {}) }
                }
            };
        } catch {
            return clone(DEFAULT_STATE);
        }
    }

    let state = loadState();
    let toastTimer = null;

    function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function getActiveCard() {
        return state.cards.find((c) => c.id === state.activeCardId) || state.cards[0];
    }

    function showToast(msg) {
        const el = document.getElementById("toast");
        if (!el) return;
        el.textContent = msg;
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatWaDigits(phone) {
        return String(phone || "").replace(/[^\d]/g, "");
    }

    function applyTheme() {
        document.body.classList.toggle("light-theme", state.theme === "dark" ? false : true);
    }

    function toggleTheme() {
        state.theme = state.theme === "dark" ? "light" : "dark";
        saveState();
        applyTheme();
    }

    async function syncLeadToCloud(lead) {
        const { provider, supabaseUrl, supabaseAnonKey } = state.backend;
        if (provider === "supabase" && supabaseUrl && supabaseAnonKey) {
            try {
                await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/leads`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        apikey: supabaseAnonKey,
                        Authorization: `Bearer ${supabaseAnonKey}`
                    },
                    body: JSON.stringify({
                        lead_name: lead.name,
                        lead_phone: lead.phone,
                        note: lead.note,
                        followup_draft: lead.followupDraft
                    })
                });
            } catch {
                // Keep local copy even if offline
            }
        }
        if (state.subscription.webhookUrl) {
            try {
                await fetch(state.subscription.webhookUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(lead)
                });
            } catch {
                // Ignore webhook network errors in offline demo
            }
        }
    }

    window.SmartCardStore = {
        getState: () => state,
        saveState,
        resetState: () => {
            state = clone(DEFAULT_STATE);
            saveState();
        },
        getActiveCard,
        showToast,
        copyText,
        escapeHtml,
        formatWaDigits,
        applyTheme,
        toggleTheme,
        syncLeadToCloud
    };

    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
})();
