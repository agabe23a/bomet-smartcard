(() => {
    const S = window.SmartCardStore;
    let mediaRecorder = null;

    function render() {
        const state = S.getState();
        const card = S.getActiveCard();

        document.getElementById("planBadge").textContent = state.subscription.plan.toUpperCase();
        document.querySelectorAll(".mode-option").forEach((b) => b.classList.toggle("active", b.dataset.mode === card.mode));
        document.getElementById("selectAvailability").value = card.availability;

        const privBtn = document.getElementById("togglePrivacyBtn");
        privBtn.textContent = `Privacy Mode: ${card.privacyMode ? "ON" : "OFF"}`;
        privBtn.classList.toggle("active", Boolean(card.privacyMode));

        document.getElementById("inputMpesa").value = card.mpesa || "";
        document.getElementById("inputEventTitle").value = card.eventTitle || "";
        document.getElementById("inputNotices").value = (card.noticeboard || []).join("\n");
        document.getElementById("inputCredentials").value = (card.credentials || []).join(", ");
        document.getElementById("inputSlots").value = card.slots || "";
        document.getElementById("inputReviewUrl").value = card.reviewUrl || "";

        // Analytics
        const clicks = state.stats.clicks;
        const totalClicks = Object.values(clicks).reduce((a, b) => a + b, 0);
        document.getElementById("statViews").textContent = state.stats.views;
        document.getElementById("statClicks").textContent = totalClicks;
        document.getElementById("statReferrals").textContent = state.stats.referrals.shared;

        const maxVal = Math.max(1, ...Object.values(clicks));
        const labels = { whatsapp: "WhatsApp", call: "Phone Call", email: "Email", social: "Social", save: "Save Contact (.vcf)" };
        document.getElementById("analyticsBars").innerHTML = Object.entries(labels)
            .map(([k, lbl]) => {
                const c = clicks[k] || 0;
                return `<div class="bar-item"><div class="bar-meta"><span>${lbl}</span><strong>${c}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round((c / maxVal) * 100)}%"></div></div></div>`;
            })
            .join("");

        const d = state.stats.devices;
        document.getElementById("deviceBreakdown").textContent = `Devices — Phone: ${d.mobile} • Tablet: ${d.tablet} • Laptop: ${d.desktop}`;

        // Queue
        document.getElementById("queueServing").textContent = `#${state.queue.serving}`;
        const waiting = state.queue.tickets.filter((t) => t.status === "waiting");
        document.getElementById("queueWaitingCount").textContent = waiting.length;
        document.getElementById("queueList").innerHTML = waiting.length
            ? waiting.map((t) => `<li class="lead-item"><div><strong>#${t.number} — ${S.escapeHtml(t.name)}</strong><small>Waiting in queue</small></div></li>`).join("")
            : `<li class="lead-item"><span>No visitors waiting right now.</span></li>`;

        // Cards / Personas
        const sel = document.getElementById("cardSelect");
        sel.innerHTML = state.cards.map((c) => `<option value="${S.escapeHtml(c.id)}">${S.escapeHtml(c.persona)}: ${S.escapeHtml(c.name)} ${c.revoked ? "(REVOKED)" : ""}</option>`).join("");
        sel.value = card.id;
        document.getElementById("revokeCardBtn").textContent = card.revoked ? "Restore" : "Revoke";

        document.getElementById("editPersona").value = card.persona || "";
        document.getElementById("editHandle").value = card.handle || "";
        document.getElementById("editName").value = card.name || "";
        document.getElementById("editRole").value = card.role || "";
        document.getElementById("editOrg").value = card.org || "";
        document.getElementById("editDept").value = card.department || "";
        document.getElementById("editPhone").value = card.phone || "";
        document.getElementById("editEmail").value = card.email || "";
        document.getElementById("editBio").value = card.bio || "";

        // CRM & Smart Follow-Up Drafts
        const leadsList = document.getElementById("leadsList");
        leadsList.innerHTML = state.leads.length
            ? state.leads.map((l) => {
                const draft = encodeURIComponent(l.followupDraft || `Hi ${l.name}, great connecting!`);
                const waUrl = l.phone && l.phone !== "-" ? `https://wa.me/${S.formatWaDigits(l.phone)}?text=${draft}` : "#";
                return `<li class="lead-item"><div><strong>${S.escapeHtml(l.name)}</strong><small>${S.escapeHtml(l.phone)} • ${S.escapeHtml(l.note || "")}</small></div>${waUrl !== "#" ? `<a class="mini-btn" href="${waUrl}" target="_blank" rel="noopener noreferrer">Send Follow-Up</a>` : ""}</li>`;
            }).join("")
            : `<li class="lead-item"><span>No leads captured yet.</span></li>`;

        // Premium & Backend
        document.querySelectorAll(".tier-box").forEach((b) => b.classList.toggle("active", b.dataset.plan === state.subscription.plan));
        const wlBtn = document.getElementById("toggleWhiteLabelBtn");
        wlBtn.textContent = `White-Label: ${state.subscription.whiteLabel ? "ON" : "OFF"}`;
        wlBtn.classList.toggle("active", Boolean(state.subscription.whiteLabel));

        const verBtn = document.getElementById("toggleVerifiedBtn");
        verBtn.textContent = `Verified: ${state.subscription.verifiedBadge ? "ON" : "OFF"}`;
        verBtn.classList.toggle("active", Boolean(state.subscription.verifiedBadge));

        document.getElementById("inputWebhook").value = state.subscription.webhookUrl || "";
        document.getElementById("inputSupaUrl").value = state.backend.supabaseUrl || "";
        document.getElementById("inputSupaKey").value = state.backend.supabaseAnonKey || "";

        renderPrintCanvas(card);
    }

    function renderPrintCanvas(card) {
        const canvas = document.getElementById("printCardCanvas");
        const ctx = canvas.getContext("2d");
        const w = canvas.width, h = canvas.height;
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#062412");
        grad.addColorStop(0.6, "#0b5d2a");
        grad.addColorStop(1, "#118c44");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.lineWidth = 3;
        ctx.strokeRect(16, 16, w - 32, h - 32);

        ctx.fillStyle = "#25D366";
        ctx.font = "bold 18px system-ui, sans-serif";
        ctx.fillText(`SMARTCARD • ${(card.persona || "PRO").toUpperCase()}`, 42, 62);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 36px system-ui, sans-serif";
        ctx.fillText(card.name.slice(0, 22), 42, 130);
        ctx.fillStyle = "#d7ffd7";
        ctx.font = "600 18px system-ui, sans-serif";
        ctx.fillText(card.role.slice(0, 40), 42, 168);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = "16px system-ui, sans-serif";
        ctx.fillText(`${card.org} • ${card.handle}`, 42, 206);
        ctx.fillText(card.email, 42, 290);
        ctx.fillText(card.privacyMode ? "Scan QR to connect privately" : card.phone, 42, 322);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(w - 220, 95, 175, 175);
        const qr = new Image();
        qr.crossOrigin = "anonymous";
        qr.onload = () => ctx.drawImage(qr, w - 210, 105, 155, 155);
        qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(window.location.origin + "/index.html")}`;
    }

    function bindEvents() {
        const state = S.getState();
        document.getElementById("themeToggleBtn").addEventListener("click", S.toggleTheme);

        document.querySelectorAll(".mode-option").forEach((btn) => {
            btn.addEventListener("click", () => {
                S.getActiveCard().mode = btn.dataset.mode;
                S.saveState();
                render();
                S.showToast(`Mode set to ${btn.querySelector("strong").textContent}`);
            });
        });

        document.getElementById("selectAvailability").addEventListener("change", (e) => {
            S.getActiveCard().availability = e.target.value;
            S.saveState();
            S.showToast("Availability updated");
        });

        document.getElementById("togglePrivacyBtn").addEventListener("click", () => {
            const c = S.getActiveCard();
            c.privacyMode = !c.privacyMode;
            S.saveState();
            render();
        });

        const bindCardInput = (id, fn) => {
            document.getElementById(id).addEventListener("input", (e) => {
                fn(S.getActiveCard(), e.target.value);
                S.saveState();
            });
        };
        bindCardInput("inputMpesa", (c, v) => { c.mpesa = v; });
        bindCardInput("inputEventTitle", (c, v) => { c.eventTitle = v; });
        bindCardInput("inputNotices", (c, v) => { c.noticeboard = v.split("\n").map((s) => s.trim()).filter(Boolean); });
        bindCardInput("inputCredentials", (c, v) => { c.credentials = v.split(",").map((s) => s.trim()).filter(Boolean); });
        bindCardInput("inputSlots", (c, v) => { c.slots = v; });
        bindCardInput("inputReviewUrl", (c, v) => { c.reviewUrl = v; });

        // Queue
        document.getElementById("nextTicketBtn").addEventListener("click", () => {
            const next = state.queue.tickets.find((t) => t.status === "waiting");
            if (!next) { S.showToast("Queue is empty"); return; }
            next.status = "done";
            state.queue.serving = next.number;
            S.saveState();
            render();
            S.showToast(`Now serving #${next.number}`);
        });

        // Voice Recorder
        document.getElementById("recordVoiceBtn").addEventListener("click", async () => {
            const btn = document.getElementById("recordVoiceBtn");
            if (mediaRecorder && mediaRecorder.state === "recording") { mediaRecorder.stop(); btn.textContent = "Record 10s Mic"; return; }
            if (!navigator.mediaDevices?.getUserMedia) { S.showToast("Mic not supported"); return; }
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const chunks = [];
                mediaRecorder = new MediaRecorder(stream);
                mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
                mediaRecorder.onstop = () => {
                    stream.getTracks().forEach((t) => t.stop());
                    const r = new FileReader();
                    r.onloadend = () => { S.getActiveCard().voiceDataUrl = r.result; S.saveState(); S.showToast("Voice intro saved!"); };
                    r.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
                };
                mediaRecorder.start();
                btn.textContent = "Stop Recording";
                setTimeout(() => { if (mediaRecorder?.state === "recording") { mediaRecorder.stop(); btn.textContent = "Record 10s Mic"; } }, 10000);
            } catch { S.showToast("Mic permission denied"); }
        });

        // Card Switcher & Builder
        document.getElementById("cardSelect").addEventListener("change", (e) => {
            state.activeCardId = e.target.value;
            S.saveState();
            render();
        });

        document.getElementById("newCardBtn").addEventListener("click", () => {
            const id = `card_${Date.now()}`;
            state.cards.push({
                ...S.getActiveCard(),
                id,
                persona: `Persona ${state.cards.length + 1}`,
                handle: `@member${state.cards.length + 1}`,
                revoked: false
            });
            state.activeCardId = id;
            S.saveState();
            render();
            S.showToast("New card created!");
        });

        document.getElementById("revokeCardBtn").addEventListener("click", () => {
            const c = S.getActiveCard();
            c.revoked = !c.revoked;
            S.saveState();
            render();
            S.showToast(c.revoked ? "Card revoked" : "Card restored");
        });

        document.getElementById("cardForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const c = S.getActiveCard();
            c.persona = document.getElementById("editPersona").value.trim();
            c.handle = document.getElementById("editHandle").value.trim();
            c.name = document.getElementById("editName").value.trim();
            c.role = document.getElementById("editRole").value.trim();
            c.org = document.getElementById("editOrg").value.trim();
            c.department = document.getElementById("editDept").value.trim();
            c.phone = document.getElementById("editPhone").value.trim();
            c.email = document.getElementById("editEmail").value.trim();
            c.bio = document.getElementById("editBio").value.trim();
            S.saveState();
            render();
            S.showToast("Card updated!");
        });

        // Analytics & CSV
        document.getElementById("resetStatsBtn").addEventListener("click", () => {
            state.stats = { views: 0, clicks: { whatsapp: 0, call: 0, email: 0, social: 0, save: 0 }, referrals: { direct: 0, shared: 0 }, devices: { mobile: 0, tablet: 0, desktop: 0 } };
            S.saveState();
            render();
        });

        document.getElementById("exportCsvBtn").addEventListener("click", () => {
            if (!state.leads.length) { S.showToast("No leads to export"); return; }
            const rows = [["Name", "Phone", "Note", "FollowUpDraft", "Time"]];
            state.leads.forEach((l) => rows.push([l.name, l.phone, l.note, l.followupDraft, l.time]));
            const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            a.download = "smartcard-leads.csv";
            a.click();
        });

        document.getElementById("downloadPrintCardBtn").addEventListener("click", () => {
            try {
                const a = document.createElement("a");
                a.href = document.getElementById("printCardCanvas").toDataURL("image/png");
                a.download = "smartcard-print.png";
                a.click();
            } catch { S.showToast("QR CORS blocked offline export"); }
        });

        // Monetization & Cloud Backend
        document.querySelectorAll(".tier-box").forEach((box) => {
            box.addEventListener("click", () => {
                state.subscription.plan = box.dataset.plan;
                S.saveState();
                render();
                S.showToast(`Plan switched to ${box.dataset.plan.toUpperCase()}`);
            });
        });

        document.getElementById("toggleWhiteLabelBtn").addEventListener("click", () => {
            state.subscription.whiteLabel = !state.subscription.whiteLabel;
            S.saveState();
            render();
        });

        document.getElementById("toggleVerifiedBtn").addEventListener("click", () => {
            state.subscription.verifiedBadge = !state.subscription.verifiedBadge;
            S.saveState();
            render();
        });

        document.getElementById("inputWebhook").addEventListener("input", (e) => {
            state.subscription.webhookUrl = e.target.value.trim();
            S.saveState();
        });

        const updateSupa = () => {
            state.backend.supabaseUrl = document.getElementById("inputSupaUrl").value.trim();
            state.backend.supabaseAnonKey = document.getElementById("inputSupaKey").value.trim();
            state.backend.provider = state.backend.supabaseUrl && state.backend.supabaseAnonKey ? "supabase" : "local";
            S.saveState();
        };
        document.getElementById("inputSupaUrl").addEventListener("input", updateSupa);
        document.getElementById("inputSupaKey").addEventListener("input", updateSupa);
    }

    S.applyTheme();
    render();
    bindEvents();
})();
