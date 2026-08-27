import { Sprout } from "lucide-react";
import type { Message } from "../App";

type MessageListProps = {
  messages: Message[];
  isLoading: boolean;
};

function MessageList({
  messages,
  isLoading,
}: MessageListProps) {
  return (
    <div className="messages">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message-row ${message.role}`}
        >
          <div className="message-avatar">
            {message.role === "user" ? (
              "A"
            ) : (
              <Sprout size={15} />
            )}
          </div>

          <div className="message-content">
            {message.content}
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="message-row assistant">
          <div className="message-avatar">
            <Sprout size={15} />
          </div>

          <div className="message-content typing-message">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageList;