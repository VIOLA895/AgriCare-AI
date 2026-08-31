import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Check,
  Pencil,
  X,
  Volume2,
  Square,
  Copy,
  RotateCcw,
} from "lucide-react";

import type { Message } from "../types";

type MessageListProps = {
  messages: Message[];
  isLoading?: boolean;
  onEditMessage?: (messageId: number, newContent: string) => void;
  onRegenerateMessage?: (messageId: number) => void;
};

function MessageList({
  messages,
  isLoading = false,
  onEditMessage,
  onRegenerateMessage,
}: MessageListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  /* =========================================================
     SPEECH CLEANUP
  ========================================================= */

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  /* =========================================================
     EDIT
  ========================================================= */

  const startEditing = (message: Message) => {
    if (isLoading) {
      return;
    }

    window.speechSynthesis.cancel();
    setSpeakingId(null);

    setEditingId(message.id);
    setEditText(message.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEditing = (messageId: number) => {
    const trimmed = editText.trim();

    if (!trimmed) {
      return;
    }

    onEditMessage?.(messageId, trimmed);

    setEditingId(null);
    setEditText("");
  };

  /* =========================================================
     COPY
  ========================================================= */

  const copyMessage = async (messageId: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedId(messageId);

      window.setTimeout(() => {
        setCopiedId((current) => (current === messageId ? null : current));
      }, 1800);
    } catch (error) {
      console.error("Could not copy message:", error);
    }
  };

  /* =========================================================
     TEXT TO SPEECH
  ========================================================= */

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  };

  const speakMessage = (messageId: number, text: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Your browser does not support text-to-speech.");
      return;
    }

    if (speakingId === messageId) {
      stopSpeaking();
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text
      .replace(/[#*_>`]/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\n+/g, " ")
      .trim();

    if (!cleanText) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = "en-KE";
    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setSpeakingId(messageId);
    };

    utterance.onend = () => {
      setSpeakingId(null);
    };

    utterance.onerror = () => {
      setSpeakingId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  /* =========================================================
     REGENERATE
  ========================================================= */

  const regenerateMessage = (messageId: number) => {
    if (isLoading) {
      return;
    }

    window.speechSynthesis.cancel();
    setSpeakingId(null);

    onRegenerateMessage?.(messageId);
  };

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isUser = message.role === "user";
        const isEditing = editingId === message.id;
        const isSpeaking = speakingId === message.id;
        const isCopied = copiedId === message.id;

        return (
          <div
            key={message.id}
            className={`message-row ${isUser ? "user-row" : "assistant-row"}`}
          >
            {/* =================================================
                USER MESSAGE
            ================================================= */}

            {isUser ? (
              <div className="user-message-wrapper">
                <div className="message-role">You</div>

                {/* Uploaded image */}
                {message.image && (
                  <div className="message-image">
                    <img
                      src={
                        typeof message.image === "string"
                          ? message.image
                          : `data:${message.image.mimeType};base64,${message.image.data}`
                      }
                      alt="Uploaded image"
                    />
                  </div>
                )}

                {/* Editing */}
                {isEditing ? (
                  <div className="edit-message-box">
                    <textarea
                      value={editText}
                      onChange={(event) => setEditText(event.target.value)}
                      autoFocus
                      rows={3}
                    />

                    <div className="edit-actions">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="edit-cancel"
                      >
                        <X size={13} />
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => saveEditing(message.id)}
                        className="edit-save"
                        disabled={!editText.trim()}
                      >
                        <Check size={13} />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* User content */}
                    <div className="user-content">
                      <div className="message-text">
                        <p>{message.content}</p>
                      </div>
                    </div>

                    {/* Edit button */}
                    <button
                      type="button"
                      className="edit-message-button"
                      onClick={() => startEditing(message)}
                      disabled={isLoading}
                      aria-label="Edit message"
                      title="Edit message"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                  </>
                )}
              </div>
            ) : (
              /* =================================================
                 ASSISTANT MESSAGE
              ================================================= */

              <div className="assistant-message-wrapper">
                <div className="message-avatar">🌱</div>

                <div className="assistant-content">
                  <div className="message-role">AgriCare AI</div>

                  <div className="message-text">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>

                  {/* =================================================
                      AI ACTIONS
                  ================================================= */}

                  <div className="message-actions">
                    {/* Listen */}
                    <button
                      type="button"
                      className={`message-action-button ${
                        isSpeaking ? "speaking" : ""
                      }`}
                      onClick={() => speakMessage(message.id, message.content)}
                      disabled={isLoading}
                      aria-label={
                        isSpeaking ? "Stop audio" : "Listen to response"
                      }
                      title={isSpeaking ? "Stop audio" : "Listen to response"}
                    >
                      {isSpeaking ? (
                        <>
                          <Square size={11} />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 size={13} />
                          Listen
                        </>
                      )}
                    </button>

                    {/* Copy */}
                    <button
                      type="button"
                      className="message-action-button"
                      onClick={() => copyMessage(message.id, message.content)}
                      disabled={isLoading}
                      aria-label="Copy response"
                      title="Copy response"
                    >
                      {isCopied ? (
                        <>
                          <Check size={13} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          Copy
                        </>
                      )}
                    </button>

                    {/* Regenerate */}
                    <button
                      type="button"
                      className="message-action-button"
                      onClick={() => regenerateMessage(message.id)}
                      disabled={isLoading}
                      aria-label="Regenerate response"
                      title="Regenerate response"
                    >
                      <RotateCcw size={13} />
                      Regenerate
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* =========================================================
          TYPING INDICATOR
      ========================================================= */}

      {isLoading && (
        <div className="message-row assistant-row">
          <div className="assistant-message-wrapper">
            <div className="message-avatar">🌱</div>

            <div className="assistant-content">
              <div className="message-role">AgriCare AI</div>

              <div className="typing-message">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageList;
