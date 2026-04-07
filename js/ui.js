/**
 * JARVIS - UI & DOM Manager
 * Handles message rendering, conversation flow, and component updates
 */

class UIManager {
    constructor() {
        this.chatThread   = document.getElementById('chat-thread');
        this.emptyThread  = document.getElementById('empty-thread');
        this.heroTitle    = document.getElementById('hero-title');
        this.interimText  = document.getElementById('interim-text');
        this.statusText   = document.getElementById('assistant-status');
    }

    typeHeroTitle(text) {
        // Delegated to AnimationController.revealNeuralText (GSAP stagger)
        if (window.app?.animations?.revealNeuralText) {
            window.app.animations.revealNeuralText('#hero-title', text);
        } else {
            // Fallback – plain text
            if (this.heroTitle) this.heroTitle.textContent = text;
        }
    }

    addMessage(role, text) {
        // Hide empty state
        if (this.emptyThread) this.emptyThread.style.display = 'none';

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const isUser = role === 'user';

        const bubble = document.createElement('div');
        bubble.className = `message-bubble ${isUser ? 'message-user' : 'message-aria'}`;
        bubble.style.opacity = '0';

        let innerHTML = '';
        if (isUser) {
            innerHTML = `
                <div class="message-avatar user-avatar">
                    <img src="https://i.pravatar.cc/150?img=11" alt="User">
                </div>
                <div class="message-body">
                    <div class="message-header">
                        <span class="sender-name">Benjamin</span>
                        <span class="message-time">${time}</span>
                    </div>
                    <div class="message-content"></div>
                </div>
            `;
        } else {
            innerHTML = `
                <div class="message-avatar aria-avatar">
                    <div class="jarvis-status-dot"></div>
                </div>
                <div class="message-body">
                    <div class="message-header">
                        <span class="sender-name">JARVIS <span class="sender-sub">· Speaking as Sarah</span></span>
                        <span class="message-time">${time}</span>
                    </div>
                    <div class="message-content"></div>
                    <div class="message-actions">
                       <button class="action-btn"><i data-lucide="copy" class="w-3 h-3"></i> Copy Response</button>
                    </div>
                </div>
            `;
        }

        bubble.innerHTML = innerHTML;

        this.chatThread.appendChild(bubble);
        this.scrollToBottom();
        lucide.createIcons();

        // GSAP entrance
        gsap.fromTo(bubble,
            { opacity: 0, x: isUser ? 30 : -30, scale: 0.95 },
            { opacity: 1, x: 0, scale: 1, duration: 0.55, ease: 'back.out(1.4)' }
        );

        // Fill content
        const contentDiv = bubble.querySelector('.message-content');
        if (!isUser) {
            this.typeMessage(contentDiv, text);
        } else {
            contentDiv.textContent = text;
        }

        return bubble;
    }

    typeMessage(container, text) {
        let i = 0;
        const tick = setInterval(() => {
            container.textContent += text[i];
            i++;
            // Occasionally scroll to keep newest text in view
            if (i % 10 === 0) this.scrollToBottom();
            if (i >= text.length) {
                clearInterval(tick);
                this.scrollToBottom();
            }
        }, 14);
    }

    updateInterim(text) {
        if (!this.interimText) return;
        if (text) {
            this.interimText.textContent = text;
            this.interimText.style.opacity = '1';
        } else {
            this.interimText.style.opacity = '0';
        }
    }

    setStatus(state) {
        const map = {
            IDLE:      { text: 'Ready to listen',   color: '#7C3AED' },
            LISTENING: { text: 'Listening…',         color: '#3B82F6' },
            THINKING:  { text: 'Processing…',        color: '#F59E0B' },
            SPEAKING:  { text: 'JARVIS is speaking', color: '#EC4899' },
        };

        const s = map[state] || map.IDLE;
        if (this.statusText) {
            this.statusText.innerHTML = `
                <span class="status-dot" style="background:${s.color};box-shadow:0 0 6px ${s.color}"></span>
                ${s.text}
            `;
        }
    }

    renderVoices(voices, currentId, onSelect) {
        const container = document.getElementById('voices-list');
        if (!container) return;

        container.innerHTML = '';
        voices.forEach(voice => {
            const card = document.createElement('div');
            card.className = `voice-card${voice.id === currentId ? ' selected' : ''}`;
            card.onclick = () => {
                onSelect(voice.id);
                this.renderVoices(voices, voice.id, onSelect);
                // Update 'current-voice-name' quicksettings label
                const lbl = document.getElementById('current-voice-name');
                if (lbl) lbl.textContent = voice.name;
            };

            card.innerHTML = `
                <div class="voice-avatar">${voice.name[0]}</div>
                <div style="flex:1;min-width:0">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                        <span style="font-weight:600;font-size:0.9rem">${voice.name}</span>
                        <span style="font-size:0.62rem;text-transform:uppercase;color:rgba(255,255,255,0.35);letter-spacing:0.08em">${voice.gender}</span>
                    </div>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.15rem">${voice.desc}</div>
                </div>
                ${voice.id === currentId ? `<i data-lucide="check" style="width:14px;height:14px;color:var(--primary);flex-shrink:0"></i>` : ''}
            `;
            container.appendChild(card);
        });
        lucide.createIcons();
    }

    scrollToBottom() {
        if (!this.chatThread) return;
        setTimeout(() => {
            this.chatThread.scrollTop = this.chatThread.scrollHeight;
        }, 80);
    }
}

window.UIManager = UIManager;
