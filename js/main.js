/**
 * JARVIS - Main Application Controller
 * Orchestrates all modules and handles the global state machine
 */

class JarvisApp {
    constructor() {
        this.orb = null;
        this.visualizer = null;
        this.speech = null;
        this.ai = null;
        this.voice = null;
        this.animations = null;
        this.settings = null;
        this.ui = null;

        this.init();
    }

    async init() {
        // Initialize Core Components
        this.ui = new window.UIManager();
        this.settings = new window.SettingsManager();
        // this.orb = new window.OrbManager('orb-container');
        this.visualizer = new window.VisualizerManager();
        this.speech = new window.SpeechManager();
        this.ai = new window.AIManager();
        this.voice = new window.VoiceManager();
        this.animations = new window.AnimationController();

        // Check for existing keys
        this.checkAPIKeys();

        // Set up UI wiring
        this.wireUIEvents();
        
        // Set up Speech callbacks
        this.setupSpeechLogic();

        // Synchronize settings
        this.ui.renderVoices(this.voice.voices, this.settings.config.voice, (id) => {
            this.voice.setVoice(id);
            this.settings.setVoice(id);
        });

        // Event for audio volume sync with orb
        window.addEventListener('audioVolume', (e) => {
            // if (this.orb) this.orb.updateVolume(e.detail);
        });

        // Event for aria speaking start
        window.addEventListener('ariaSpeaking', (e) => {
            const audioElement = e.detail;
            this.visualizer.start(audioElement, 'OUTPUT');
        });

        // Initialize Transitions
        this.initLightLines();
        this.initMagneticCursor();
    }



    initMagneticCursor() {
        const visual = document.getElementById('magnetic-cursor-visual');
        if (!visual) return;

        window.addEventListener('mousemove', (e) => {
            gsap.to(visual, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: "none"
            });
        });

        document.querySelectorAll('button, .suggestion-chip').forEach(el => {
            el.addEventListener('mouseenter', () => {
               gsap.to(visual, { scale: 1.5, opacity: 1, duration: 0.3 });
            });
            el.addEventListener('mouseleave', () => {
               gsap.to(visual, { scale: 0, opacity: 0, duration: 0.3 });
            });
        });
    }

    initLightLines() {
        const container = document.getElementById('light-lines');
        if (!container) return;

        for (let i = 0; i < 15; i++) {
            const line = document.createElement('div');
            line.className = 'light-line';
            line.style.left = `${Math.random() * 100}%`;
            line.style.animationDuration = `${Math.random() * 20 + 20}s`;
            line.style.animationDelay = `${Math.random() * 30}s`;
            line.style.opacity = Math.random() * 0.5 + 0.1;
            container.appendChild(line);
        }
    }

    checkAPIKeys() {
        const hasKeys = this.settings.config.openai_key && this.settings.config.elevenlabs_key;
        if (!hasKeys) {
            console.warn('API Keys missing. Opening settings...');
            // Maybe show a hint to the user
        }
    }

    wireUIEvents() {
        const micBtn = document.getElementById('mic-btn');
        const settingsBtn = document.getElementById('toggle-settings');
        const voicesBtn = document.getElementById('current-voice-name');
        
        // Mic – desktop (mousedown/up) + mobile (touch)
        if (micBtn) {
            micBtn.addEventListener('mousedown',  () => this.startListening());
            micBtn.addEventListener('mouseup',    () => this.stopListening());
            micBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.startListening(); }, { passive: false });
            micBtn.addEventListener('touchend',   () => this.stopListening());
        }

        // Overlays
        const settingsOverlay = document.getElementById('settings-overlay');

        settingsBtn?.addEventListener('click', () => {
            settingsOverlay?.classList.add('open');
        });

        document.getElementById('close-settings')?.addEventListener('click', () => this.closeSettings());
        window.addEventListener('closeSettings', () => this.closeSettings());


        // Keyboard Input reveal
        const keyboardBtn = document.getElementById('keyboard-input-btn');
        keyboardBtn?.addEventListener('click', () => {
            const prompt = window.prompt("Transmit text to JARVIS:");
            if (prompt) this.processCommands(prompt);
        });

        // Suggestion Chips
        document.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.processCommands(chip.innerText);
            });
        });

        document.getElementById('clear-history')?.addEventListener('click', () => {
            if (confirm('Clear all transmission logs?')) {
                this.ai.clearHistory();
                const thread = document.getElementById('chat-thread');
                if (!thread) return;
                // Remove all children except empty-state
                [...thread.children].forEach(child => {
                    if (child.id !== 'empty-thread') thread.removeChild(child);
                });
                const empty = document.getElementById('empty-thread');
                if (empty) empty.style.display = 'flex';
            }
        });

        // Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target === document.body) {
                e.preventDefault();
                if (!this.speech.isListening) this.startListening();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space' && e.target === document.body) {
                this.stopListening();
            }
        });
    }

    closeSettings() {
        document.getElementById('settings-overlay')?.classList.remove('open');
    }

    setupSpeechLogic() {
        this.speech.setCallbacks({
            onResult: (data) => {
                this.ui.updateInterim(data.interim);
            },
            onSilence: (fullText) => {
                this.processCommands(fullText);
            },
            onStateChange: (state) => {
                if (state === 'START') {
                    // if (this.orb) this.orb.setState('LISTENING');
                    this.ui.setStatus('LISTENING');
                    document.getElementById('mic-btn').classList.add('active');
                    this.voice.stop(); // Stop any current speech
                } else {
                    document.getElementById('mic-btn').classList.remove('active');
                    this.ui.updateInterim('');
                }
            }
        });
    }

    async startListening() {
        if (this.voice.isSpeaking) this.voice.stop();
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.visualizer.start(stream, 'INPUT');
            this.speech.start();
        } catch (e) {
            console.error('Mic access denied:', e);
            alert("Microphone access is required for JARVIS to listen.");
        }
    }

    stopListening() {
        this.speech.stop();
        this.visualizer.stop();
        // If there was text, it will trigger onSilence automatically or we can force it
    }

    async processCommands(text) {
        if (!text) return;

        // 1. Update UI with User Message
        this.ui.addMessage('user', text);
        this.ui.setStatus('THINKING');
        // if (this.orb) this.orb.setState('THINKING');

        try {
            // 2. Get GPT-4 Response
            const response = await this.ai.getResponse(text);
            
            // 3. Update UI with AI Message (Typeword effect would be nice here)
            const ariaBubble = this.ui.addMessage('assistant', response);
            const badge = ariaBubble.querySelector('.playback-badge');

            // 4. Speak Response
            this.ui.setStatus('SPEAKING');
            // if (this.orb) this.orb.setState('SPEAKING');
            if (badge) badge.style.opacity = '1';

            await this.voice.speak(response);

            // 5. Back to IDLE
            if (badge) badge.style.opacity = '0';
            this.ui.setStatus('IDLE');
            // if (this.orb) this.orb.setState('IDLE');
            this.visualizer.stop();

        } catch (error) {
            console.error('Error in processing:', error);
            // Display the ACTUAL error instead of a generic one
            this.ui.addMessage('assistant', `Neural Link Error: ${error.message || "Unknown Failure"}`);
            this.ui.setStatus('IDLE');
            // if (this.orb) this.orb.setState('IDLE');
        }
    }
}

// Start the APP
window.addEventListener('DOMContentLoaded', () => {
    window.app = new JarvisApp();
});
