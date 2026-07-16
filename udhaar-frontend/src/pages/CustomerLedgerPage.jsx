import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Plus, Receipt } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import LedgerEntryRow from "../components/ledger/LedgerEntryRow";
import AddEntryForm from "../components/ledger/AddEntryForm";
import WhatsAppReminderButton from "../components/ledger/WhatsAppReminderButton";
import Sheet from "../components/common/Sheet";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import * as ledgerApi from "../api/ledger.api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/format";

export default function CustomerLedgerPage() {
  const { id } = useParams();
  const { shopkeeper } = useAuth();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    try {
      const result = await ledgerApi.getLedger(id);
      setData(result);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else setError(err.response?.data?.error || "Could not load ledger");
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (notFound) return <Navigate to="/customers" replace />;

  const handleAddEntry = async ({ type, amount, note }) => {
    setSubmitting(true);
    try {
      await ledgerApi.addEntry(id, { type, amount, note });
      await refresh();
      setSheetOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || "Could not save entry");
    }
    setSubmitting(false);
  };

  const balance = data?.balance ?? 0;
  const isDue = balance > 0;

  return (
    <AppShell
      showBack
      title={data?.customer?.name}
      subtitle={data?.customer?.phone}
    >
      {data === null ? (
        <Loader label="Opening ledger…" />
      ) : (
        <>
          <div className="pt-4 pb-2">
            <div
              className={`rounded-2xl px-5 py-5 mb-4 ${
                isDue ? "bg-due text-paper" : "bg-paid text-paper"
              }`}
            >
              <p className="text-xs uppercase tracking-wide text-paper/70 mb-1">
                {isDue ? "Balance due" : balance < 0 ? "Advance paid" : "Settled up"}
              </p>
              <p className="font-mono font-tabular text-3xl font-semibold">
                {formatCurrency(Math.abs(balance))}
              </p>
            </div>

            <div className={`grid gap-2.5 mb-5 ${isDue ? "grid-cols-2" : "grid-cols-1"}`}>
              <Button icon={Plus} onClick={() => setSheetOpen(true)} size="lg">
                Add entry
              </Button>
              {isDue && (
                <WhatsAppReminderButton
                  customer={data.customer}
                  balance={balance}
                  shopName={shopkeeper?.shopName}
                />
              )}
            </div>

            {error && <p className="text-xs text-due mb-3">{error}</p>}
          </div>

          {data.entries.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No entries yet"
              description="Add the first udhaar or payment entry for this customer."
            />
          ) : (
            <div className="bg-white border border-rule rounded-2xl px-4">
              {data.entries.map((entry) => (
                <LedgerEntryRow key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="New entry"
      >
        <AddEntryForm onSubmit={handleAddEntry} submitting={submitting} />
      </Sheet>
    </AppShell>
  );
}
