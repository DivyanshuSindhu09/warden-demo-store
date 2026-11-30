// warden-demo-store/src/components/PromoCodeForm.tsx
import { useState } from "react";

type PromoResponse = {
  code: string;
  discountPercent: number;
  expiresAt: string;
};

type PromoCodeFormProps = {
  subtotal: number;
  onApplyDiscount: (finalTotal: number, code: string) => void;
};

export function PromoCodeForm({ subtotal, onApplyDiscount }: PromoCodeFormProps) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "applied" | "error">("idle");
  const [discount, setDiscount] = useState<number>(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch(`/api/promos/validate?code=${code}`);
      const data = (await res.json()) as PromoResponse;

      if (new Date(data.expiresAt) < new Date()) {
        setStatus("error");
        return;
      }

      const discountAmount = subtotal * (data.discountPercent / 100);
      const finalTotal = subtotal - discountAmount;

      setDiscount(discountAmount);
      setStatus("applied");
      onApplyDiscount(finalTotal, code);
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter promo code"
      />
      <button type="submit">Apply</button>

      {status === "applied" && (
        <p>
          Code <strong>{code}</strong> applied! You saved ${discount.toFixed(2)}.
        </p>
      )}
      {status === "error" && <p>Invalid or expired promo code.</p>}
    </form>
  );
}
