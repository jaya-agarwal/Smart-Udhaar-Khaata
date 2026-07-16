import { useState } from "react";
import Button from "../common/Button";
import Field, { inputClass } from "../common/Field";

const TYPES = [
  { value: "credit", label: "Udhaar diya", hint: "Customer owes more" },
  { value: "payment", label: "Payment liya", hint: "Customer paid back" },
];

export default function AddEntryForm({ onSubmit, submitting }) {
  const [type, setType] = useState("credit");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!amount || numAmount <= 0) {
      setError("Enter an amount greater than 0");
      return;
    }
    setError("");
    onSubmit({ type, amount: numAmount, note });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Field label="Entry type">
        <div className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => setType(t.value)}
              className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                type === t.value
                  ? "border-bahi bg-bahi/5"
                  : "border-rule bg-white hover:bg-paper-dark"
              }`}
            >
              <p className="text-sm font-medium text-charcoal">{t.label}</p>
              <p className="text-xs text-charcoal-soft">{t.hint}</p>
            </button>
          ))}
        </div>
      </Field>

      <Field label="Amount (₹)" error={error}>
        <input
          type="number"
          inputMode="decimal"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          className={`${inputClass} font-mono text-base`}
          autoFocus
        />
      </Field>

      <Field label="Note (optional)">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Atta, chawal, tel"
          className={inputClass}
        />
      </Field>

      <Button type="submit" full size="lg" disabled={submitting}>
        {submitting ? "Saving…" : "Save entry"}
      </Button>
    </form>
  );
}
