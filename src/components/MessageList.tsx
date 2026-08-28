import ReactMarkdown from "react-markdown";
import type { Message } from "../App";

type MessageListProps = {
  messages: Message[];
  isLoading?: boolean;
};

function MessageList({ messages, isLoading = false }: MessageListProps) {
  return (
    <div className="message-list">
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message.id}
            className={`message-row ${isUser ? "user-row" : "assistant-row"}`}
          >
            <div
              className={`message ${
                isUser ? "user-message" : "assistant-message"
              }`}
            >
              {!isUser && <div className="assistant-avatar">🌱</div>}

              <div className="message-body">
                <div className="message-role">
                  {isUser ? "You" : "AgriCare AI"}
                </div>

                <div className="message-text">
                  {isUser ? (
                    <p>{message.content}</p>
                  ) : (
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div className="message-row assistant-row">
          <div className="message assistant-message">
            <div className="assistant-avatar">🌱</div>

            <div className="message-body">
              <div className="message-role">AgriCare AI</div>

              <div className="typing-indicator">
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
