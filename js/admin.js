(() => {
    const S = window.SmartCardStore;

    function render() {
        const state = S.getState();
        const cfg = state.platformConfig || {};

        const activeCount = state.cards.filter((c) => !c.revoked).length;
        document.getElementById("admTotalCards").textContent = state.cards.length;
        document.getElementById("admActiveCards").textContent = activeCount;
        document.getElementById("admViews").textContent = state.stats.views;
        document.getElementById("admLeads").textContent = state.leads.length;

        const activeTags = (state.nfcTags || []).filter((t) => !t.revoked).length;
        const reports = (state.auditLogs || []).filter((a) => a.action.toLowerCase().includes("report") || a.action.toLowerCase().includes("flagged")).length;
        document.getElementById("admExtraTelemetry").textContent =
            `Active NFC Tags: ${activeTags} • Circles: ${state.circles.length} • Paid Conversions: ${state.stats.paidCount || 0} • Abuse Reports: ${reports}`;

        const maintBtn = document.getElementById("toggleMaintBtn");
        maintBtn.textContent = `Maintenance: ${cfg.maintenanceMode ? "ON" : "OFF"}`;
        maintBtn.classList.toggle("active", Boolean(cfg.maintenanceMode));

        const sigBtn = document.getElementById("toggleSignupsBtn");
        sigBtn.textContent = `Signups: ${cfg.allowSignups !== false ? "ON" : "OFF"}`;
        sigBtn.classList.toggle("active", cfg.allowSignups !== false);

        document.getElementById("inputGlobalBanner").value = cfg.globalBanner || "";

        // Manage All Cards
        const q = (document.getElementById("admCardSearch").value || "").toLowerCase();
        const filtered = state.cards.filter((c) => `${c.name} ${c.handle} ${c.org}`.toLowerCase().includes(q));
        document.getElementById("admCardsList").innerHTML = filtered.length
            ? filtered.map((c) => `
                <li class="lead-item">
                    <div>
                        <strong>${S.escapeHtml(c.name)} (${S.escapeHtml(c.handle)}) ${c.revoked ? '<span class="tag pro">SUSPENDED</span>' : ""}</strong>
                        <small>${S.escapeHtml(c.role)} • ${S.escapeHtml(c.org)} • Mode: ${S.escapeHtml(c.mode)}</small>
                    </div>
                    <div style="display:flex; gap:6px;">
                        <button type="button" class="mini-btn adm-toggle-btn" data-id="${S.escapeHtml(c.id)}">${c.revoked ? "Restore" : "Suspend"}</button>
                        <button type="button" class="mini-btn adm-del-btn" data-id="${S.escapeHtml(c.id)}">Delete</button>
                    </div>
                </li>`)
            .join("")
            : `<li class="lead-item"><span>No cards match your search.</span></li>`;

        document.querySelectorAll(".adm-toggle-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const c = state.cards.find((x) => x.id === btn.dataset.id);
                if (!c) return;
                c.revoked = !c.revoked;
                S.logAudit(`Super Admin ${c.revoked ? "suspended" : "restored"} card ${c.handle}`);
                S.saveState();
                render();
                S.showToast(c.revoked ? `Suspended ${c.handle}` : `Restored ${c.handle}`);
            });
        });

        document.querySelectorAll(".adm-del-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (state.cards.length <= 1) {
                    S.showToast("Cannot delete the last remaining card.", true);
                    return;
                }
                const target = state.cards.find((x) => x.id === btn.dataset.id);
                state.cards = state.cards.filter((x) => x.id !== btn.dataset.id);
                if (state.activeCardId === btn.dataset.id) state.activeCardId = state.cards[0].id;
                S.logAudit(`Super Admin deleted card ${target?.handle || btn.dataset.id}`);
                S.saveState();
                render();
                S.showToast("Card deleted.");
            });
        });

        // Audit Log
        document.getElementById("admAuditList").innerHTML = (state.auditLogs || [])
            .map((a) => `
                <li class="lead-item">
                    <div>
                        <strong>${S.escapeHtml(a.action)}</strong>
                        <small>${S.escapeHtml(a.device)} • ${new Date(a.time).toLocaleString()}</small>
                    </div>
                </li>`)
            .join("");
    }

    function bindEvents() {
        const state = S.getState();
        document.getElementById("themeToggleBtn").addEventListener("click", S.toggleTheme);

        document.getElementById("lockAdminBtn").addEventListener("click", () => {
            sessionStorage.removeItem("smartcard_super_admin");
            window.location.reload();
        });

        document.getElementById("toggleMaintBtn").addEventListener("click", () => {
            state.platformConfig.maintenanceMode = !state.platformConfig.maintenanceMode;
            S.logAudit(`Super Admin set Maintenance Mode: ${state.platformConfig.maintenanceMode ? "ON" : "OFF"}`);
            S.saveState();
            render();
        });

        document.getElementById("toggleSignupsBtn").addEventListener("click", () => {
            state.platformConfig.allowSignups = state.platformConfig.allowSignups === false;
            S.logAudit(`Super Admin set Public Signups: ${state.platformConfig.allowSignups ? "ON" : "OFF"}`);
            S.saveState();
            render();
        });

        document.getElementById("inputGlobalBanner").addEventListener("input", (e) => {
            state.platformConfig.globalBanner = e.target.value;
            S.saveState();
        });

        document.getElementById("inputNewAdminPin").addEventListener("change", async (e) => {
            const v = e.target.value.trim();
            if (v.length < 4) { S.showToast("Passcode must be at least 4 characters.", true); return; }
            state.superAdminPin = v;
            state.superAdminPinHash = await S.sha256Hex(v);
            S.logAudit("Super Admin updated Master Passcode");
            S.saveState();
            e.target.value = "";
            S.showToast("Master Passcode updated!");
        });

        document.getElementById("admBackupBtn").addEventListener("click", () => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([S.exportBackupJson()], { type: "application/json" }));
            a.download = `smartcard-system-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            S.showToast("System backup exported!");
        });

        document.getElementById("admCardSearch").addEventListener("input", render);

        document.getElementById("clearAuditBtn").addEventListener("click", () => {
            state.auditLogs = [{ action: "Audit log cleared by Super Admin", device: "Admin", time: new Date().toISOString() }];
            S.saveState();
            render();
        });
    }

    // Super Admin Master Passcode Gate
    const state = S.getState();
    if (sessionStorage.getItem("smartcard_super_admin") !== "1") {
        const modal = document.getElementById("adminPinModal");
        modal.hidden = false;
        document.getElementById("adminPinForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const entered = document.getElementById("adminPinInput").value.trim();
            const ok = await S.verifyPin(entered, state.superAdminPinHash, state.superAdminPin || "9900");
            if (ok) {
                sessionStorage.setItem("smartcard_super_admin", "1");
                modal.hidden = true;
                S.logAudit("Super Admin authenticated");
                S.showToast("Super Admin unlocked");
            } else {
                S.showToast("Invalid Master Passcode.", true);
            }
        });
    }

    S.applyTheme();
    render();
    bindEvents();
})();
