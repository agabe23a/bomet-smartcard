(() => {
    const S = window.SmartCardStore;
    const I18N = {
        en: {
            whatsapp: "WhatsApp Me", call: "Call Me", email: "Send Email",
            save: "Save My Contact (.vcf)", exchange: "Share Your Contact Back",
            copy: "Copy Number", wifi: "Guest Wi-Fi", voice: "Voice Intro",
            slotsHeading: "Book a Quick Slot", docsHeading: "Documents & Links",
            noticeHeading: "Live Updates & Offers",
            privacyText: "Event Privacy Mode active — direct number hidden",
            avail: { available: "Available", meeting: "In a Meeting", class: "In Class / Busy", text: "Text / WhatsApp Only" }
        },
        sw: {
            whatsapp: "Nitumie WhatsApp", call: "Nipigie Simu", email: "Tuma Barua Pepe",
            save: "Hifadhi Namba (.vcf)", exchange: "Shiriki Mawasiliano Yako",
            copy: "Nakili Namba", wifi: "Wi-Fi ya Wageni", voice: "Sauti Fupi",
            slotsHeading: "Chagua Muda wa Mazungumzo", docsHeading: "Nyaraka & Viungo",
            noticeHeading: "Taarifa & Ofa Mpya",
            privacyText: "Hali ya Faragha imewashwa — namba imefichwa",
            avail: { available: "Napatikana", meeting: "Niko Kikaoni", class: "Darasa / Shughuli", text: "WhatsApp Tu" }
        },
        fr: {
            whatsapp: "Écrire sur WhatsApp", call: "Appeler", email: "Envoyer un Email",
            save: "Enregistrer (.vcf)", exchange: "Partager Votre Contact",
            copy: "Copier Numéro", wifi: "Wi-Fi Invité", voice: "Intro Vocale",
            slotsHeading: "Réserver un Créneau", docsHeading: "Documents & Liens",
            noticeHeading: "Actualités & Offres",
            privacyText: "Mode Confidentialité actif — numéro masqué",
            avail: { available: "Disponible", meeting: "En Réunion", class: "En Cours / Occupé", text: "WhatsApp Seulement" }
        }
    };

    let activeAudio = null;

    function renderLanguage() {
        const state = S.getState();
        const dict = I18N[state.lang] || I18N.en;
        document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === state.lang));
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
        });
        document.getElementById("voiceBtnLabel").textContent = dict.voice;
        document.getElementById("slotsHeading").textContent = dict.slotsHeading;
        document.getElementById("docsHeading").textContent = dict.docsHeading;
        document.getElementById("privacyText").textContent = dict.privacyText;
    }

    function renderCard() {
        const state = S.getState();
        const card = S.getActiveCard();
        const dict = I18N[state.lang] || I18N.en;

        // Persona Switcher ("Switch Hat")
        document.getElementById("personaBar").innerHTML = state.cards
            .filter((c) => !c.revoked)
            .map((c) => `<button type="button" class="persona-chip ${c.id === card.id ? "active" : ""}" data-card-id="${S.escapeHtml(c.id)}">${S.escapeHtml(c.persona || c.name)}</button>`)
            .join("");

        document.querySelectorAll(".persona-chip").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.activeCardId = btn.dataset.cardId;
                S.saveState();
                renderCard();
            });
        });

        document.getElementById("cardName").textContent = card.name;
        document.getElementById("cardRole").textContent = card.role;
        document.getElementById("cardHandle").textContent = card.handle;
        document.getElementById("cardOrgName").textContent = card.org;
        document.getElementById("cardBio").textContent = card.bio;
        document.getElementById("verifiedBadge").hidden = !state.subscription.verifiedBadge;
        document.getElementById("whiteLabelFooter").hidden = Boolean(state.subscription.whiteLabel);

        // Availability
        document.getElementById("availabilityText").textContent = dict.avail[card.availability] || dict.avail.available;
        const dot = document.getElementById("availabilityDot");
        dot.className = "pulse";
        if (card.availability === "class") dot.classList.add("busy");
        if (card.availability === "meeting" || card.availability === "text") dot.classList.add("away");

        // Privacy Mode
        const priv = Boolean(card.privacyMode);
        document.getElementById("privacyBadge").hidden = !priv;
        document.getElementById("btnCall").hidden = priv;
        document.getElementById("copyPhoneBtn").hidden = priv;

        // Links
        const waMsg = encodeURIComponent(`Hi ${card.name}, I connected via your SmartCard!`);
        document.getElementById("btnWhatsapp").href = `https://wa.me/${S.formatWaDigits(card.phone)}?text=${waMsg}`;
        document.getElementById("btnCall").href = `tel:${card.phone}`;
        document.getElementById("btnEmail").href = `mailto:${card.email}`;

        // Credentials
        document.getElementById("credRow").innerHTML = (card.credentials || [])
            .map((cr) => `<span class="cred-badge">✓ ${S.escapeHtml(cr)}</span>`)
            .join("");

        // Mode Badge & Panel (Networking / Business / Event / Digital Queue)
        const modeLabels = { networking: "Networking", business: "Business & Pay", event: "Event Check-In", queue: "Queue Mode" };
        document.getElementById("activeModeBadge").textContent = modeLabels[card.mode] || "Networking";
        const panel = document.getElementById("modePanel");
        panel.className = "mode-panel";
        panel.innerHTML = "";

        if (card.mode === "business") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">Business &amp; Instant Pay</div>
                <div class="mode-panel-row">
                    <span>${S.escapeHtml(card.mpesa)}</span>
                    <button type="button" class="mini-btn" id="copyMpesaBtn">Copy</button>
                </div>`;
            document.getElementById("copyMpesaBtn").addEventListener("click", async () => {
                await S.copyText(card.mpesa);
                S.showToast("Payment details copied!");
            });
        } else if (card.mode === "event") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">Live Event / Check-In</div>
                <div class="mode-panel-row">
                    <span>${S.escapeHtml(card.eventTitle)}</span>
                    <button type="button" class="mini-btn" id="quickCheckinBtn">Check In</button>
                </div>`;
            document.getElementById("quickCheckinBtn").addEventListener("click", () => {
                document.getElementById("leadNote").value = `Checked in: ${card.eventTitle}`;
                document.getElementById("exchangeModal").hidden = false;
            });
        } else if (card.mode === "queue") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">Digital Queue Ticket</div>
                <div class="mode-panel-row">
                    <span>Now Serving: <strong>#${state.queue.serving}</strong> • Next: <strong>#${state.queue.nextNumber}</strong></span>
                    <button type="button" class="mini-btn" id="takeTicketBtn">Take Ticket</button>
                </div>`;
            document.getElementById("takeTicketBtn").addEventListener("click", () => {
                const ticketNum = state.queue.nextNumber++;
                state.queue.tickets.push({ number: ticketNum, name: "Walk-in Visitor", phone: "", status: "waiting" });
                S.saveState();
                renderCard();
                S.showToast(`Your Queue Ticket is #${ticketNum}!`);
            });
        }

        // Noticeboard
        const notices = (card.noticeboard || []).filter(Boolean);
        document.getElementById("noticePanel").hidden = notices.length === 0;
        document.getElementById("noticeList").innerHTML = notices.map((n) => `<li>${S.escapeHtml(n)}</li>`).join("");

        // Slots
        const slots = (card.slots || "").split(",").map((s) => s.trim()).filter(Boolean);
        document.getElementById("slotsPanel").hidden = slots.length === 0;
        document.getElementById("slotsChips").innerHTML = slots
            .map((slot) => {
                const msg = encodeURIComponent(`Hi ${card.name}, I'd like to book slot: ${slot}`);
                return `<a class="chip-btn" href="https://wa.me/${S.formatWaDigits(card.phone)}?text=${msg}" target="_blank" rel="noopener noreferrer">${S.escapeHtml(slot)}</a>`;
            })
            .join("");

        // Docs
        const docs = (card.docs || []).filter((d) => d.label && d.url);
        document.getElementById("docsPanel").hidden = docs.length === 0;
        document.getElementById("docsChips").innerHTML = docs
            .map((d) => `<a class="chip-btn" href="${S.escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer">${S.escapeHtml(d.label)}</a>`)
            .join("");

        renderLanguage();
    }

    function buildVcfString(card) {
        const parts = card.name.trim().split(/\s+/);
        const last = parts.length > 1 ? parts.slice(1).join(" ") : "";
        const first = parts[0] || card.name;
        const lines = [
            "BEGIN:VCARD", "VERSION:3.0",
            `N:${last};${first};;;`, `FN:${card.name}`,
            `EMAIL:${card.email}`, `ORG:${card.org}`, `TITLE:${card.role}`
        ];
        if (!card.privacyMode) lines.push(`TEL;TYPE=CELL:${card.phone}`);
        lines.push("END:VCARD");
        return lines.join("\r\n");
    }

    function bindEvents() {
        const state = S.getState();
        document.getElementById("themeToggleBtn").addEventListener("click", S.toggleTheme);

        document.querySelectorAll(".lang-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.lang = btn.dataset.lang;
                S.saveState();
                renderCard();
            });
        });

        document.querySelectorAll("[data-track]").forEach((el) => {
            el.addEventListener("click", () => {
                const k = el.dataset.track;
                state.stats.clicks[k] = (state.stats.clicks[k] || 0) + 1;
                S.saveState();
            });
        });

        document.getElementById("playVoiceBtn").addEventListener("click", () => {
            const card = S.getActiveCard();
            if (card.voiceDataUrl) {
                if (activeAudio) { activeAudio.pause(); activeAudio = null; return; }
                activeAudio = new Audio(card.voiceDataUrl);
                activeAudio.onended = () => { activeAudio = null; };
                activeAudio.play().catch(() => S.showToast("Could not play audio"));
                S.showToast("Playing voice intro...");
            } else if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(`Hi, I'm ${card.name}, ${card.role} at ${card.org}. Thanks for tapping my SmartCard!`);
                window.speechSynthesis.speak(u);
                S.showToast("Playing voice intro...");
            }
        });

        document.getElementById("btnSaveVcf").addEventListener("click", () => {
            const card = S.getActiveCard();
            const blob = new Blob([buildVcfString(card)], { type: "text/vcard;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${card.handle.replace(/[^a-z0-9]/gi, "") || "contact"}.vcf`;
            a.click();
            URL.revokeObjectURL(url);
            S.showToast("Contact (.vcf) downloaded!");
        });

        document.getElementById("copyPhoneBtn").addEventListener("click", async () => {
            await S.copyText(S.getActiveCard().phone);
            S.showToast("Phone number copied!");
        });

        document.getElementById("shareReferralBtn").addEventListener("click", async () => {
            const card = S.getActiveCard();
            const refUrl = `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(card.handle)}`;
            if (navigator.share) {
                try { await navigator.share({ title: `${card.name} | SmartCard`, url: refUrl }); return; } catch {}
            }
            await S.copyText(refUrl);
            S.showToast("Referral link copied!");
        });

        // Exchange Modal + Smart Follow-up Draft
        document.getElementById("openExchangeBtn").addEventListener("click", () => {
            document.getElementById("exchangeModal").hidden = false;
        });

        document.getElementById("exchangeForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("leadName").value.trim();
            const phone = document.getElementById("leadPhone").value.trim();
            const note = document.getElementById("leadNote").value.trim();
            const card = S.getActiveCard();
            const followupDraft = `Hi ${name}! Great connecting with you${note ? ` (${note})` : ""}. Here is my SmartCard if you need anything — ${card.name}.`;
            const lead = { name, phone, note, followupDraft, time: new Date().toISOString() };
            state.leads.unshift(lead);
            S.saveState();
            await S.syncLeadToCloud(lead);
            e.target.reset();
            document.getElementById("exchangeModal").hidden = true;
            S.showToast("Saved! Smart follow-up drafted in Studio.");
        });

        // Review Router
        document.getElementById("openReviewBtn").addEventListener("click", () => {
            document.getElementById("privateFeedbackForm").hidden = true;
            document.getElementById("reviewModal").hidden = false;
        });

        document.querySelectorAll(".review-star").forEach((btn) => {
            btn.addEventListener("click", () => {
                const stars = Number(btn.dataset.stars);
                if (stars === 5) {
                    const url = S.getActiveCard().reviewUrl || "https://google.com";
                    window.open(url, "_blank", "noopener,noreferrer");
                    document.getElementById("reviewModal").hidden = true;
                    S.showToast("Thank you! Opening public reviews.");
                } else {
                    document.getElementById("privateFeedbackForm").hidden = false;
                }
            });
        });

        document.getElementById("privateFeedbackForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const txt = document.getElementById("feedbackText").value.trim();
            if (txt) {
                state.leads.unshift({ name: "Private Feedback", phone: "-", note: txt, followupDraft: "", time: new Date().toISOString() });
                S.saveState();
            }
            e.target.reset();
            document.getElementById("reviewModal").hidden = true;
            S.showToast("Private feedback sent to owner.");
        });

        // QR Modal (Online URL vs Offline vCard QR)
        const setQrMode = (offline) => {
            const card = S.getActiveCard();
            const data = offline ? buildVcfString(card) : window.location.href;
            document.getElementById("qrImage").src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(data)}`;
            document.getElementById("qrUrlText").textContent = offline ? "Offline vCard QR (Works with zero internet)" : window.location.href;
        };

        document.getElementById("openQrBtn").addEventListener("click", () => {
            setQrMode(false);
            document.getElementById("qrModal").hidden = false;
        });
        document.getElementById("qrModeLinkBtn").addEventListener("click", () => setQrMode(false));
        document.getElementById("qrModeOfflineBtn").addEventListener("click", () => setQrMode(true));

        document.querySelectorAll("[data-close]").forEach((b) => {
            b.addEventListener("click", () => { document.getElementById(b.dataset.close).hidden = true; });
        });
    }

    // Track referral & view
    const state = S.getState();
    const params = new URLSearchParams(window.location.search);
    if (params.get("ref")) state.stats.referrals.shared += 1;
    else state.stats.referrals.direct += 1;
    state.stats.views += 1;
    if (window.innerWidth < 640) state.stats.devices.mobile += 1;
    else if (window.innerWidth < 1024) state.stats.devices.tablet += 1;
    else state.stats.devices.desktop += 1;
    S.saveState();

    S.applyTheme();
    renderCard();
    bindEvents();
})();
