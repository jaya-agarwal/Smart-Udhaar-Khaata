import { MessageCircle } from "lucide-react";
import Button from "../common/Button";
import { formatCurrency } from "../../utils/format";

export default function WhatsAppReminderButton({ customer, balance, shopName }) {
  if (balance <= 0) return null;

  const sendReminder = () => {
    const message = `Namaste ${customer.name} ji, aapka ${
      shopName || "hamare shop"
    } mein ${formatCurrency(balance)} baaki hai. Kripya jald hi chuka dijiyega. Dhanyavaad.`;
    const phone = customer.phone.replace(/\D/g, "");
    const url = `https://wa.me/91${phone.length === 10 ? phone : phone.slice(-10)}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Button variant="success" icon={MessageCircle} onClick={sendReminder} full>
      Send WhatsApp reminder
    </Button>
  );
}
