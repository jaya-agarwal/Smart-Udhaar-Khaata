export default function Loader({ label = "Loading" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-charcoal-soft">
      <div className="h-8 w-8 rounded-full border-2 border-rule border-t-bahi animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
