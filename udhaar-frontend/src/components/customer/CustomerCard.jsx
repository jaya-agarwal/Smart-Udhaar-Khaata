import { Link } from "react-router-dom";
import { formatCurrency, formatRelativeDate, initials } from "../../utils/format";

export default function CustomerCard({ customer }) {
  const isDue = customer.balance > 0;
  const isSettled = customer.balance === 0;

  return (
    <Link
      to={`/customers/${customer.id}`}
      className="flex items-center gap-3.5 py-3.5 px-1 border-b border-rule last:border-b-0 group"
    >
      <div className="shrink-0 h-11 w-11 rounded-full bg-bahi/10 text-bahi flex items-center justify-center font-display font-semibold text-sm">
        {initials(customer.name)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium text-charcoal truncate group-hover:text-bahi transition-colors">
          {customer.name}
        </p>
        <p className="text-xs text-charcoal-soft">
          {formatRelativeDate(customer.lastActivity)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={`font-mono font-tabular font-semibold text-sm ${
            isDue ? "text-due" : isSettled ? "text-charcoal-soft" : "text-paid"
          }`}
        >
          {formatCurrency(Math.abs(customer.balance))}
        </p>
        <p className="text-[11px] text-charcoal-soft mt-0.5">
          {isSettled ? "Settled" : isDue ? "due" : "advance"}
        </p>
      </div>
    </Link>
  );
}
