/**
 * JARVIS - Orb Manager
 * Handles the Three.js 3D scene, custom shaders, and state transitions
 */

class OrbManager {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.sphere = null;
        this.clock = new THREE.Clock();
        this.state = 'IDLE'; // IDLE, LISTENING, THINKING, SPEAKING
        
        this.uniforms = {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(0x4C1D95) },
            uSpeed: { value: 0.5 },
            uNoiseDensity: { value: 1.5 },
            uNoiseStrength: { value: 0.1 },
            uOpacity: { value: 0.8 },
            uListening: { value: 0.0 }, // 0 to 1
            uThinking: { value: 0.0 },  // 0 to 1
            uSpeaking: { value: 0.0 },  // 0 to 1
            uVolume: { value: 0.0 }
        };

        this.init();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        
        // Camera setup
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.z = 2.5;

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(width, height);
        this.container.appendChild(this.renderer.domElement);

        this.createOrb();
        this.animate();

        // Handle resize
        window.addEventListener('resize', () => this.handleResize());
    }

    createOrb() {
        // Main Core Geometry
        const geometry = new THREE.SphereGeometry(1, 128, 128);
        
        // Aura Geometry (Slightly larger)
        const auraGeometry = new THREE.SphereGeometry(1.2, 64, 64);

        const vertexShader = `
            uniform float uTime;
            uniform float uSpeed;
            uniform float uNoiseDensity;
            uniform float uNoiseStrength;
            uniform float uListening;
            uniform float uThinking;
            uniform float uSpeaking;
            uniform float uVolume;

            varying vec2 vUv;
            varying vec3 vNormal;
            varying float vNoise;

            // Classic Perlin Noise
            vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
            vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
            float snoise(vec3 v) {
                const vec2 C = vec2(1.0/6.0, 1.0/3.0);
                const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
                vec3 i  = floor(v + dot(v, C.yyy));
                vec3 x0 = v - i + dot(i, C.xxx);
                vec3 g = step(x0.yzx, x0.xyz);
                vec3 l = 1.0 - g;
                vec3 i1 = min( g.xyz, l.zxy );
                vec3 i2 = max( g.xyz, l.zxy );
                vec3 x1 = x0 - i1 + C.xxx;
                vec3 x2 = x0 - i2 + C.yyy;
                vec3 x3 = x0 - D.yyy;
                i = mod289(i);
                vec4 p = permute( permute( permute(
                            i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                        + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                        + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
                float n_ = 0.142857142857;
                vec3 ns = n_ * D.wyz - D.xzx;
                vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
                vec4 x_ = floor(j * ns.z);
                vec4 y_ = floor(j - 7.0 * x_ );
                vec4 x = x_ *ns.x + ns.yyyy;
                vec4 y = y_ *ns.x + ns.yyyy;
                vec4 h = 1.0 - abs(x) - abs(y);
                vec4 b0 = vec4( x.xy, y.xy );
                vec4 b1 = vec4( x.zw, y.zw );
                vec4 s0 = floor(b0)*2.0 + 1.0;
                vec4 s1 = floor(b1)*2.0 + 1.0;
                vec4 sh = -step(h, vec4(0.0));
                vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
                vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
                vec3 p0 = vec3(a0.xy,h.x);
                vec3 p1 = vec3(a0.zw,h.y);
                vec3 p2 = vec3(a1.xy,h.z);
                vec3 p3 = vec3(a1.zw,h.w);
                vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
                p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
                vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
                m = m * m;
                return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
            }

            void main() {
                vUv = uv;
                vNormal = normal;

                float time = uTime * uSpeed;
                
                // Multi-layered noise
                float n1 = snoise(vec3(position * uNoiseDensity + time));
                float n2 = snoise(vec3(position * (uNoiseDensity * 2.5) - time * 0.8)) * 0.5;
                float noise = n1 + n2;
                
                float displacement = uNoiseStrength * noise;
                
                // State-specific displacement
                displacement += uListening * (sin(noise * 12.0 + time * 6.0) * 0.2);
                displacement += uThinking * (snoise(vec3(position * 6.0 + time * 3.0)) * 0.5);
                displacement += uSpeaking * (noise * uVolume * 1.0);

                vec3 newPosition = position + normal * displacement;
                vNoise = noise;
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
            }
        `;

        const fragmentShader = `
            uniform float uTime;
            uniform vec3 uColor;
            uniform float uListening;
            uniform float uThinking;
            uniform float uSpeaking;
            uniform float uOpacity;

            varying vec2 vUv;
            varying vec3 vNormal;
            varying float vNoise;

            void main() {
                vec3 viewDirection = normalize(cameraPosition - vNormal);
                float fresnel = pow(1.0 - dot(viewDirection, vNormal), 3.0);
                
                // Chromatic Aberration Colors
                vec3 colorR = uColor + vec3(0.2, 0.0, 0.1) * vNoise;
                vec3 colorB = uColor + vec3(0.0, 0.1, 0.3) * vNoise;
                
                vec3 baseColor = mix(colorR, colorB, sin(uTime + vNoise) * 0.5 + 0.5);

                if (uListening > 0.1) baseColor = mix(baseColor, vec3(0.1, 0.5, 1.0), uListening);
                if (uThinking > 0.1) baseColor = mix(baseColor, vec3(1.0, 0.8, 0.3), uThinking);
                if (uSpeaking > 0.1) baseColor = mix(baseColor, vec3(1.0, 0.2, 0.6), uSpeaking);

                float pulse = 0.8 + 0.2 * sin(uTime * 4.0 + vNoise * 3.0);
                vec3 color = mix(baseColor * 0.1, baseColor, fresnel * pulse);
                
                // Neural edges
                color += baseColor * vec3(fresnel * 1.2); 
                
                // Intense core
                float core = pow(1.0 - fresnel, 6.0);
                color += baseColor * core * 1.5;

                gl_FragColor = vec4(color, uOpacity * (fresnel + 0.3));
            }
        `;

        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: this.uniforms,
            transparent: true,
            side: THREE.DoubleSide
        });

        // Add core orb
        this.sphere = new THREE.Mesh(geometry, material);
        this.scene.add(this.sphere);

        // Add outer Aura (Neural Halo)
        const auraMaterial = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: this.uniforms,
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            depthWrite: false
        });

        const aura = new THREE.Mesh(new THREE.SphereGeometry(1.5, 64, 64), auraMaterial);
        this.aura = aura;
        this.scene.add(aura);

        // Volumetric Light (PointLight + Ambient)
        const light = new THREE.PointLight(0xffffff, 1.5, 15);
        light.position.set(2, 2, 2);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0x1a1a2e, 0.3));
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        this.uniforms.uTime.value += delta;

        // Gentle auto-rotation
        if (this.sphere) {
            this.sphere.rotation.y += delta * 0.2;
            this.sphere.rotation.z += delta * 0.1;
            
            // Speed up rotation if thinking
            if (this.state === 'THINKING') {
                this.sphere.rotation.y += delta * 1.5;
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    setState(newState) {
        if (this.state === newState) return;
        this.state = newState;

        // Transition uniforms using GSAP
        const duration = 0.5;
        const ease = "power2.inOut";

        gsap.to(this.uniforms.uListening, { value: newState === 'LISTENING' ? 1.0 : 0.0, duration, ease });
        gsap.to(this.uniforms.uThinking, { value: newState === 'THINKING' ? 1.0 : 0.0, duration, ease });
        gsap.to(this.uniforms.uSpeaking, { value: newState === 'SPEAKING' ? 1.0 : 0.0, duration, ease });
        
        // Update color
        let targetColor = new THREE.Color(0x4C1D95); // Deep Purple
        if (newState === 'LISTENING') targetColor = new THREE.Color(0x1D4ED8); // Deep Blue
        if (newState === 'THINKING') targetColor = new THREE.Color(0xB45309);  // Deep Gold
        if (newState === 'SPEAKING') targetColor = new THREE.Color(0xBE185D);  // Deep Pink

        gsap.to(this.uniforms.uColor.value, {
            r: targetColor.r,
            g: targetColor.g,
            b: targetColor.b,
            duration
        });

        // Noise settings
        gsap.to(this.uniforms.uNoiseStrength, {
            value: newState === 'IDLE' ? 0.05 : 0.15,
            duration
        });
    }

    updateVolume(vol) {
        // Smoothly update volume uniform (scaled 0 to 1)
        gsap.to(this.uniforms.uVolume, { value: vol, duration: 0.1 });
    }

    handleResize() {
        if (!this.container) return;
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
}

// Export for use in main
window.OrbManager = OrbManager;
