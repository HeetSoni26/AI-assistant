/**
 * JARVIS - System Audio Manager
 * Handles cinematic UI sound effects like pings, clicks, and background hum
 */

class SystemAudioManager {
    constructor() {
        this.ping = document.getElementById('snd-ping');
        this.click = document.getElementById('snd-click');
        this.hum = document.getElementById('snd-hum');
        
        // Initial volumes
        if (this.ping) this.ping.volume = 0.3;
        if (this.click) this.click.volume = 0.15;
        if (this.hum) this.hum.volume = 0; // Starts at 0, fades in when active

        this.isHumming = false;
        this.setupInteractions();
    }

    setupInteractions() {
        // Tie click sounds to buttons and suggestion chips
        document.querySelectorAll('button, .suggestion-chip, .toggle-switch').forEach(el => {
            el.addEventListener('click', () => {
                this.playClick();
            });
            // Optional: light hover sound
            el.addEventListener('mouseenter', () => {
                // You could play a very faint tick here if desired
            });
        });
    }

    playClick() {
        if (!this.click) return;
        this.click.currentTime = 0;
        this.click.play().catch(() => {}); // Catch autoplay restrictions
    }

    playPing() {
        if (!this.ping) return;
        this.ping.currentTime = 0;
        this.ping.play().catch(() => {});
    }

    startHum() {
        if (!this.hum || this.isHumming) return;
        this.isHumming = true;
        this.hum.play().catch(() => {});
        gsap.to(this.hum, { volume: 0.2, duration: 1 });
    }

    stopHum() {
        if (!this.hum || !this.isHumming) return;
        this.isHumming = false;
        gsap.to(this.hum, { 
            volume: 0, 
            duration: 1, 
            onComplete: () => {
                this.hum.pause();
                this.hum.currentTime = 0;
            }
        });
    }
    
    // Play subtle typing sound
    playType() {
        this.playClick();
    }
}

window.SystemAudioManager = SystemAudioManager;
