(() => {
    const S = window.SmartCardStore;

    function render() {
        const state = S.getState();
        const query = (document.getElementById("dirSearch").value || "").toLowerCase();

        document.getElementById("circlesList").innerHTML = state.circles
            .map((c) => `
                <li class="lead-item">
                    <div>
                        <strong>${S.escapeHtml(c.title)} (${S.escapeHtml(c.code)})</strong>
                        <small>Host: ${S.escapeHtml(c.host)} • Members: ${c.members.length}</small>
                    </div>
                    <button type="button" class="mini-btn join-circle-btn" data-id="${S.escapeHtml(c.id)}">Join</button>
                </li>
            `)
            .join("");

        document.querySelectorAll(".join-circle-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const circle = state.circles.find((x) => x.id === btn.dataset.id);
                const activeHandle = S.getActiveCard().handle;
                if (circle && !circle.members.includes(activeHandle)) {
                    circle.members.push(activeHandle);
                    S.saveState();
                    render();
                    S.showToast(`Joined ${circle.title}!`);
                } else {
                    S.showToast("Already in this Circle");
                }
            });
        });

        const activeCards = state.cards.filter((c) => {
            if (c.revoked) return false;
            const hay = `${c.name} ${c.role} ${c.org} ${c.department || ""} ${c.handle}`.toLowerCase();
            return hay.includes(query);
        });

        const mySkills = new Set((S.getActiveCard().skills || []).map((s) => s.toLowerCase()));
        document.getElementById("directoryList").innerHTML = activeCards.length
            ? activeCards.map((c) => {
                const shared = (c.skills || []).filter((sk) => mySkills.has(sk.toLowerCase()));
                const icebreaker = shared.length ? ` • Shared: ${shared.join(", ")}` : "";
                return `
                <li class="lead-item">
                    <div>
                        <strong>${S.escapeHtml(c.name)} <span style="opacity:0.75">(${S.escapeHtml(c.persona)})</span></strong>
                        <small>${S.escapeHtml(c.role)} • ${S.escapeHtml(c.department || c.org)}${S.escapeHtml(icebreaker)}</small>
                    </div>
                    <button type="button" class="mini-btn open-card-btn" data-id="${S.escapeHtml(c.id)}">Open Card</button>
                </li>`;
            }).join("")
            : `<li class="lead-item"><span>No matching team cards found.</span></li>`;

        document.querySelectorAll(".open-card-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.activeCardId = btn.dataset.id;
                S.saveState();
                window.location.href = "index.html";
            });
        });

        // Campus Quick-Help Directory
        document.getElementById("campusHelpList").innerHTML = (state.campusDirectory || [])
            .map((d) => `
                <li class="lead-item">
                    <div>
                        <strong>${S.escapeHtml(d.name)}</strong>
                        <small>${S.escapeHtml(d.role)} • ${S.escapeHtml(d.phone)}</small>
                    </div>
                    <a class="mini-btn" href="tel:${S.escapeHtml(d.phone)}">Call</a>
                </li>`)
            .join("");

        // Group Project Mini-Hub
        const projects = S.getActiveCard().projects || [];
        document.getElementById("projectHubList").innerHTML = projects
            .map((p) => `
                <li class="lead-item">
                    <div><strong>${S.escapeHtml(p.title)}</strong></div>
                    <a class="mini-btn" href="${S.escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">Open</a>
                </li>`)
            .join("");
    }

    function bindEvents() {
        const state = S.getState();
        document.getElementById("themeToggleBtn").addEventListener("click", S.toggleTheme);
        document.getElementById("dirSearch").addEventListener("input", render);

        document.getElementById("circleForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const code = document.getElementById("circleCode").value.trim().toUpperCase();
            const title = document.getElementById("circleTitle").value.trim();
            const existing = state.circles.find((c) => c.code === code);
            const handle = S.getActiveCard().handle;
            if (existing) {
                if (!existing.members.includes(handle)) existing.members.push(handle);
                S.showToast(`Joined existing Circle ${code}`);
            } else {
                state.circles.unshift({ id: `circle_${Date.now()}`, code, title, host: handle, members: [handle] });
                S.showToast(`Created Circle ${code}!`);
            }
            S.saveState();
            e.target.reset();
            render();
        });

        document.getElementById("projectHubForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("projName").value.trim();
            const url = document.getElementById("projUrl").value.trim();
            const card = S.getActiveCard();
            if (!Array.isArray(card.projects)) card.projects = [];
            card.projects.unshift({ title, url });
            S.saveState();
            e.target.reset();
            render();
            S.showToast("Project pinned to Hub!");
        });
    }

    S.applyTheme();
    render();
    bindEvents();
})();
