/**
 * JARVIS - GSAP Animations Controller
 * Handles page transitions, scroll triggers, and high-level UI motion
 */

class AnimationController {
    constructor() {
        this.gsap = window.gsap;
        this.ScrollTrigger = window.ScrollTrigger;
        
        if (this.gsap && this.ScrollTrigger) {
            this.gsap.registerPlugin(this.ScrollTrigger);
        }

        this.initHeroAnimations();
        this.initMicroInteractions();
    }

    initHeroAnimations() {
        // Entrance sequence for the whole system
        const tl = this.gsap.timeline({ delay: 0.2 });
        
        tl.to("#loader", { 
            opacity: 0, 
            duration: 1.2, 
            ease: "power2.inOut",
            onComplete: () => {
                document.getElementById('loader').style.display = 'none';
            }
        });
        
        // Staggered reveal of hero elements
        tl.from("#orb-container", { scale: 0.8, opacity: 0, duration: 2, ease: "power4.out" }, "-=0.8");
        tl.from(".nav-controls", { x: 50, opacity: 0, duration: 1, ease: "power2.out" }, "-=1.5");
        tl.from(".logo", { x: -50, opacity: 0, duration: 1, ease: "power2.out" }, "-=1.5");
    }



    initMicroInteractions() {
        // Magnetic Cursor Logic
        const visual = document.getElementById('magnetic-cursor-visual');
        const cursor = document.getElementById('custom-cursor');
        
        if (!visual || !cursor) return;

        window.addEventListener('mousemove', (e) => {
            // Inner dot
            this.gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: "power2.out"
            });
            
            // Outer magnetic ring
            this.gsap.to(visual, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.3,
                ease: "power3.out"
            });
        });

        // Hover Scaling
        const targets = 'button, a, input, select, .suggestion-chip';
        document.querySelectorAll(targets).forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.gsap.to(visual, { scale: 1.8, opacity: 1, duration: 0.4, ease: "back.out(1.7)" });
                this.gsap.to(cursor, { scale: 2.5, backgroundColor: "rgba(255,255,255,1)", duration: 0.3 });
            });
            el.addEventListener('mouseleave', () => {
                this.gsap.to(visual, { scale: 0, opacity: 0, duration: 0.4, ease: "power2.in" });
                this.gsap.to(cursor, { scale: 1, backgroundColor: "var(--primary)", duration: 0.3 });
            });
        });
    }

    // Neural Reveal Typography
    revealNeuralText(selector, text, stagger = 0.04) {
        const el = document.querySelector(selector);
        if (!el) return;
        
        el.innerHTML = '';
        el.style.opacity = '1';
        
        const chars = text.split('');
        chars.forEach(char => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.opacity = '0';
            span.style.display = 'inline-block';
            span.style.transform = 'translateY(15px) scale(0.8)';
            el.appendChild(span);
        });

        this.gsap.to(el.querySelectorAll('span'), {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: stagger,
            ease: "power4.out"
        });
    }
}

window.AnimationController = AnimationController;
