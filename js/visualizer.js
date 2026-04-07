/**
 * JARVIS - Visualizer Manager
 * Handles real-time audio visualization using CSS rings on the core mic
 */

class VisualizerManager {
    constructor() {
        this.audioCtx = null;
        this.analyser = null;
        this.source = null;
        this.dataArray = null;
        this.animationId = null;
        this.isActive = false;
        this.type = 'INPUT'; // INPUT or OUTPUT
        
        // Target Rings instead of Canvas
        this.r1 = document.querySelector('.mic-glow-ring.r1');
        this.r2 = document.querySelector('.mic-glow-ring.r2');
        this.r3 = document.querySelector('.mic-glow-ring.r3');
        this.orb = document.querySelector('.mic-center-orb');
    }

    async start(stream, type = 'INPUT') {
        this.type = type;
        this.stop(); 
        
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256;
        
        const bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(bufferLength);
        
        if (stream instanceof MediaStream) {
            this.source = this.audioCtx.createMediaStreamSource(stream);
        } else if (stream instanceof HTMLAudioElement) {
            this.source = this.audioCtx.createMediaElementSource(stream);
        }
        
        this.source.connect(this.analyser);
        
        if (stream instanceof HTMLAudioElement) {
            this.analyser.connect(this.audioCtx.destination);
        }

        this.isActive = true;
        this.updateRings();
    }

    stop() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Reset styles
        requestAnimationFrame(() => {
            if(this.r1) { this.r1.style.transform = 'translate(-50%, -50%) scale(1)'; }
            if(this.r2) { this.r2.style.transform = 'translate(-50%, -50%) scale(1)'; }
            if(this.r3) { this.r3.style.transform = 'translate(-50%, -50%) scale(1)'; }
            if(this.orb) { this.orb.style.boxShadow = '0 0 40px rgba(124, 58, 237, 0.6), inset 0 0 20px rgba(255, 255, 255, 0.2)'; }
        });
    }

    updateRings() {
        if (!this.isActive) return;
        this.animationId = requestAnimationFrame(() => this.updateRings());

        this.analyser.getByteFrequencyData(this.dataArray);

        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        const avg = sum / this.dataArray.length;
        const normalized = avg / 255; // 0 to 1

        const baseScale = 1;
        const scaleMultiplier = this.type === 'INPUT' ? 0.8 : 1.2;

        const s1 = baseScale + (normalized * 0.4 * scaleMultiplier);
        const s2 = baseScale + (normalized * 0.9 * scaleMultiplier);
        const s3 = baseScale + (normalized * 1.5 * scaleMultiplier);

        const activeColor = this.type === 'INPUT' ? '124, 58, 237' : '236, 72, 153';

        if (this.r1) {
            this.r1.style.transform = `translate(-50%, -50%) scale(${s1})`;
            this.r1.style.borderColor = `rgba(${activeColor}, ${0.4 + normalized})`;
        }
        if (this.r2) {
            this.r2.style.transform = `translate(-50%, -50%) scale(${s2})`;
            this.r2.style.borderColor = `rgba(${activeColor}, ${0.2 + (normalized * 0.5)})`;
        }
        if (this.r3) {
            this.r3.style.transform = `translate(-50%, -50%) scale(${s3})`;
            this.r3.style.borderColor = `rgba(${activeColor}, ${0.05 + (normalized * 0.3)})`;
        }
        if (this.orb) {
            this.orb.style.boxShadow = `0 0 ${40 + (normalized * 100)}px rgba(${activeColor}, ${0.6 + normalized}), inset 0 0 20px rgba(255, 255, 255, 0.2)`;
            this.orb.style.borderColor = `rgba(${activeColor}, 1)`;
        }

        window.dispatchEvent(new CustomEvent('audioVolume', { detail: normalized }));
    }
}

window.VisualizerManager = VisualizerManager;
