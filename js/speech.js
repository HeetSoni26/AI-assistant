/**
 * JARVIS - Speech Recognition Manager
 * Handles Speech-to-Text using the Web Speech API
 */

class SpeechManager {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.onResultCallback = null;
        this.onSilenceCallback = null;
        this.onStateChangeCallback = null;
        this.silenceTimer = null;
        this.silenceDelay = 1500; // 1.5 seconds of silence to trigger response
        
        this.init();
    }

    init() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.error('Speech Recognition not supported in this browser.');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
            this.isListening = true;
            if (this.onStateChangeCallback) this.onStateChangeCallback('START');
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.stop();
            if (this.onStateChangeCallback) this.onStateChangeCallback('ERROR', event.error);
        };

        this.recognition.onend = () => {
            if (this.isListening) {
                // If it ended unexpectedly but we're still supposed to be listening (e.g. mobile timeout), restart
                this.recognition.start();
            } else {
                if (this.onStateChangeCallback) this.onStateChangeCallback('END');
            }
        };

        this.recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    this.finalTranscript += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }

            this.interimTranscript = interim;
            
            if (this.onResultCallback) {
                this.onResultCallback({
                    final: this.finalTranscript,
                    interim: this.interimTranscript
                });
            }

            // Reset silence timer on every result
            this.resetSilenceTimer();
        };
    }

    start() {
        if (this.recognition && !this.isListening) {
            this.finalTranscript = '';
            this.interimTranscript = '';
            this.recognition.start();
        }
    }

    stop() {
        if (this.recognition && this.isListening) {
            this.isListening = false;
            this.recognition.stop();
            clearTimeout(this.silenceTimer);
        }
    }

    resetSilenceTimer() {
        clearTimeout(this.silenceTimer);
        if (this.isListening && (this.finalTranscript || this.interimTranscript)) {
            this.silenceTimer = setTimeout(() => {
                if (this.onSilenceCallback && (this.finalTranscript || this.interimTranscript)) {
                    const fullText = (this.finalTranscript + ' ' + this.interimTranscript).trim();
                    if (fullText) {
                        this.onSilenceCallback(fullText);
                        this.stop(); // Stop listening once we've sent the silence detection
                    }
                }
            }, this.silenceDelay);
        }
    }

    setCallbacks({ onResult, onSilence, onStateChange }) {
        this.onResultCallback = onResult || this.onResultCallback;
        this.onSilenceCallback = onSilence || this.onSilenceCallback;
        this.onStateChangeCallback = onStateChange || this.onStateChangeCallback;
    }
}

window.SpeechManager = SpeechManager;
