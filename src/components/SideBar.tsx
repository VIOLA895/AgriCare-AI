import { Leaf, Menu, Plus, Moon, Sun, MessageSquare, X } from "lucide-react";

import type { Chat } from "../App";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  chats: Chat[];
  onOpenChat: (chat: Chat) => void;
  darkMode: boolean;
  onToggleTheme: () => void;
};

function Sidebar({
  open,
  onClose,
  onNewChat,
  chats,
  onOpenChat,
  darkMode,
  onToggleTheme,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${open ? "" : "closed"}`}>
      {/* TOP */}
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
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={17} />
          </button>
        )}

        {!open && (
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Open sidebar"
          >
            <Menu size={17} />
          </button>
        )}
      </div>

      {/* NEW CHAT */}
      <button className="new-chat" onClick={onNewChat} title="New chat">
        <Plus size={17} />

        {open && <span>New chat</span>}
      </button>

      {/* CHAT HISTORY */}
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
                <button
                  key={chat.id}
                  className="history-chat"
                  onClick={() => onOpenChat(chat)}
                  title={chat.title}
                >
                  <MessageSquare size={14} />

                  <span>{chat.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BOTTOM */}
      <div className="sidebar-bottom">
        <button className="theme-button" onClick={onToggleTheme}>
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}

          {open && <span>{darkMode ? "Light mode" : "Dark mode"}</span>}
        </button>

        {open && (
          <div className="sidebar-footer">
            <div className="avatar">V</div>

            <div>
              <strong>AgriCare AI</strong>
              <span>Farm assistant</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
