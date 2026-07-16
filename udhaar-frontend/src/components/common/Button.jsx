const variants = {
  primary:
    "bg-bahi text-paper hover:bg-bahi-dark active:bg-bahi-dark disabled:opacity-50",
  secondary:
    "bg-transparent text-bahi border border-bahi hover:bg-bahi/5 disabled:opacity-50",
  ghost:
    "bg-transparent text-charcoal-soft hover:bg-charcoal/5 disabled:opacity-50",
  success:
    "bg-paid text-paper hover:bg-paid/90 disabled:opacity-50",
};

const sizes = {
  sm: "text-sm px-3 py-1.5",
  md: "text-sm px-4 py-2.5",
  lg: "text-base px-5 py-3.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  full = false,
  className = "",
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${
        variants[variant]
      } ${sizes[size]} ${full ? "w-full" : ""} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === "lg" ? 20 : 16} strokeWidth={2.25} />}
      {children}
    </button>
  );
}
