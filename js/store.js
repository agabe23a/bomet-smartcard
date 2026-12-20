(() => {
    const STORAGE_KEY = "smartcard_platform_v4";

    const DEFAULT_STATE = {
        theme: "dark",
        lang: "en",
        onboarded: false,
        studioPinHash: "",
        studioPin: "1234",
        superAdminPinHash: "",
        superAdminPin: "9900",
        platformConfig: {
            maintenanceMode: false,
            allowSignups: true,
            globalBanner: ""
        },
        passkeyId: "",
        stkEndpoint: "",
        vault: {
            pinHash: "",
            pin: "2580",
            title: "Private Direct Line & Bank",
            secret: "Direct: +254111302860 • KCB Acc: 1100223344"
        },
        nfcTags: [
            { token: "sc_main_01", label: "Primary NTAG215 Card", revoked: false, createdAt: "2026-12-20T00:00:00Z" }
        ],
        auditLogs: [
            { action: "SmartCard Security Engine initialized", device: "Web", time: "2026-12-20T00:00:00Z" }
        ],
        lentItems: [
            { item: "USB-C Hub", borrower: "Brian K.", due: "Friday 4 PM", returned: false }
        ],
        campusDirectory: [
            { name: "Campus Security Desk", phone: "+254700000911", role: "24/7 Emergency" },
            { name: "Student Health Clinic", phone: "+254700000112", role: "Medical" },
            { name: "ICT & Portal Helpdesk", phone: "+254700000200", role: "Tech Support" }
        ],
        amaQuestions: [],
        tempLinks: [],
        invoiceSeq: 42,
        geoFence: { enabled: false, lat: -0.7813, lng: 35.3416, radiusKm: 2 },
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
                avatar: "profile.jpg",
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
                themePreset: "emerald",
                availability: "hustle",
                privacyMode: false,
                revoked: false,
                lostMode: false,
                lostReward: "KES 1,000 Reward if found — Laptop / ID",
                autoSchedule: false,
                skillSwap: true,
                swapOffer: "Web Design / Tech Help ↔ Photography or Promo",
                changaTitle: "Campus Hackathon Kit Fund",
                changaGoal: 5000,
                changaRaised: 3200,
                timetable: "Mon–Fri: Free 11:00 AM – 1:00 PM • Library Hub",
                mapUrl: "https://maps.google.com/?q=Bomet+University",
                openHour: 8,
                closeHour: 18,
                blockedDates: "Dec 25, Jan 1",
                verifiedDomain: "smartcard.app",
                warrantyBadge: "7-Day Free Revision",
                depositNote: "50% Deposit to Start • 50% on Delivery",
                orderStatus: "Ready for Pickup",
                tipJar: "Buy Me a Chai • Till 543210",
                loyaltyStamps: 2,
                iceInfo: "Blood: O+ | Allergies: None | Next of Kin: +254700112233",
                driverPlate: "KDM 420S • Silver",
                hostInfo: "Check-out: 10:00 AM • Quiet hours 11 PM • Food: Java/Local Grill 200m",
                clubInfo: "Tech & Innovation Club • Weekly Meetup Thu 4 PM",
                projects: [
                    { title: "SmartCard NFC Platform", url: "https://smartcard.agabe4013.workers.dev" },
                    { title: "Campus Queue System", url: "https://github.com/" }
                ],
                flashDeal: { title: "20% Off Student Websites", endsAt: Date.now() + 86400000 },
                socialLinks: {
                    github: "https://github.com/",
                    linkedin: "https://linkedin.com/",
                    instagram: "https://instagram.com/",
                    youtube: "https://youtube.com/"
                },
                marketplace: [
                    { item: "UI/UX Starter Kit", price: "KES 500" },
                    { item: "NFC Blank Card (NTAG215)", price: "KES 350" }
                ],
                mpesa: "Till 543210 • SmartCard Pay",
                eventTitle: "Innovation & Tech Meetup Check-In",
                slots: "Today 4:00 PM, Tomorrow 10:00 AM, Fri 2:00 PM",
                skills: ["Web Dev", "NFC Systems", "UI/UX", "Campus Lead"],
                services: [
                    { name: "SmartCard Setup & Design", price: "KES 1,000" },
                    { name: "Portfolio / Landing Page", price: "KES 5,000" },
                    { name: "1-on-1 Tech Tutoring", price: "KES 800" }
                ],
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
                avatar: "profile.jpg",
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
                skillSwap: false,
                swapOffer: "",
                changaTitle: "Studio Equipment Fund",
                changaGoal: 10000,
                changaRaised: 4500,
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
            paidCount: 2,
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
            const mergedCards = Array.isArray(parsed.cards) && parsed.cards.length
                ? parsed.cards.map((c, idx) => ({
                    ...clone(DEFAULT_STATE.cards[idx] || DEFAULT_STATE.cards[0]),
                    ...c,
                    skills: Array.isArray(c.skills) ? c.skills : clone(DEFAULT_STATE.cards[0].skills),
                    services: Array.isArray(c.services) ? c.services : clone(DEFAULT_STATE.cards[0].services)
                }))
                : clone(DEFAULT_STATE.cards);
            return {
                ...clone(DEFAULT_STATE),
                ...parsed,
                cards: mergedCards,
                vault: { ...DEFAULT_STATE.vault, ...(parsed.vault || {}) },
                geoFence: { ...DEFAULT_STATE.geoFence, ...(parsed.geoFence || {}) },
                amaQuestions: Array.isArray(parsed.amaQuestions) ? parsed.amaQuestions : [],
                tempLinks: Array.isArray(parsed.tempLinks) ? parsed.tempLinks : [],
                platformConfig: { ...DEFAULT_STATE.platformConfig, ...(parsed.platformConfig || {}) },
                lentItems: Array.isArray(parsed.lentItems) ? parsed.lentItems : clone(DEFAULT_STATE.lentItems),
                campusDirectory: Array.isArray(parsed.campusDirectory) ? parsed.campusDirectory : clone(DEFAULT_STATE.campusDirectory),
                nfcTags: Array.isArray(parsed.nfcTags) ? parsed.nfcTags : clone(DEFAULT_STATE.nfcTags),
                auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : clone(DEFAULT_STATE.auditLogs),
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
    const liveChannel = "BroadcastChannel" in window ? new BroadcastChannel("smartcard_live_sync") : null;

    function saveState(broadcast = true) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            if (broadcast && liveChannel) {
                liveChannel.postMessage({ type: "STATE_UPDATED", at: Date.now() });
            }
            return true;
        } catch (err) {
            showToast("Storage full! Try removing large audio or photo.", true);
            return false;
        }
    }

    function logAudit(action) {
        if (!Array.isArray(state.auditLogs)) state.auditLogs = [];
        const device = /Mobi|Android/i.test(navigator.userAgent) ? "Mobile" : "Desktop";
        state.auditLogs.unshift({
            action,
            device,
            time: new Date().toISOString()
        });
        state.auditLogs = state.auditLogs.slice(0, 40);
        saveState(false);
    }

    function getActiveCard() {
        return state.cards.find((c) => c.id === state.activeCardId) || state.cards[0];
    }

    function showToast(msg, isError = false) {
        const el = document.getElementById("toast");
        if (!el) return;
        el.textContent = msg;
        el.classList.toggle("error", Boolean(isError));
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove("show"), isError ? 3400 : 2400);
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
        let cloudError = null;

        if (provider === "supabase" && supabaseUrl && supabaseAnonKey) {
            try {
                const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/leads`, {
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
                if (!res.ok) {
                    cloudError = `Cloud sync failed (HTTP ${res.status}). Saved locally.`;
                }
            } catch {
                cloudError = "Offline or unreachable cloud server. Saved locally.";
            }
        }
        if (state.subscription.webhookUrl) {
            try {
                const res = await fetch(state.subscription.webhookUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(lead)
                });
                if (!res.ok) cloudError = `Webhook returned HTTP ${res.status}.`;
            } catch {
                cloudError = cloudError || "Webhook unreachable. Saved locally.";
            }
        }
        return { ok: !cloudError, error: cloudError };
    }

    function resizeImageToDataUrl(file, maxSize = 256) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.82));
                };
                img.onerror = reject;
                img.src = reader.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async function sha256Hex(text) {
        if (window.crypto?.subtle) {
            const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
            return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
        return String(text);
    }

    async function verifyPin(entered, storedHash, fallbackPlain) {
        if (storedHash) {
            return (await sha256Hex(entered)) === storedHash;
        }
        return entered === fallbackPlain;
    }

    async function syncCardToCloud(card) {
        const { provider, supabaseUrl, supabaseAnonKey } = state.backend;
        if (provider !== "supabase" || !supabaseUrl || !supabaseAnonKey) {
            return { ok: false, error: "Supabase not configured — saved locally." };
        }
        try {
            const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/cards`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Prefer: "resolution=merge-duplicates",
                    apikey: supabaseAnonKey,
                    Authorization: `Bearer ${supabaseAnonKey}`
                },
                body: JSON.stringify({
                    user_id: "00000000-0000-0000-0000-000000000000",
                    handle: card.handle,
                    persona_label: card.persona,
                    full_name: card.name,
                    role: card.role,
                    org_name: card.org,
                    phone: card.phone,
                    email: card.email,
                    bio: card.bio,
                    mode: card.mode,
                    availability: card.availability,
                    privacy_mode: card.privacyMode,
                    revoked: card.revoked,
                    mpesa_info: card.mpesa,
                    event_title: card.eventTitle,
                    extra_config: card
                })
            });
            if (!res.ok) return { ok: false, error: `Cloud card sync HTTP ${res.status}` };
            return { ok: true };
        } catch {
            return { ok: false, error: "Network unreachable — saved locally." };
        }
    }

    async function fetchCardByHandle(handle) {
        const { provider, supabaseUrl, supabaseAnonKey } = state.backend;
        if (provider !== "supabase" || !supabaseUrl || !supabaseAnonKey) return null;
        try {
            const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/cards?handle=eq.${encodeURIComponent(handle)}&limit=1`;
            const res = await fetch(url, {
                headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` }
            });
            if (!res.ok) return null;
            const rows = await res.json();
            if (Array.isArray(rows) && rows[0]?.extra_config) return rows[0].extra_config;
            return null;
        } catch {
            return null;
        }
    }

    async function computeCardHash(card) {
        const hex = await sha256Hex(`${card.handle}|${card.name}|${card.email}|${card.org}`);
        return hex.slice(0, 8);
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
        syncLeadToCloud,
        resizeImageToDataUrl,
        logAudit,
        computeCardHash,
        sha256Hex,
        verifyPin,
        syncCardToCloud,
        fetchCardByHandle,
        exportBackupJson: () => JSON.stringify(state, null, 2),
        importBackupJson: (jsonStr) => {
            const parsed = JSON.parse(jsonStr);
            if (!parsed || !Array.isArray(parsed.cards)) throw new Error("Invalid backup");
            state = parsed;
            saveState();
        },
        onLiveSync: (cb) => {
            if (!liveChannel) return;
            liveChannel.onmessage = () => {
                state = loadState();
                cb();
            };
        }
    };

    window.addEventListener("offline", () => showToast("You are offline — SmartCard cached mode active.", true));
    window.addEventListener("online", () => showToast("Back online!"));

    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
})();
