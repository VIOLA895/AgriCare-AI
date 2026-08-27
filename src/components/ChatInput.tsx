import { useState } from "react";
import { ArrowUp, Paperclip } from "lucide-react";

type ChatInputProps = {
  onSend: (message: string) => void;
  disabled?: boolean;
};

function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState("");

  const submit = () => {
    const value = input.trim();

    if (!value || disabled) return;

    onSend(value);
    setInput("");
  };

  return (
    <div className="input-wrapper">
      <div className="input-box">
        <button
          className="attachment-button"
          aria-label="Attach image"
          title="Image upload coming soon"
          type="button"
          disabled={disabled}
        >
          <Paperclip size={18} />
        </button>

        <textarea
          value={input}
          disabled={disabled}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={
            disabled
              ? "AgriCare AI is thinking..."
              : "Ask AgriCare AI about your farm..."
          }
          rows={1}
        />

        <button
          className="send-button"
          onClick={submit}
          disabled={!input.trim() || disabled}
          aria-label="Send message"
          type="button"
        >
          <ArrowUp size={18} />
        </button>
      </div>

      <p className="input-note">
        AI-generated agricultural guidance may not always be accurate. Verify
        important decisions with a qualified agricultural professional.
      </p>
    </div>
  );
}

export default ChatInput;
