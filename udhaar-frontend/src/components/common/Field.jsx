export default function Field({ label, error, children }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-charcoal mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-due mt-1.5">{error}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-soft/60 focus:border-bahi focus:outline-none focus:ring-2 focus:ring-bahi/15 transition-shadow";
