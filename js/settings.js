/**
 * JARVIS - Settings & Persistence Manager
 * Handles localStorage for configuration and API keys
 */

class SettingsManager {
    constructor() {
        this.config = {
            openai_key: localStorage.getItem('openai_api_key') || '',
            elevenlabs_key: localStorage.getItem('elevenlabs_api_key') || '',
            personality: localStorage.getItem('jarvis_personality') || 'concise',
            voice: localStorage.getItem('jarvis_voice') || '21m00Tcm4TlvDq8ikWAM',
            autoplay: localStorage.getItem('jarvis_autoplay') === 'true',
            sound_effects: localStorage.getItem('jarvis_sound_effects') !== 'false'
        };

        this.initUI();
    }

    initUI() {
        // Sync inputs with config
        const openaiInput = document.getElementById('openai-key');
        const elevenlabsInput = document.getElementById('elevenlabs-key');
        const personalitySelect = document.getElementById('assistant-personality');

        if (openaiInput) openaiInput.value = this.config.openai_key;
        if (elevenlabsInput) elevenlabsInput.value = this.config.elevenlabs_key;
        if (personalitySelect) personalitySelect.value = this.config.personality;

        // Save button listener
        const saveBtn = document.getElementById('save-settings');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.save({
                    openai_key: openaiInput.value,
                    elevenlabs_key: elevenlabsInput.value,
                    personality: personalitySelect.value
                });
                
                // Close overlay
                window.dispatchEvent(new CustomEvent('closeSettings'));
                
                // Notify system
                window.dispatchEvent(new CustomEvent('settingsUpdated', { detail: this.config }));
                
                this.showToast('System Updated');
            });
        }
    }

    save(newConfig) {
        Object.assign(this.config, newConfig);
        
        localStorage.setItem('openai_api_key', this.config.openai_key);
        localStorage.setItem('elevenlabs_api_key', this.config.elevenlabs_key);
        localStorage.setItem('jarvis_personality', this.config.personality);
        localStorage.setItem('jarvis_voice', this.config.voice);
        localStorage.setItem('jarvis_autoplay', this.config.autoplay);
        localStorage.setItem('jarvis_sound_effects', this.config.sound_effects);
    }

    setVoice(voiceId) {
        this.config.voice = voiceId;
        localStorage.setItem('jarvis_voice', voiceId);
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        const color = type === 'error' ? '#EC4899' : '#7C3AED';
        toast.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            padding: 0.75rem 1.5rem;
            background: rgba(10,10,21,0.95);
            border: 1px solid ${color}55;
            box-shadow: 0 0 24px ${color}33, 0 8px 32px rgba(0,0,0,0.5);
            border-radius: 100px;
            color: white;
            font-size: 0.75rem;
            font-family: 'JetBrains Mono', monospace;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            z-index: 99999;
            backdrop-filter: blur(16px);
            transform: translateY(1.5rem);
            opacity: 0;
            transition: transform 0.4s cubic-bezier(0.23,1,0.32,1), opacity 0.4s ease;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;
        toast.innerHTML = `<span style="width:6px;height:6px;border-radius:50%;background:${color};flex-shrink:0;box-shadow:0 0 8px ${color}"></span>${message}`;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.style.transform = 'translateY(0)';
                toast.style.opacity = '1';
            });
        });

        setTimeout(() => {
            toast.style.transform = 'translateY(1.5rem)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
}

window.SettingsManager = SettingsManager;
