import { X } from "lucide-react";
import { useEffect } from "react";

export default function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-charcoal/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full sm:max-w-md bg-paper rounded-t-2xl sm:rounded-2xl border border-rule shadow-xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-paper flex items-center justify-between px-5 py-4 border-b border-rule">
          <h2 className="font-display text-lg text-charcoal">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-charcoal/5"
          >
            <X size={18} className="text-charcoal-soft" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
