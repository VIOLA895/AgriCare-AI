import { useEffect, useState } from "react";
import Sidebar from "./components/SideBar";
import ChatHeader from "./components/ChatHeader";
import WelcomeScreen from "./components/WelcomeScreen";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";
import "./App.css";

export type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

type ImageData = {
  data: string;
  mimeType: string;
};

export type Chat = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
};

const STORAGE_KEY = "agricare_ai_chats";

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  /*
   * Load saved chats when the application starts.
   */
  useEffect(() => {
    try {
      const savedChats = localStorage.getItem(STORAGE_KEY);

      if (!savedChats) return;

      const parsedChats: Chat[] = JSON.parse(savedChats);

      if (!Array.isArray(parsedChats)) return;

      setChats(parsedChats);

      /*
       * Restore the most recently updated chat.
       */
      if (parsedChats.length > 0) {
        const latestChat = [...parsedChats].sort(
          (a, b) => b.updatedAt - a.updatedAt,
        )[0];

        setCurrentChatId(latestChat.id);
        setMessages(latestChat.messages);
      }
    } catch (error) {
      console.error("Could not load saved chats:", error);
    }
  }, []);

  /*
   * Save chats whenever they change.
   */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error("Could not save chats:", error);
    }
  }, [chats]);

  /*
   * Save the current conversation.
   */
  const saveCurrentChat = (updatedMessages: Message[]) => {
    if (updatedMessages.length === 0) return;

    const now = Date.now();

    /*
     * Create a chat automatically if this is the
     * first message in a new conversation.
     */
    let chatId = currentChatId;

    if (!chatId) {
      chatId = now.toString();
      setCurrentChatId(chatId);
    }

    setChats((currentChats) => {
      const existingChat = currentChats.find((chat) => chat.id === chatId);

      /*
       * Use the first user message as the chat title.
       */
      const firstUserMessage = updatedMessages.find(
        (message) => message.role === "user",
      );

      const title =
        firstUserMessage?.content.replace(/\s+/g, " ").trim().slice(0, 42) ||
        "New conversation";

      if (existingChat) {
        return currentChats.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: updatedMessages,
                updatedAt: now,
              }
            : chat,
        );
      }

      return [
        ...currentChats,
        {
          id: chatId!,
          title,
          messages: updatedMessages,
          createdAt: now,
          updatedAt: now,
        },
      ];
    });
  };

  /*
   * Send a message to AgriCare AI.
   */
  const sendMessage = async (content: string, image?: ImageData) => {
    const trimmedMessage = content.trim();

    if (!trimmedMessage || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,
    };

    /*
     * Keep the conversation history BEFORE adding
     * the current message.
     */
    const conversationHistory = messages.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const updatedWithUserMessage = [...messages, userMessage];

    setMessages(updatedWithUserMessage);

    /*
     * Save immediately so the user's message isn't
     * lost if something goes wrong with the AI request.
     */
    saveCurrentChat(updatedWithUserMessage);

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
          history: conversationHistory,
          image,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AgriCare AI could not respond.");
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.response,
      };

      const finalMessages = [...updatedWithUserMessage, assistantMessage];

      setMessages(finalMessages);

      /*
       * Save the complete conversation.
       */
      saveCurrentChat(finalMessages);
    } catch (error) {
      console.error("Chat error:", error);

      const errorMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          "I'm having trouble connecting right now. Please try again in a moment.",
      };

      const finalMessages = [...updatedWithUserMessage, errorMessage];

      setMessages(finalMessages);
      saveCurrentChat(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  /*
   * Start a completely new conversation.
   */
  const newChat = () => {
    if (isLoading) return;

    setMessages([]);
    setCurrentChatId(null);
  };

  /*
   * Open an existing conversation.
   */
  const openChat = (chat: Chat) => {
    if (isLoading) return;

    setCurrentChatId(chat.id);
    setMessages(chat.messages);

    /*
     * On smaller screens, close the sidebar after
     * selecting a conversation.
     */
    if (window.innerWidth <= 700) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        chats={chats}
        onOpenChat={openChat}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((current) => !current)}
      />

      <main className="main">
        {!sidebarOpen && (
          <button
            className="open-sidebar"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            ☰
          </button>
        )}

        <ChatHeader messageCount={messages.length} onClear={newChat} />

        <section className="chat">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestion={sendMessage} />
          ) : (
            <MessageList messages={messages} isLoading={isLoading} />
          )}
        </section>

        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </main>
    </div>
  );
}

export default App;
