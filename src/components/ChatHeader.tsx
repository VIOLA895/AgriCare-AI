import { Trash2, Sprout } from "lucide-react";

type ChatHeaderProps = {
  messageCount: number;
  onClear: () => void;
};

function ChatHeader({ messageCount, onClear }: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <div className="header-title">
        <div className="header-icon">
          <Sprout size={16} />
        </div>

        <div>
          <h1>AgriCare AI</h1>
          <span>Intelligent agricultural assistant</span>
        </div>
      </div>

      {messageCount > 0 && (
        <button className="clear-button" onClick={onClear}>
          <Trash2 size={15} />
          Clear
        </button>
      )}
    </header>
  );
}

export default ChatHeader;
