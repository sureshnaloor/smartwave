"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DirectoryOrder } from "@/lib/admin/account-directory";
import type { EnableTarget } from "./enable-access-form";

function formatWhen(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function OrderRows({
  orders,
  onEnable,
  onPrinted,
}: {
  orders: DirectoryOrder[];
  onEnable: (target: EnableTarget) => void;
  onPrinted: () => void;
}) {
  const [printingId, setPrintingId] = useState("");

  const printCard = async (order: DirectoryOrder) => {
    setPrintingId(order.orderId);
    try {
      await fetch("/api/admin/directory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: order.email, orderId: order.orderId }),
      });
      const params = new URLSearchParams({ email: order.email, orderId: order.orderId });
      window.open(`/admin/orders/print?${params.toString()}`, "_blank", "noopener");
      onPrinted();
    } finally {
      setPrintingId("");
    }
  };

  if (orders.length === 0) {
    return <p className="p-4 text-xs text-slate-500">No orders yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left text-xs">
        <thead className="bg-slate-50 text-slate-500 dark:bg-white/5 dark:text-slate-400">
          <tr>
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Email</th>
            <th className="px-3 py-2 font-medium">Order</th>
            <th className="px-3 py-2 font-medium">Payment</th>
            <th className="px-3 py-2 font-medium">Ship to</th>
            <th className="px-3 py-2 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={`${order.email}-${order.orderId}-${order.paymentId}`} className="border-t border-slate-200 dark:border-slate-700">
              <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{formatWhen(order.orderedAt)}</td>
              <td className="px-3 py-2 text-slate-900 dark:text-slate-100">
                <p>{order.email}</p>
                {order.name && <p className="text-slate-500">{order.name}</p>}
              </td>
              <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                <p>{order.items || "—"}</p>
                <p className="text-slate-500">{order.orderId} · {order.status}</p>
              </td>
              <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                <p>{[order.currency, order.total].filter(Boolean).join(" ") || "—"}</p>
                {order.paymentId && <p className="text-slate-500">{order.paymentId}</p>}
              </td>
              <td className="max-w-[220px] px-3 py-2 text-slate-600 dark:text-slate-300">{order.shipping || "—"}</td>
              <td className="px-3 py-2">
                <div className="flex flex-col items-start gap-1">
                  {order.paid ? (
                    <>
                      {order.access === "Enabled" ? (
                        <span className="text-slate-500">Enabled</span>
                      ) : (
                        <Button type="button" className="h-7 bg-primary px-2 text-xs text-primary-foreground" onClick={() => onEnable({
                          email: order.email,
                          plan: order.plan,
                          reference: order.paymentId || order.orderId,
                          amount: order.total,
                          currency: order.currency,
                          paidOn: order.paidOn,
                        })}>
                          Enable
                        </Button>
                      )}
                      {order.physicalCard && (
                        <Button type="button" variant="outline" className="h-7 px-2 text-xs" disabled={printingId === order.orderId} onClick={() => printCard(order)}>
                          {order.printStatus === "printed" ? "Print again" : "Print card"}
                        </Button>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-500">Awaiting payment</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
