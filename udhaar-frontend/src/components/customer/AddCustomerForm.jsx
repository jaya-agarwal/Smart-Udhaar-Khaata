import { useState } from "react";
import Button from "../common/Button";
import Field, { inputClass } from "../common/Field";

export default function AddCustomerForm({ onSubmit, submitting }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!name.trim()) next.name = "Enter customer's name";
    if (!/^\d{10}$/.test(phone.replace(/\D/g, "")))
      next.phone = "Enter a valid 10-digit number";
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit({ name, phone });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Field label="Customer name" error={errors.name}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ramesh Yadav"
          className={inputClass}
          autoFocus
        />
      </Field>

      <Field label="Phone number (for WhatsApp reminders)" error={errors.phone}>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="10-digit mobile number"
          className={`${inputClass} font-mono`}
        />
      </Field>

      <Button type="submit" full size="lg" disabled={submitting}>
        {submitting ? "Adding…" : "Add customer"}
      </Button>
    </form>
  );
}
