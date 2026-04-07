import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from root

// API Proxy: OpenAI
app.post('/api/chat', async (req, res) => {
    const { messages } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: { message: 'OpenAI API key not configured in .env' } });
    }

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4-turbo",
                messages: messages,
                temperature: 0.7
            })
        });

        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        return res.status(200).json(data);

    } catch (error) {
        console.error('OpenAI Proxy Error:', error);
        return res.status(500).json({ error: { message: 'Failed to communicate with OpenAI' } });
    }
});

// API Proxy: ElevenLabs
app.post('/api/speak', async (req, res) => {
    const { text, voiceId, settings } = req.body;
    const apiKey = process.env.ELEVENLABS_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'ElevenLabs API key not configured in .env' });
    }

    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'xi-api-key': apiKey
            },
            body: JSON.stringify({
                text,
                model_id: "eleven_multilingual_v2",
                voice_settings: settings
            })
        });

        if (!response.ok) {
            const error = await response.json();
            return res.status(response.status).json(error);
        }

        const audioBuffer = await response.arrayBuffer();
        
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.send(Buffer.from(audioBuffer));

    } catch (error) {
        console.error('ElevenLabs Proxy Error:', error);
        return res.status(500).json({ error: 'Failed to communicate with ElevenLabs' });
    }
});

app.listen(PORT, () => {
    console.log(`
🚀 JARVIS Neural Proxy Server Online
👉 Access JARVIS at http://localhost:${PORT}
   ---------------------------------------
    `);
});
