/**
 * JARVIS - AI Brain Manager
 * Handles GPT-4 logic and conversation history management
 */

class AIManager {
    constructor() {
        this.history = [];
        this.maxHistory = 10; // Sliding window size (pairs of messages)
        this.systemPrompt = "";
        this.apiKey = localStorage.getItem('openai_api_key');
        
        this.setPersonality('concise');
    }

    setPersonality(type) {
        const personalities = {
            professional: "You are JARVIS, a highly advanced, professional AI assistant. You are precise, formal, and efficient. Keep responses technical and accurate. Keep responses under 3 sentences.",
            friendly: "You are JARVIS, a warm and friendly AI assistant. You speak with a helpful and encouraging tone. Imagine you are talking to a close friend. Keep responses warm and under 3 sentences.",
            concise: "You are JARVIS, a minimalist AI assistant. You provide powerful, direct answers with zero fluff. Your responses are elegant and extremely short. Never use markdown or lists. Keep responses under 2 sentences.",
            creative: "You are JARVIS, a witty and creative AI assistant. You use clever analogies and have a touch of dry humor. You are intelligent but like to show personality. Keep responses under 3 sentences."
        };

        this.systemPrompt = personalities[type] || personalities.concise;
        this.systemPrompt += " CRITICAL: You are a voice assistant. Your responses will be read aloud. Never use markdown, bolding, bullet points, or special characters. Use clean, spoken language only.";
    }

    async getResponse(userMessage) {
        // Refresh key from storage in case it was just injected or changed
        this.apiKey = localStorage.getItem('openai_api_key');

        // Add user message to history
        this.history.push({ role: "user", content: userMessage });

        // Maintain sliding window
        if (this.history.length > this.maxHistory * 2) {
            this.history = this.history.slice(-this.maxHistory * 2);
        }

        const messages = [
            { role: "system", content: this.systemPrompt },
            ...this.history
        ];

        try {
            if (!this.apiKey) {
                throw new Error("No OpenAI API key found. Please add it in the settings panel.");
            }

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({ 
                    model: 'gpt-4o', // Or gpt-3.5-turbo
                    messages: messages,
                    max_tokens: 150
                })
            });
            
            const data = await response.json();

            if (!response.ok) {
                const errorMsg = data.error?.message || "Neural Network Request Failed";
                throw new Error(errorMsg);
            }
            
            const assistantMessage = data.choices[0].message.content;

            // Add assistant response to history
            this.history.push({ role: "assistant", content: assistantMessage });

            return assistantMessage;

        } catch (error) {
            console.error('AI Response Error:', error);
            throw error; // Rethrow the actual error (e.g. Quota Exceeded)
        }
    }

    clearHistory() {
        this.history = [];
    }
}

window.AIManager = AIManager;
