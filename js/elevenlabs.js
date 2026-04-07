/**
 * JARVIS - Voice Output Manager
 * Handles ElevenLabs TTS synthesis and audio playback
 */

class VoiceManager {
    constructor() {
        this.apiKey = localStorage.getItem('elevenlabs_api_key');
        this.currentVoiceId = "EXAVITQu4vr4xnSDxMaL"; // Sarah (Verified Working)
        this.audioElement = new Audio();
        this.isSpeaking = false;
        
        this.voices = [
            { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", gender: "Female", desc: "Mature, Confident" },
            { id: "CwhRBWXzGAHq8TQ4Fs17", name: "Roger", gender: "Male", desc: "Laid-Back, Resonant" },
            { id: "IKne3meq5aSn9XLyUdCD", name: "Charlie", gender: "Male", desc: "Energetic, Deep" },
            { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", gender: "Male", desc: "Warm Storyteller" },
            { id: "Xb7hH8MSUJpSbSDYk0k2", name: "Alice", gender: "Female", desc: "Clear Educator" }
        ];

        this.settings = {
            stability: 0.7, // Increased for smoother voice
            similarity_boost: 0.75
        };
    }

    setVoice(voiceId) {
        this.currentVoiceId = voiceId;
    }

    async speak(text) {
        this.isSpeaking = true;
        this.apiKey = localStorage.getItem('elevenlabs_api_key');
        
        try {
            let audioBlob;
            
            // Attempt proxy call
            try {
                const apiURL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
                    ? 'http://localhost:8000/api/speak' 
                    : '/api/speak';

                const response = await fetch(apiURL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        text,
                        voiceId: this.currentVoiceId,
                        settings: this.settings
                    })
                });
                
                if (!response.ok) throw new Error("Proxy response not OK");
                audioBlob = await response.blob();
            } catch (e) {
                if (!this.apiKey) {
                    throw new Error("No ElevenLabs API key found. Please add it in the settings panel.");
                }

                const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${this.currentVoiceId}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'xi-api-key': this.apiKey
                    },
                    body: JSON.stringify({
                        text,
                        model_id: "eleven_multilingual_v2",
                        voice_settings: this.settings
                    })
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.detail?.message || "ElevenLabs TTS Failed");
                }

                audioBlob = await response.blob();
            }

            const audioUrl = URL.createObjectURL(audioBlob);
            
            return new Promise((resolve) => {
                this.audioElement.src = audioUrl;
                this.audioElement.play();
                
                this.audioElement.onended = () => {
                    this.isSpeaking = false;
                    URL.revokeObjectURL(audioUrl);
                    resolve();
                };

                this.audioElement.onerror = () => {
                    this.isSpeaking = false;
                    URL.revokeObjectURL(audioUrl);
                    resolve();
                };
                
                // Expose audio element to visualizer
                window.dispatchEvent(new CustomEvent('ariaSpeaking', { detail: this.audioElement }));
            });

        } catch (error) {
            this.isSpeaking = false;
            console.error('Voice Synthesis Error:', error);
            throw error;
        }
    }

    stop() {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
        this.isSpeaking = false;
    }
}

window.VoiceManager = VoiceManager;
