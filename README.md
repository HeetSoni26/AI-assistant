# JARVIS Neural Interface

A premium, agency-grade AI assistant interface featuring a stunning glassmorphic 3-column dashboard, real-time audio visualization, and deep integration with highly conversational AI models.

![JARVIS Dashboard Screenshot](./placeholder.png) <!-- Update this with an actual screenshot from your project -->

## 🌟 Features

- **Cinematic Experience**: Designed with a "Midnight Noir" aesthetic, featuring deep cosmic purples, glowing neon borders, and intense frosted glassmorphism elements.
- **Voice-First Interaction**: Integrated Push-To-Talk logic mapped to web native SpeechRecognition or equivalent flows.
- **Responsive Neural Visualizer**: The central core microphone dynamically scales and intensely pulses its CSS glowing rings natively driven by the user's explicit voice frequency volume.
- **3-Column Architecture**:
  - **Quick Settings Hub**: Rapidly adjust voice and language parameters.
  - **Interaction Engine**: The core zone with suggestion chips and massive audio controls.
  - **Transmission Log**: A persistent, styled chat history stream distinguishing AI from Human inputs with stylized bubbles and avatars.
- **API integrations**: Fully wired to connect with OpenAI/OpenRouter and ElevenLabs to map dynamic text-to-speech outputs dynamically responding in real-time.

## 🚀 Tech Stack

- **Frontend Core**: HTML5, Vanilla JavaScript (ES6+), Vanilla CSS (Custom Design System, No Tailwind)
- **Animations**: GSAP (GreenSock) for high-performance timeline reveals and hardware-accelerated transitions
- **Audio Processing**: Native Web Audio API for volume extraction and FFT analysis
- **Icons**: Lucide Icons
- **Typography**: Inter (Body), JetBrains Mono (Technical/Code), Outfit (Display Headers)

## 🛠️ Installation & Setup

1. **Clone the repository** (if hosted remotely):
   ```bash
   git clone https://github.com/yourusername/jarvis-assistant.git
   cd jarvis-assistant
   ```

2. **Serve the Application Locallly**:
   Due to ES Modules and fetch requests, you must run this over a local server rather than just opening the `index.html` file in your browser to avoid CORS errors.
   Using Python:
   ```bash
   python -m http.server 8000
   ```
   Or using Node/NPM:
   ```bash
   npx serve .
   ```

3. **Configure API Keys**:
   - Open the application at `http://localhost:8000`.
   - Click the **Gear Icon (Settings)** in the top right navigation bar.
   - Enter your **OpenAI / OpenRouter API Key**.
   - Enter your **ElevenLabs API Key** for neural voice synthesis.
   - Click **Apply Changes**. Keys are securely stored in your local browser storage (`localStorage`).

## 🧠 File Structure

```text
jarvis-assistant/
├── index.html            # Main dashboard layout and DOM structure
├── css/
│   ├── style.css         # Core engine variables, shell layouts, and utility components
│   └── components.css    # Premium chat bubbles, voice badges, and complex atomic UI parts
└── js/
    ├── main.js           # Core controller and global application state machine
    ├── ui.js             # UI Manager handling message rendering and DOM manipulation
    ├── visualizer.js     # Audio API interceptor translating volume to CSS 3D scale transforms
    ├── openai.js         # OpenAI fetch integration handling text generation
    └── system_audio.js   # Audio buffer nodes and Text-To-Speech bridging
```

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
