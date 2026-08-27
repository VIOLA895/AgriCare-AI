import { Menu, Moon, Plus, Sprout, Sun, MessageSquare } from "lucide-react";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
};

function SideBar({
  open,
  onClose,
  onNewChat,
  darkMode,
  onToggleTheme,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${open ? "open" : "closed"}`}>
      <div className="sidebar-top">
        <div className="brand">
          <div className="brand-icon">
            <Sprout size={18} strokeWidth={2} />
          </div>

          {open && (
            <div className="brand-text">
              <span>AgriCare</span>
              <small>AI Assistant</small>
            </div>
          )}
        </div>

        {open && (
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <Menu size={19} />
          </button>
        )}
      </div>

      <button className="new-chat" onClick={onNewChat}>
        <Plus size={18} />

        {open && <span>New conversation</span>}
      </button>

      {open && (
        <div className="history">
          <p className="history-label">Recent conversations</p>

          <div className="history-empty">
            <MessageSquare size={15} />

            <span>Your conversations will appear here.</span>
          </div>
        </div>
      )}

      <div className="sidebar-bottom">
        <button
          className="theme-button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}

          {open && <span>{darkMode ? "Light mode" : "Dark mode"}</span>}
        </button>

        {open && (
          <div className="sidebar-footer">
            <div className="avatar">A</div>

            <div>
              <strong>AgriCare</strong>
              <span>Smart farming assistant</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default SideBar;
