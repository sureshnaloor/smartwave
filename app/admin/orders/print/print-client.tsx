"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { DirectoryOrder } from "@/lib/admin/account-directory";

export default function PrintOrderPage() {
  const params = useSearchParams();
  const email = params.get("email") || "";
  const orderId = params.get("orderId") || "";
  const [order, setOrder] = useState<DirectoryOrder | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetch("/api/admin/directory?view=orders")
      .then((response) => response.json())
      .then((data) => {
        const match = (data.orders || []).find((row: DirectoryOrder) => row.email === email && row.orderId === orderId);
        setOrder(match || null);
        setMissing(!match);
      })
      .catch(() => setMissing(true));
  }, [email, orderId]);

  if (missing) return <p className="p-6 text-sm text-slate-600">This order is not available to print.</p>;
  if (!order) return <p className="p-6 text-sm text-slate-500">Loading card sheet...</p>;

  return (
    <article className="mx-auto max-w-lg space-y-4 bg-white p-8 text-slate-900 print:p-0">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">SmartWave card print sheet</p>
        <h1 className="text-xl font-semibold">{order.name || order.email}</h1>
        <p className="text-sm">{order.email}</p>
      </header>
      <p className="text-sm">{order.items}</p>
      <p className="text-sm">Order {order.orderId}</p>
      <p className="text-sm">Payment {[order.currency, order.total].filter(Boolean).join(" ")} {order.paymentId}</p>
      <p className="text-sm">Ship to {order.shipping || "No shipping address"}</p>
      <button type="button" onClick={() => window.print()} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground print:hidden">
        Print
      </button>
    </article>
  );
}
