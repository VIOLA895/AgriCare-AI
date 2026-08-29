# 🌱 AgriCare AI

> **An intelligent agricultural assistant built to help farmers understand crop and livestock problems, analyze agricultural images, and make better-informed farming decisions.**

AgriCare AI is an AI-powered agricultural chatbot designed with farmers in mind. It provides practical, easy-to-understand guidance on crop production, plant health, pests and diseases, soil, irrigation, livestock, and general farm management.

Farmers can describe a problem through text or **upload an image for AI-powered visual analysis**.

---

## ✨ Features

### 🤖 Agricultural AI Assistant

Ask AgriCare AI questions about:

- 🌽 Crop production
- 🌿 Plant health
- 🐛 Pests and diseases
- 💧 Irrigation
- 🌱 Soil and nutrients
- 🧪 Fertilizer and farm inputs
- 🐄 Livestock management
- 🩺 Basic livestock health guidance
- 🌦️ Weather-aware farming decisions
- 📋 Farm planning
- ♻️ Sustainable agriculture

The assistant is designed to provide practical guidance rather than overwhelming farmers with unnecessary technical information.

---

### 📸 Agricultural Image Analysis

Farmers can upload images of:

- Crops
- Leaves
- Fruits
- Pests
- Livestock
- Visible plant diseases or abnormalities

AgriCare AI analyzes the image and explains:

1. What can be observed
2. Possible causes
3. What the farmer should check
4. Practical next steps

The system avoids presenting uncertain observations as confirmed diagnoses.

---

### 💬 Conversation Memory

AgriCare AI keeps track of conversations so users can:

- Continue previous discussions
- Start new conversations
- Reopen recent chats
- Maintain context during a farming consultation

This makes the chatbot feel more like an ongoing agricultural assistant rather than a simple question-and-answer tool.

---

### 🌙 Dark & Light Mode

The interface supports both:

- Dark mode
- Light mode

The design uses a clean, minimal agricultural aesthetic focused on readability and usability.

---

### 📱 Responsive Interface

AgriCare AI is designed to work across:

- Desktop
- Tablet
- Mobile

The sidebar adapts to smaller screens while keeping the chat interface accessible.

---

### ⚡ Fast Modern Stack

The application uses a modern React + TypeScript frontend with a separate Node.js/Express backend responsible for communicating with the AI model.

---

## 🛠️ Tech Stack

### Frontend

- **React**
- **TypeScript**
- **Vite**
- **CSS**
- **Lucide React**

### Backend

- **Node.js**
- **Express**
- **TypeScript**
- **CORS**
- **dotenv**

### AI

- **Google Gemini API**
- `@google/genai`

### Development

- Git
- GitHub
- npm

---

## 🏗️ Project Structure

```text
AgriCare-AI/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── ChatHeader.tsx
│   │   ├── ChatInput.tsx
│   │   ├── MessageList.tsx
│   │   ├── SideBar.tsx
│   │   └── WelcomeScreen.tsx
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
│
├── server/
│   ├── index.ts
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/VIOLA895/AgriCare-AI.git
```

Navigate into the project:

```bash
cd AgriCare-AI
```

---

## 💻 Frontend Setup

Install the frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

## 🧠 Backend Setup

Open another terminal and navigate to the server:

```bash
cd server
```

Install the backend dependencies:

```bash
npm install
```

---

## 🔐 Environment Variables

Create a `.env` file inside the `server` directory:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace:

```text
your_gemini_api_key
```

with your own Gemini API key.

### Important

Never commit your `.env` file or expose your API key in the frontend.

Make sure `.env` is included in `.gitignore`.

---

## ▶️ Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

You can check whether the server is running with:

```text
http://localhost:5000/api/health
```

A successful response should look similar to:

```json
{
  "status": "ok",
  "service": "AgriCare AI"
}
```

---

## 🔄 How It Works

AgriCare AI uses a simple frontend/backend architecture.

```text
             ┌─────────────────────┐
             │      Farmer         │
             └──────────┬──────────┘
                        │
                  Text / Image
                        │
                        ▼
             ┌─────────────────────┐
             │   React Frontend    │
             │   + TypeScript      │
             └──────────┬──────────┘
                        │
                  HTTP Request
                        │
                        ▼
             ┌─────────────────────┐
             │   Express Server    │
             │     /api/chat       │
             └──────────┬──────────┘
                        │
                        ▼
             ┌─────────────────────┐
             │    Gemini AI        │
             │ Agricultural Prompt │
             └──────────┬──────────┘
                        │
                    AI Response
                        │
                        ▼
             ┌─────────────────────┐
             │    Chat Interface   │
             └─────────────────────┘
```

The API key remains on the backend rather than being exposed to the browser.

---

## 🌾 Agricultural Safety

AgriCare AI is intended to provide **general agricultural guidance**, not replace qualified agricultural professionals.

For crop problems, the assistant considers factors such as:

- Crop type
- Crop age
- Symptoms
- Soil conditions
- Rainfall
- Irrigation
- Fertilizer use
- Pests
- Recent weather
- Farm location when relevant

For livestock concerns, the assistant may recommend professional veterinary assistance when symptoms indicate a potentially serious condition.

Chemical recommendations should always be verified against product labels and appropriate local agricultural guidance.

---

## 🎯 Project Goals

AgriCare AI was built around a simple idea:

> **Make useful agricultural knowledge easier to access.**

Many farming problems require timely decisions. An accessible AI assistant can help farmers identify possible causes, understand what information matters, and determine what they should investigate next.

The goal is not to replace agricultural experts, but to provide a useful first point of guidance.

---

## 🔮 Future Improvements

Planned improvements could include:

- [ ] Farmer profiles
- [ ] Persistent cloud-based chat history
- [ ] Crop-specific dashboards
- [ ] Weather integration
- [ ] Localized agricultural recommendations
- [ ] Crop disease knowledge base
- [ ] Pest identification
- [ ] Farm record management
- [ ] Livestock tracking
- [ ] Voice input
- [ ] Swahili language support
- [ ] Agricultural resource directory
- [ ] Improved image diagnosis
- [ ] Offline-friendly functionality
- [ ] Production deployment

---

## 🧪 Current Status

**AgriCare AI is currently under active development.**

The core chatbot functionality is working, including:

- Text conversations
- Agricultural-focused responses
- Image uploads
- Image analysis
- Conversation context
- Chat history
- Responsive interface
- Dark/light mode

Additional features and production improvements are planned.

---

## 🤝 Contributing

Contributions, ideas, and feedback are welcome.

If you would like to contribute:

```bash
git clone https://github.com/VIOLA895/AgriCare-AI.git
cd AgriCare-AI
npm install
```

Create a feature branch:

```bash
git checkout -b feature/your-feature
```

Make your changes, commit them, and open a pull request.

---

## ⚠️ Disclaimer

AgriCare AI provides AI-generated agricultural information and should not be treated as a substitute for professional agricultural, veterinary, or chemical advice.

AI responses may contain mistakes or incomplete information.

For serious crop disease, livestock illness, pesticide use, poisoning, or other high-risk situations, consult a qualified agricultural professional or veterinarian.

---

## 👩🏽‍💻 Built By

**Viola Kambuni**

A software development project exploring the intersection of:

**AI × Agriculture × Software Engineering**

---

## 📄 License

This project is currently available for learning and development purposes.

A formal open-source license may be added in a future release.

```

```
