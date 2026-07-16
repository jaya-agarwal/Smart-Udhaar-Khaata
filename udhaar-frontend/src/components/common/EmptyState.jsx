export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 py-16 px-6">
      {Icon && (
        <div className="h-14 w-14 rounded-full bg-paper-dark flex items-center justify-center mb-1">
          <Icon size={26} strokeWidth={1.75} className="text-bahi" />
        </div>
      )}
      <h3 className="font-display text-lg text-charcoal">{title}</h3>
      <p className="text-sm text-charcoal-soft max-w-xs">{description}</p>
      {action}
    </div>
  );
}
