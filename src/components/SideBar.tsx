import {
  MessageSquare,
  Plus,
  Trash2,
  Sun,
  Moon,
  Leaf,
  PanelLeftClose,
} from "lucide-react";

import type { Chat } from "../types";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  chats: Chat[];
  onOpenChat: (chat: Chat) => void;
  onDeleteChat: (chatId: string) => void;
  currentChatId: string | null;
  darkMode: boolean;
  onToggleTheme: () => void;
};

function SideBar({
  open,
  onClose,
  onNewChat,
  chats,
  onOpenChat,
  onDeleteChat,
  currentChatId,
  darkMode,
  onToggleTheme,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${open ? "" : "closed"}`}>
      {/* =====================================================
          TOP
      ===================================================== */}

      <div className="sidebar-top">
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={17} />
          </div>

          {open && (
            <div className="brand-text">
              <span>AgriCare AI</span>
              <small>SMART FARMING ASSISTANT</small>
            </div>
          )}
        </div>

        {open && (
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PanelLeftClose size={17} />
          </button>
        )}
      </div>

      {/* =====================================================
          NEW CHAT
      ===================================================== */}

      <button
        className="new-chat"
        type="button"
        onClick={onNewChat}
        title="New chat"
      >
        <Plus size={17} />

        {open && <span>New chat</span>}
      </button>

      {/* =====================================================
          CHAT HISTORY
      ===================================================== */}

      {open && (
        <div className="history">
          <p className="history-label">Recent chats</p>

          {chats.length === 0 ? (
            <div className="history-empty">
              <MessageSquare size={14} />

              <span>Your conversations will appear here.</span>
            </div>
          ) : (
            <div className="chat-history-list">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`history-item ${
                    currentChatId === chat.id ? "active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="history-chat-button"
                    onClick={() => onOpenChat(chat)}
                    title={chat.title}
                  >
                    <MessageSquare size={14} />

                    <span>{chat.title}</span>
                  </button>

                  <button
                    type="button"
                    className="history-delete"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    aria-label={`Delete ${chat.title}`}
                    title="Delete chat"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================
          SIDEBAR BOTTOM
      ===================================================== */}

      <div className="sidebar-bottom">
        <button
          className="theme-button"
          type="button"
          onClick={onToggleTheme}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}

          {open && <span>{darkMode ? "Light mode" : "Dark mode"}</span>}
        </button>

        {open && (
          <div className="sidebar-footer">
            <div className="avatar">V</div>

            <div>
              <strong>AgriCare AI</strong>
              <span>AI farming assistant</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default SideBar;
