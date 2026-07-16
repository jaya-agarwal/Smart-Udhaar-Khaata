import { useEffect, useState, useMemo } from "react";
import { Plus, Search, Users } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import CustomerCard from "../components/customer/CustomerCard";
import AddCustomerForm from "../components/customer/AddCustomerForm";
import Sheet from "../components/common/Sheet";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import * as customerApi from "../api/customer.api";
import { formatCurrency } from "../utils/format";

export default function CustomerListPage() {
  const [customers, setCustomers] = useState(null);
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    try {
      const data = await customerApi.listCustomers();
      setCustomers(data);
    } catch (err) {
      setError(err.response?.data?.error || "Could not load customers");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    if (!customers) return [];
    if (!query.trim()) return customers;
    return customers.filter((c) =>
      c.name.toLowerCase().includes(query.trim().toLowerCase())
    );
  }, [customers, query]);

  const totalDue = useMemo(
    () => (customers ?? []).reduce((sum, c) => sum + Math.max(c.balance, 0), 0),
    [customers]
  );

  const handleAddCustomer = async (data) => {
    setSubmitting(true);
    try {
      await customerApi.createCustomer(data);
      await refresh();
      setSheetOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || "Could not add customer");
    }
    setSubmitting(false);
  };

  return (
    <AppShell>
      <div className="pt-4 pb-2">
        <div className="bg-bahi text-paper rounded-2xl px-5 py-5 mb-5">
          <p className="text-xs uppercase tracking-wide text-paper/70 mb-1">
            Total udhaar outstanding
          </p>
          <p className="font-mono font-tabular text-3xl font-semibold">
            {customers ? formatCurrency(totalDue) : "—"}
          </p>
          <p className="text-xs text-paper/70 mt-1.5">
            Across {customers?.length ?? 0} customers
          </p>
        </div>

        <div className="flex items-center gap-2.5 mb-1">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-soft"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer"
              className="w-full rounded-xl border border-rule bg-white pl-10 pr-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-soft/60 focus:border-bahi focus:outline-none focus:ring-2 focus:ring-bahi/15"
            />
          </div>
          <Button icon={Plus} onClick={() => setSheetOpen(true)}>
            <span className="hidden sm:inline">Add customer</span>
          </Button>
        </div>

        {error && <p className="text-xs text-due mt-2">{error}</p>}
      </div>

      {customers === null ? (
        <Loader label="Loading your khata…" />
      ) : filtered.length === 0 ? (
        customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers yet"
            description="Add your first customer to start tracking udhaar."
            action={
              <Button
                icon={Plus}
                onClick={() => setSheetOpen(true)}
                className="mt-2"
              >
                Add customer
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Search}
            title="No matches"
            description={`No customer found for "${query}"`}
          />
        )
      ) : (
        <div className="bg-white border border-rule rounded-2xl px-4">
          {filtered.map((c) => (
            <CustomerCard key={c.id} customer={c} />
          ))}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Add customer"
      >
        <AddCustomerForm onSubmit={handleAddCustomer} submitting={submitting} />
      </Sheet>
    </AppShell>
  );
}
