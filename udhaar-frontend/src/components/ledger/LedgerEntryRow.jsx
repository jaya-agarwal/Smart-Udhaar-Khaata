import { Clock } from "lucide-react";
import { formatCurrency, formatFullDate } from "../../utils/format";

export default function LedgerEntryRow({ entry }) {
  const isCredit = entry.type === "credit";

  return (
    <div
      className={`ledger-row ${
        isCredit ? "ledger-row--credit" : "ledger-row--payment"
      } flex items-start gap-3 py-3.5 pl-4 pr-1`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-medium uppercase tracking-wide px-1.5 py-0.5 rounded ${
              isCredit ? "bg-ink/10 text-ink" : "bg-paid-light text-paid"
            }`}
          >
            {isCredit ? "Udhaar" : "Payment"}
          </span>
          {!entry.synced && (
            <span className="flex items-center gap-1 text-[11px] text-charcoal-soft">
              <Clock size={11} /> Pending sync
            </span>
          )}
        </div>
        {entry.note && (
          <p className="text-sm text-charcoal mt-1">{entry.note}</p>
        )}
        <p className="text-xs text-charcoal-soft mt-1">
          {formatFullDate(entry.createdAt)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={`font-mono font-tabular font-semibold text-sm ${
            isCredit ? "text-ink" : "text-paid"
          }`}
        >
          {isCredit ? "+" : "−"}
          {formatCurrency(entry.amount)}
        </p>
        <p className="text-[11px] text-charcoal-soft font-mono font-tabular mt-0.5">
          bal {formatCurrency(entry.runningBalance)}
        </p>
      </div>
    </div>
  );
}
