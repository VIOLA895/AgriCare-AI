import { useEffect, useState } from "react";

import Sidebar from "./components/SideBar";
import ChatHeader from "./components/ChatHeader";
import WelcomeScreen from "./components/WelcomeScreen";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";

import type { Message, Chat } from "./types";

import "./App.css";

type ImageData = {
  data: string;
  mimeType: string;
};

const STORAGE_KEY = "agricare-ai-chats";
const CURRENT_CHAT_KEY = "agricare-ai-current-chat";

/* =========================================================
   HELPERS
========================================================= */

const createChat = (): Chat => {
  const now = Date.now();

  return {
    id: crypto.randomUUID(),
    title: "New Chat",
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
};

const createChatTitle = (message: string): string => {
  const cleaned = message.replace(/\s+/g, " ").trim();

  if (!cleaned) {
    return "New Chat";
  }

  if (cleaned.length <= 32) {
    return cleaned;
  }

  return `${cleaned.slice(0, 32).trim()}...`;
};

/* =========================================================
   APP
========================================================= */

function App() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [darkMode, setDarkMode] = useState(true);

  const [isLoading, setIsLoading] = useState(false);

  /* =======================================================
     LOAD SAVED CHATS
  ======================================================= */

  useEffect(() => {
    try {
      const savedChats = localStorage.getItem(STORAGE_KEY);

      const savedCurrentChat = localStorage.getItem(CURRENT_CHAT_KEY);

      if (savedChats) {
        const parsedChats = JSON.parse(savedChats) as Chat[];

        if (Array.isArray(parsedChats) && parsedChats.length > 0) {
          setChats(parsedChats);

          if (
            savedCurrentChat &&
            parsedChats.some((chat) => chat.id === savedCurrentChat)
          ) {
            setCurrentChatId(savedCurrentChat);
          } else {
            setCurrentChatId(parsedChats[0].id);
          }

          return;
        }
      }

      const firstChat = createChat();

      setChats([firstChat]);
      setCurrentChatId(firstChat.id);
    } catch (error) {
      console.error("Could not load saved chats:", error);

      const firstChat = createChat();

      setChats([firstChat]);
      setCurrentChatId(firstChat.id);
    }
  }, []);

  /* =======================================================
     SAVE CHATS
  ======================================================= */

  useEffect(() => {
    if (chats.length === 0) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error("Could not save chats:", error);
    }
  }, [chats]);

  /* =======================================================
     SAVE CURRENT CHAT
  ======================================================= */

  useEffect(() => {
    if (!currentChatId) {
      return;
    }

    localStorage.setItem(CURRENT_CHAT_KEY, currentChatId);
  }, [currentChatId]);

  /* =======================================================
     CURRENT CHAT
  ======================================================= */

  const currentChat = chats.find((chat) => chat.id === currentChatId) ?? null;

  const messages = currentChat?.messages ?? [];

  /* =======================================================
     UPDATE CHAT
  ======================================================= */

  const updateChat = (chatId: string, updates: Partial<Chat>) => {
    setChats((currentChats) =>
      currentChats.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              ...updates,
              updatedAt: Date.now(),
            }
          : chat,
      ),
    );
  };

  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const sendMessage = async (content: string, image?: ImageData) => {
    const trimmedMessage = content.trim();

    if (!trimmedMessage || isLoading || !currentChat) {
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,

      ...(image
        ? {
            image: {
              data: image.data,
              mimeType: image.mimeType,
            },
          }
        : {}),
    };

    /*
     * Conversation history does not include
     * the current image. The image is sent
     * separately to the server.
     */

    const conversationHistory = currentChat.messages.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const updatedMessages = [...currentChat.messages, userMessage];

    const newTitle =
      currentChat.messages.length === 0
        ? createChatTitle(trimmedMessage)
        : currentChat.title;

    updateChat(currentChat.id, {
      messages: updatedMessages,
      title: newTitle,
    });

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

      const contentType = response.headers.get("content-type");

      let data: {
        response?: string;
        error?: string;
      };

      if (contentType?.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();

        throw new Error(text || "The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.error || "AgriCare AI could not respond.");
      }

      if (!data.response || typeof data.response !== "string") {
        throw new Error("AgriCare AI returned an empty response.");
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.response.trim(),
      };

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : chat,
        ),
      );
    } catch (error) {
      console.error("Chat error:", error);

      const errorMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          "I'm having trouble connecting right now. Please try again in a moment.",
      };

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                messages: [...chat.messages, errorMessage],
                updatedAt: Date.now(),
              }
            : chat,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* =======================================================
     REGENERATE AI RESPONSE
  ======================================================= */

  const regenerateMessage = async (assistantMessageId: number) => {
    if (isLoading || !currentChat) {
      return;
    }

    const assistantIndex = currentChat.messages.findIndex(
      (message) => message.id === assistantMessageId,
    );

    if (assistantIndex === -1) {
      return;
    }

    const assistantMessage = currentChat.messages[assistantIndex];

    if (assistantMessage.role !== "assistant") {
      return;
    }

    const userMessage = currentChat.messages[assistantIndex - 1];

    if (!userMessage || userMessage.role !== "user") {
      return;
    }

    /*
     * Remove the old AI response.
     */

    const messagesBeforeResponse = currentChat.messages.slice(
      0,
      assistantIndex,
    );

    updateChat(currentChat.id, {
      messages: messagesBeforeResponse,
    });

    setIsLoading(true);

    try {
      /*
       * Exclude the current user message
       * because it is sent separately.
       */

      const conversationHistory = messagesBeforeResponse
        .slice(0, -1)
        .map((message) => ({
          role: message.role,
          content: message.content,
        }));

      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,

          history: conversationHistory,

          image:
            typeof userMessage.image === "object"
              ? userMessage.image
              : undefined,
        }),
      });

      const contentType = response.headers.get("content-type");

      let data: {
        response?: string;
        error?: string;
      };

      if (contentType?.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();

        throw new Error(text || "The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(
          data.error || "AgriCare AI could not regenerate the response.",
        );
      }

      if (!data.response || typeof data.response !== "string") {
        throw new Error("AgriCare AI returned an empty response.");
      }

      const regeneratedMessage: Message = {
        id: Date.now(),
        role: "assistant",
        content: data.response.trim(),
      };

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                messages: [...messagesBeforeResponse, regeneratedMessage],
                updatedAt: Date.now(),
              }
            : chat,
        ),
      );
    } catch (error) {
      console.error("Regeneration error:", error);

      const errorMessage: Message = {
        id: Date.now(),
        role: "assistant",
        content:
          "I'm having trouble regenerating the response right now. Please try again in a moment.",
      };

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                messages: [...messagesBeforeResponse, errorMessage],
                updatedAt: Date.now(),
              }
            : chat,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* =======================================================
     EDIT USER MESSAGE
  ======================================================= */

  const editMessage = (messageId: number, newContent: string) => {
    if (isLoading || !currentChat) {
      return;
    }

    setChats((currentChats) =>
      currentChats.map((chat) => {
        if (chat.id !== currentChat.id) {
          return chat;
        }

        return {
          ...chat,

          messages: chat.messages.map((message) =>
            message.id === messageId
              ? {
                  ...message,
                  content: newContent,
                }
              : message,
          ),

          updatedAt: Date.now(),
        };
      }),
    );
  };

  /* =======================================================
     NEW CHAT
  ======================================================= */

  const newChat = () => {
    if (isLoading) {
      return;
    }

    const chat = createChat();

    setChats((currentChats) => [chat, ...currentChats]);

    setCurrentChatId(chat.id);

    if (window.innerWidth <= 700) {
      setSidebarOpen(false);
    }
  };

  /* =======================================================
     OPEN CHAT
  ======================================================= */

  const openChat = (chat: Chat) => {
    if (isLoading) {
      return;
    }

    setCurrentChatId(chat.id);

    if (window.innerWidth <= 700) {
      setSidebarOpen(false);
    }
  };

  /* =======================================================
     CLEAR CURRENT CHAT
  ======================================================= */

  const clearCurrentChat = () => {
    if (isLoading || !currentChat) {
      return;
    }

    updateChat(currentChat.id, {
      title: "New Chat",
      messages: [],
    });
  };

  /* =======================================================
     DELETE CHAT
  ======================================================= */

  const deleteChat = (chatId: string) => {
    if (isLoading) {
      return;
    }

    setChats((currentChats) => {
      const remaining = currentChats.filter((chat) => chat.id !== chatId);

      if (chatId === currentChatId) {
        if (remaining.length > 0) {
          setCurrentChatId(remaining[0].id);
        } else {
          const replacement = createChat();

          setCurrentChatId(replacement.id);

          return [replacement];
        }
      }

      return remaining;
    });
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        chats={chats}
        onOpenChat={openChat}
        onDeleteChat={deleteChat}
        currentChatId={currentChatId}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((current) => !current)}
      />

      <main className="main">
        {!sidebarOpen && (
          <button
            className="open-sidebar"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            type="button"
          >
            ☰
          </button>
        )}

        <ChatHeader messageCount={messages.length} onClear={clearCurrentChat} />

        <section className="chat">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestion={sendMessage} />
          ) : (
            <MessageList
              messages={messages}
              isLoading={isLoading}
              onEditMessage={editMessage}
              onRegenerateMessage={regenerateMessage}
            />
          )}
        </section>

        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </main>
    </div>
  );
}

export default App;
