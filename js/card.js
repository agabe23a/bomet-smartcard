(() => {
    const S = window.SmartCardStore;
    const I18N = {
        en: {
            navCard: "Card", navCircles: "Circles & Team", navWifi: "Wi-Fi Pass", navStudio: "Studio", createCard: "+ Create Card",
            whatsapp: "WhatsApp Me", call: "Call Me", email: "Send Email",
            save: "Save My Contact (.vcf)", exchange: "Share Your Contact Back",
            copy: "Copy Number", wifi: "Guest Wi-Fi", refer: "Refer & Share", review: "Rate / Review", vaultBtn: "🔒 Unlock Private Vault",
            voice: "Voice Intro", footer: "Powered by SmartCard • Works Offline",
            slotsHeading: "Book a Quick Slot", docsHeading: "Documents & Links",
            noticeHeading: "Live Updates & Offers", servicesHeading: "Hustle & Services Menu",
            privacyText: "Event Privacy Mode active — direct number hidden",
            modeBizTitle: "Business & Instant Pay", modeEventTitle: "Live Event / Check-In", modeQueueTitle: "Digital Queue Ticket",
            btnCopy: "Copy", btnCheckIn: "Check In", btnTakeTicket: "Take Ticket",
            modes: { networking: "Networking", business: "Business & Pay", event: "Event Check-In", queue: "Queue Mode" },
            avail: { available: "Available", hustle: "Open for Gigs / Hustle", meeting: "In a Meeting", class: "In Lectures / Busy", text: "Text / WhatsApp Only" }
        },
        sw: {
            navCard: "Kadi", navCircles: "Vikundi & Timu", navWifi: "Pasi ya Wi-Fi", navStudio: "Studio", createCard: "+ Unda Kadi",
            whatsapp: "Nitumie WhatsApp", call: "Nipigie Simu", email: "Tuma Barua Pepe",
            save: "Hifadhi Namba (.vcf)", exchange: "Shiriki Mawasiliano Yako",
            copy: "Nakili Namba", wifi: "Wi-Fi ya Wageni", refer: "Alika & Shiriki", review: "Toa Maoni", vaultBtn: "🔒 Fungua Siri (Vault)",
            voice: "Sauti Fupi", footer: "Inaendeshwa na SmartCard • Inafanya Kazi Offline",
            slotsHeading: "Chagua Muda wa Mazungumzo", docsHeading: "Nyaraka & Viungo",
            noticeHeading: "Taarifa & Ofa Mpya", servicesHeading: "Huduma & Bei",
            privacyText: "Hali ya Faragha imewashwa — namba imefichwa",
            modeBizTitle: "Biashara & Malipo ya Papo Hapo", modeEventTitle: "Tukio / Usajili", modeQueueTitle: "Tiketi ya Foleni",
            btnCopy: "Nakili", btnCheckIn: "Jisajili", btnTakeTicket: "Chukua Tiketi",
            modes: { networking: "Mtandao", business: "Biashara & Malipo", event: "Usajili wa Tukio", queue: "Hali ya Foleni" },
            avail: { available: "Napatikana", hustle: "Niko Tayari kwa Kazi", meeting: "Niko Kikaoni", class: "Darasa / Shughuli", text: "WhatsApp Tu" }
        },
        fr: {
            navCard: "Carte", navCircles: "Cercles & Équipe", navWifi: "Pass Wi-Fi", navStudio: "Studio", createCard: "+ Créer Carte",
            whatsapp: "Écrire sur WhatsApp", call: "Appeler", email: "Envoyer un Email",
            save: "Enregistrer (.vcf)", exchange: "Partager Votre Contact",
            copy: "Copier Numéro", wifi: "Wi-Fi Invité", refer: "Parrainer & Partager", review: "Noter / Avis", vaultBtn: "🔒 Coffre Privé",
            voice: "Intro Vocale", footer: "Propulsé par SmartCard • Mode Hors-Ligne",
            slotsHeading: "Réserver un Créneau", docsHeading: "Documents & Liens",
            noticeHeading: "Actualités & Offres", servicesHeading: "Services & Tarifs",
            privacyText: "Mode Confidentialité actif — numéro masqué",
            modeBizTitle: "Business & Paiement Instantané", modeEventTitle: "Événement / Check-In", modeQueueTitle: "File d'Attente Numérique",
            btnCopy: "Copier", btnCheckIn: "S'enregistrer", btnTakeTicket: "Prendre Ticket",
            modes: { networking: "Réseau", business: "Business & Pay", event: "Check-In Événement", queue: "File d'Attente" },
            avail: { available: "Disponible", hustle: "Dispo pour Projets", meeting: "En Réunion", class: "En Cours / Occupé", text: "WhatsApp Seulement" }
        }
    };

    let activeAudio = null;

    function renderLanguage() {
        const state = S.getState();
        const dict = I18N[state.lang] || I18N.en;
        document.documentElement.lang = state.lang;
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

        document.getElementById("cardAvatar").src = card.avatar || "profile.jpg";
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

        // Credentials & Youth Skills
        document.getElementById("credRow").innerHTML = (card.credentials || [])
            .map((cr) => `<span class="cred-badge">✓ ${S.escapeHtml(cr)}</span>`)
            .join("");

        document.getElementById("skillsRow").innerHTML = (card.skills || [])
            .map((sk) => `<span class="skill-tag">#${S.escapeHtml(sk)}</span>`)
            .join("");

        // Mode Badge & Panel (Networking / Business / Event / Digital Queue)
        document.getElementById("activeModeBadge").textContent = (dict.modes && dict.modes[card.mode]) || "Networking";
        const panel = document.getElementById("modePanel");
        panel.className = "mode-panel";
        panel.innerHTML = "";

        if (card.mode === "business") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">${dict.modeBizTitle}</div>
                <div class="mode-panel-row">
                    <span>${S.escapeHtml(card.mpesa)}</span>
                    <div style="display:flex; gap:6px;">
                        <button type="button" class="mini-btn" id="copyMpesaBtn">${dict.btnCopy}</button>
                        <button type="button" class="mini-btn" id="openPayBtn">Pay</button>
                    </div>
                </div>`;
            document.getElementById("copyMpesaBtn").addEventListener("click", async () => {
                await S.copyText(card.mpesa);
                S.showToast("Payment details copied!");
            });
            document.getElementById("openPayBtn").addEventListener("click", () => {
                document.getElementById("payTargetInfo").textContent = card.mpesa;
                document.getElementById("payModal").hidden = false;
            });
        } else if (card.mode === "event") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">${dict.modeEventTitle}</div>
                <div class="mode-panel-row">
                    <span>${S.escapeHtml(card.eventTitle)}</span>
                    <button type="button" class="mini-btn" id="quickCheckinBtn">${dict.btnCheckIn}</button>
                </div>`;
            document.getElementById("quickCheckinBtn").addEventListener("click", () => {
                document.getElementById("leadNote").value = `Checked in: ${card.eventTitle}`;
                document.getElementById("exchangeModal").hidden = false;
            });
        } else if (card.mode === "queue") {
            panel.classList.add("visible");
            panel.innerHTML = `
                <div class="mode-panel-title">${dict.modeQueueTitle}</div>
                <div class="mode-panel-row">
                    <span>#${state.queue.serving} → #${state.queue.nextNumber}</span>
                    <button type="button" class="mini-btn" id="takeTicketBtn">${dict.btnTakeTicket}</button>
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

        // Youth Hustle Services Menu
        const services = (card.services || []).filter((sv) => sv.name);
        document.getElementById("servicesPanel").hidden = services.length === 0;
        document.getElementById("servicesList").innerHTML = services
            .map((sv) => {
                const msg = encodeURIComponent(`Hi ${card.name}, I'm interested in: ${sv.name} (${sv.price})`);
                return `<a class="service-item" href="https://wa.me/${S.formatWaDigits(card.phone)}?text=${msg}" target="_blank" rel="noopener noreferrer">
                    <span>${S.escapeHtml(sv.name)}</span>
                    <span class="service-price">${S.escapeHtml(sv.price || "Ask")}</span>
                </a>`;
            })
            .join("");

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
            try {
                await S.copyText(S.getActiveCard().phone);
                S.showToast("Phone number copied!");
            } catch {
                S.showToast("Clipboard blocked — copy manually from profile.", true);
            }
        });

        document.getElementById("shareReferralBtn").addEventListener("click", async () => {
            const card = S.getActiveCard();
            const refUrl = `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(card.handle)}`;
            if (navigator.share) {
                try {
                    await navigator.share({ title: `${card.name} | SmartCard`, url: refUrl });
                    return;
                } catch (err) {
                    if (err && err.name === "AbortError") return;
                }
            }
            try {
                await S.copyText(refUrl);
                S.showToast("Referral link copied!");
            } catch {
                S.showToast("Could not copy referral link.", true);
            }
        });

        // Exchange Modal + Smart Follow-up Draft
        document.getElementById("openExchangeBtn").addEventListener("click", () => {
            document.getElementById("exchangeModal").hidden = false;
        });

        document.getElementById("exchangeForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (document.getElementById("leadHoneypot").value) return;
            const lastSubmit = Number(sessionStorage.getItem("sc_last_lead") || 0);
            if (Date.now() - lastSubmit < 15000) {
                S.showToast("Please wait a few seconds before submitting again.", true);
                return;
            }
            const name = document.getElementById("leadName").value.trim();
            const phone = document.getElementById("leadPhone").value.trim();
            const note = document.getElementById("leadNote").value.trim();
            if (name.length < 2 || phone.length < 7) {
                S.showToast("Please enter a valid name and phone number.", true);
                return;
            }
            const card = S.getActiveCard();
            const followupDraft = `Hi ${name}! Great connecting with you${note ? ` (${note})` : ""}. Here is my SmartCard if you need anything — ${card.name}.`;
            const lead = { name, phone, note, followupDraft, time: new Date().toISOString() };
            state.leads.unshift(lead);
            sessionStorage.setItem("sc_last_lead", String(Date.now()));
            S.saveState();
            const syncRes = await S.syncLeadToCloud(lead);
            e.target.reset();
            document.getElementById("exchangeModal").hidden = true;
            if (syncRes && !syncRes.ok) {
                S.showToast(syncRes.error, true);
            } else {
                S.showToast("Saved! Smart follow-up drafted in Studio.");
            }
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
            const img = document.getElementById("qrImage");
            const errEl = document.getElementById("qrErrorMsg");
            img.hidden = false;
            errEl.hidden = true;
            img.onerror = () => {
                img.hidden = true;
                errEl.hidden = false;
                S.showToast("Failed to load QR image — check connection.", true);
            };
            img.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(data)}`;
            document.getElementById("qrUrlText").textContent = offline ? "Offline vCard QR (Works with zero internet)" : window.location.href;
        };

        document.getElementById("openQrBtn").addEventListener("click", () => {
            setQrMode(false);
            document.getElementById("qrModal").hidden = false;
        });
        document.getElementById("qrModeLinkBtn").addEventListener("click", () => setQrMode(false));
        document.getElementById("qrModeOfflineBtn").addEventListener("click", () => setQrMode(true));

        document.getElementById("openOnboardingBtn").addEventListener("click", () => {
            document.getElementById("onboardingModal").hidden = false;
        });

        document.getElementById("onboardingForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("obName").value.trim();
            let handle = document.getElementById("obHandle").value.trim();
            if (!handle.startsWith("@")) handle = `@${handle}`;
            const role = document.getElementById("obRole").value.trim();
            const org = document.getElementById("obOrg").value.trim() || "Independent";
            const phone = document.getElementById("obPhone").value.trim();
            const email = document.getElementById("obEmail").value.trim();
            const file = document.getElementById("obAvatarFile").files[0];

            let avatar = "profile.jpg";
            if (file) {
                try {
                    avatar = await S.resizeImageToDataUrl(file, 256);
                } catch {
                    S.showToast("Could not process image file — using default avatar.", true);
                }
            }

            const newId = `card_${Date.now()}`;
            state.cards.unshift({
                ...S.getActiveCard(),
                id: newId,
                persona: "Primary",
                avatar,
                name: name.toUpperCase(),
                handle,
                role,
                org,
                phone,
                email,
                bio: `Connect with ${name} via SmartCard.`,
                revoked: false
            });
            state.activeCardId = newId;
            state.onboarded = true;
            S.saveState();
            e.target.reset();
            document.getElementById("onboardingModal").hidden = true;
            renderCard();
            S.showToast("Your SmartCard is live!");
        });

        document.getElementById("openVaultBtn").addEventListener("click", () => {
            document.getElementById("vaultRevealBox").className = "mode-panel";
            document.getElementById("vaultRevealBox").innerHTML = "";
            document.getElementById("vaultModal").hidden = false;
        });

        document.getElementById("vaultForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const entered = document.getElementById("vaultPinInput").value.trim();
            if (entered === (state.vault?.pin || "2580")) {
                const box = document.getElementById("vaultRevealBox");
                box.classList.add("visible");
                box.innerHTML = `<div class="mode-panel-title">${S.escapeHtml(state.vault.title)}</div><p style="font-size:13px;">${S.escapeHtml(state.vault.secret)}</p>`;
                S.logAudit("Visitor unlocked Private Vault");
                S.showToast("Vault unlocked!");
            } else {
                S.showToast("Invalid Vault PIN.", true);
            }
        });

        document.getElementById("payForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const phone = document.getElementById("payPhone").value.trim();
            const amount = document.getElementById("payAmount").value.trim();
            if (state.stkEndpoint) {
                try {
                    const res = await fetch(state.stkEndpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ phone, amount, account: S.getActiveCard().mpesa })
                    });
                    if (!res.ok) throw new Error("STK error");
                    S.showToast(`M-Pesa prompt sent to ${phone}!`);
                } catch {
                    S.showToast("Payment gateway unreachable — use Till/Paybill copy.", true);
                }
            } else {
                const msg = encodeURIComponent(`Hi ${S.getActiveCard().name}, I'm paying KES ${amount} via ${S.getActiveCard().mpesa} from ${phone}.`);
                window.open(`https://wa.me/${S.formatWaDigits(S.getActiveCard().phone)}?text=${msg}`, "_blank", "noopener,noreferrer");
                S.showToast("Opening WhatsApp payment confirmation...");
            }
            e.target.reset();
            document.getElementById("payModal").hidden = true;
        });

        document.querySelectorAll("[data-close]").forEach((b) => {
            b.addEventListener("click", () => { document.getElementById(b.dataset.close).hidden = true; });
        });
    }

    // Track referral, ?card=@handle visitor mode, & view
    const state = S.getState();
    const params = new URLSearchParams(window.location.search);
    const targetHandle = params.get("card");
    if (targetHandle) {
        const match = state.cards.find((c) => c.handle.toLowerCase() === targetHandle.toLowerCase());
        const errBanner = document.getElementById("cardErrorBanner");
        if (!match) {
            errBanner.hidden = false;
            errBanner.textContent = `SmartCard "${targetHandle}" was not found. Showing default card instead.`;
        } else if (match.revoked) {
            errBanner.hidden = false;
            errBanner.textContent = `SmartCard "${targetHandle}" has been revoked by its organization.`;
        } else {
            state.activeCardId = match.id;
        }
        const studioLink = document.getElementById("navStudioLink");
        if (studioLink) studioLink.hidden = true;
    }
    if (params.get("ref")) state.stats.referrals.shared += 1;
    else state.stats.referrals.direct += 1;
    state.stats.views += 1;
    // Signed NFC Tag Guard (?tag=...)
    const tagToken = params.get("tag");
    if (tagToken) {
        const tag = (state.nfcTags || []).find((t) => t.token === tagToken);
        const errBanner = document.getElementById("cardErrorBanner");
        if (!tag) {
            errBanner.hidden = false;
            errBanner.textContent = "Unrecognized NFC tag signature. Contact card owner.";
        } else if (tag.revoked) {
            errBanner.hidden = false;
            errBanner.textContent = "Security Alert: This physical NFC tag has been revoked by the owner.";
            document.querySelector(".buttons").hidden = true;
        }
    }

    if (window.innerWidth < 640) state.stats.devices.mobile += 1;
    else if (window.innerWidth < 1024) state.stats.devices.tablet += 1;
    else state.stats.devices.desktop += 1;
    S.saveState(false);

    S.applyTheme();
    renderCard();
    bindEvents();
    S.onLiveSync(renderCard);
})();
