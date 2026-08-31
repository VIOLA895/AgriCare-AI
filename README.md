# AgriCare AI

AgriCare AI is an AI-powered agricultural assistant designed to help farmers and agricultural learners get practical, accessible, and conversational support.

The application provides an interactive chat experience where users can ask agriculture-related questions, upload images for analysis, use voice input, listen to AI responses, and maintain multiple conversations through persistent chat history.

## Features

### AI Agricultural Assistant

- Conversational AI for agriculture-related questions
- Context-aware conversations using previous messages
- Practical explanations and recommendations
- Markdown-formatted AI responses
- Error handling for unavailable or failed requests

### Conversation Management

- Create multiple conversations
- Automatically generate chat titles from the first message
- Switch between previous conversations
- Delete individual conversations
- Clear the current conversation
- Persistent chat history using browser local storage
- Automatically restore the last active conversation

### Message Controls

AI responses support:

- Copy response text
- Regenerate an AI response
- Listen to an AI response using text-to-speech

User messages support:

- Edit previously sent messages
- Cancel or save edits

### Voice Features

#### Voice Dictation

Users can speak directly into the chat input instead of typing.

The application uses the browser's speech recognition capabilities to convert spoken input into text.

#### Text-to-Speech

AI responses can be read aloud using the browser's Speech Synthesis API.

Users can:

- Start listening to a response
- Stop playback while it is speaking
- Use the feature without additional audio services

### Image Support

Users can attach images to their messages.

Uploaded images:

- Are displayed inside the conversation
- Can be sent to the AI for analysis
- Are stored with their corresponding message
- Remain available when the conversation is restored

### Theme Support

AgriCare AI includes:

- Dark mode
- Light mode
- Theme-aware interface components
- Responsive styling

### Responsive Design

The application is designed to work across:

- Desktop screens
- Tablets
- Mobile devices

The sidebar, message layout, suggestions, input controls, and conversation actions adapt to smaller screens.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Markdown
- Lucide React
- CSS
- Browser Web Speech APIs
- Local Storage API

### Backend

- Node.js
- Express
- TypeScript
- AI model API
- REST API communication

## Project Structure

```text
AgriCare-AI/
│
├── src/
│   ├── components/
│   │   ├── ChatHeader.tsx
│   │   ├── ChatInput.tsx
│   │   ├── MessageList.tsx
│   │   ├── SideBar.tsx
│   │   └── WelcomeScreen.tsx
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── main.tsx
│   └── types.ts
│
├── server/
│   ├── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── public/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Application Architecture

The project is separated into a React frontend and an API backend.

```text
User
 │
 ▼
React Frontend
 │
 ├── Chat Interface
 ├── Message Management
 ├── Image Upload
 ├── Voice Dictation
 ├── Text-to-Speech
 ├── Chat History
 └── Theme Management
 │
 ▼
Express API
 │
 ▼
AI Model
 │
 ▼
AI Response
 │
 ▼
React Chat Interface
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

You will also need the required AI API credentials configured in the backend environment.

## Installation

Clone the repository:

```bash
git clone https://github.com/VIOLA895/AgriCare-AI.git
```

Move into the project directory:

```bash
cd AgriCare-AI
```

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd server
npm install
```

Return to the project root:

```bash
cd ..
```

## Environment Variables

Create an environment file inside the `server` directory.

```text
server/.env
```

Add the required API credentials according to the AI provider being used by the backend.

Example:

```env
AI_API_KEY=your_api_key_here
```

Never commit your `.env` file or API keys to GitHub.

Make sure `.gitignore` contains:

```text
.env
node_modules
dist
```

## Running the Application

### Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs locally on:

```text
http://localhost:5000
```

### Start the Frontend

From the project root:

```bash
npm run dev
```

Vite will provide a local development address, usually:

```text
http://localhost:5173
```

Open the address in your browser.

## API

The frontend communicates with the backend through:

```text
POST /api/chat
```

The request can contain:

```json
{
  "message": "How can I improve soil fertility?",
  "history": [],
  "image": null
}
```

The backend returns an AI response such as:

```json
{
  "response": "There are several ways to improve soil fertility..."
}
```

## Data Persistence

AgriCare AI uses the browser's `localStorage` to persist conversations.

The application stores:

```text
agricare-ai-chats
```

for conversation data and:

```text
agricare-ai-current-chat
```

for the currently selected conversation.

This allows users to refresh the page without losing their locally stored conversations.

## Browser APIs

Several features rely on browser-native APIs.

### Speech Synthesis

Used for reading AI responses aloud.

```text
window.speechSynthesis
```

### Speech Recognition

Used for voice dictation where supported by the browser.

### Local Storage

Used for persistent conversation history.

```text
localStorage
```

Browser support for speech features may vary.

## Security

API keys are kept on the backend and should never be exposed in the React frontend.

Do not place secret credentials inside:

```text
src/
```

or any publicly served frontend files.

Always use environment variables for private credentials.

## Development

Run the frontend development server:

```bash
npm run dev
```

Run the backend development server:

```bash
cd server
npm run dev
```

Before committing changes, it is recommended to check the project with:

```bash
npm run build
```

and resolve any TypeScript or build errors.

## Future Improvements

Potential future improvements include:

- Farmer-specific profiles
- Crop disease detection
- Weather-based agricultural recommendations
- Crop monitoring
- Livestock assistance
- Agricultural news and updates
- Saved agricultural recommendations
- Conversation search
- Exporting conversations
- User authentication
- Cloud-based conversation synchronization
- Production deployment
- Progressive Web App support
- Improved multilingual support
- Offline capabilities

## Purpose

AgriCare AI was built to explore how artificial intelligence can make agricultural information easier to access through a simple conversational interface.

The project combines modern frontend development, backend API integration, AI-assisted conversations, browser APIs, responsive design, and persistent client-side data management into one application.

## Author

**Viola Kambuni**

GitHub:

https://github.com/VIOLA895

## License

This project is intended for educational and portfolio purposes.
