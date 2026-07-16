import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookText } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
import Field, { inputClass } from "../components/common/Field";

export default function LoginPage() {
  const { login, signup, authError } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // 'login' | 'signup'
  const [form, setForm] = useState({ shopName: "", name: "", phone: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (mode === "signup") {
      if (!form.shopName.trim()) next.shopName = "Enter your shop's name";
      if (!form.name.trim()) next.name = "Enter your name";
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, "")))
      next.phone = "Enter a valid 10-digit number";
    if (!form.password || form.password.length < 6)
      next.password = "Password must be at least 6 characters";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const ok =
      mode === "signup" ? await signup(form) : await login(form);
    setSubmitting(false);
    if (ok) navigate("/customers");
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-bahi text-paper flex items-center justify-center mb-4">
            <BookText size={26} strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl text-charcoal">Khata</h1>
          <p className="text-sm text-charcoal-soft mt-1">
            Aapka digital udhaar register
          </p>
        </div>

        <div className="bg-white border border-rule rounded-2xl p-5 sm:p-6">
          <div className="flex rounded-xl bg-paper-dark p-1 mb-5">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 text-sm font-medium py-2 rounded-lg transition-colors ${
                mode === "login" ? "bg-white text-bahi shadow-sm" : "text-charcoal-soft"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 text-sm font-medium py-2 rounded-lg transition-colors ${
                mode === "signup" ? "bg-white text-bahi shadow-sm" : "text-charcoal-soft"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <>
                <Field label="Shop name" error={errors.shopName}>
                  <input
                    type="text"
                    value={form.shopName}
                    onChange={update("shopName")}
                    placeholder="e.g. Sharma General Store"
                    className={inputClass}
                  />
                </Field>

                <Field label="Your name" error={errors.name}>
                  <input
                    type="text"
                    value={form.name}
                    onChange={update("name")}
                    placeholder="e.g. Vinod Sharma"
                    className={inputClass}
                  />
                </Field>
              </>
            )}

            <Field label="Mobile number" error={errors.phone}>
              <input
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={update("phone")}
                placeholder="10-digit mobile number"
                className={`${inputClass} font-mono`}
              />
            </Field>

            <Field label="Password" error={errors.password}>
              <input
                type="password"
                value={form.password}
                onChange={update("password")}
                placeholder="At least 6 characters"
                className={inputClass}
              />
            </Field>

            {authError && (
              <p className="text-xs text-due mb-4 -mt-2">{authError}</p>
            )}

            <Button type="submit" full size="lg" className="mt-1" disabled={submitting}>
              {submitting
                ? "Please wait…"
                : mode === "signup"
                ? "Create account"
                : "Log in"}
            </Button>
          </form>
        </div>

        <p className="text-xs text-charcoal-soft text-center mt-6">
          Your ledger is securely stored and synced to your account.
        </p>
      </div>
    </div>
  );
}
