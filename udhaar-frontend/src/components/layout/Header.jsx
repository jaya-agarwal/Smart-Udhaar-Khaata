import { ArrowLeft, LogOut, WifiOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";

export default function Header({ title, subtitle, showBack = false }) {
  const navigate = useNavigate();
  const { shopkeeper, logout } = useAuth();
  const isOnline = useOnlineStatus();

  return (
    <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-3.5 flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="shrink-0 h-9 w-9 flex items-center justify-center rounded-full hover:bg-charcoal/5 -ml-1.5"
          >
            <ArrowLeft size={19} className="text-charcoal" />
          </button>
        )}

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-lg leading-tight text-charcoal truncate">
            {title ?? shopkeeper?.shopName ?? "Khata"}
          </h1>
          {subtitle && (
            <p className="text-xs text-charcoal-soft truncate">{subtitle}</p>
          )}
        </div>

        {!isOnline && (
          <span className="flex items-center gap-1 text-xs font-medium text-due bg-due-light px-2.5 py-1 rounded-full shrink-0">
            <WifiOff size={13} />
            <span className="hidden sm:inline">Offline</span>
          </span>
        )}

        {!showBack && shopkeeper && (
          <button
            onClick={logout}
            aria-label="Log out"
            className="shrink-0 h-9 w-9 flex items-center justify-center rounded-full hover:bg-charcoal/5"
          >
            <LogOut size={17} className="text-charcoal-soft" />
          </button>
        )}
      </div>
    </header>
  );
}
