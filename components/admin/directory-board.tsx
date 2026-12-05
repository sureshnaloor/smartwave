"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminSectionNav } from "./admin-section-nav";
import { AccountRows } from "./account-rows";
import { OrderRows } from "./order-rows";
import { EnableAccessForm, type EnableTarget } from "./enable-access-form";
import type { DirectoryAccount, DirectoryOrder } from "@/lib/admin/account-directory";

const copy = {
  accounts: {
    title: "All registrations",
    detail: "Every registered email, newest first, with the latest payment and an enable action.",
  },
  orders: {
    title: "Orders",
    detail: "A row is an order only after the payment gateway confirms success. Unpaid checkouts stay labeled as cart attempts.",
  },
  free: {
    title: "Free registrations",
    detail: "Accounts with no order yet, newest registration first.",
  },
} as const;

export function DirectoryBoard({ mode }: { mode: keyof typeof copy }) {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [accounts, setAccounts] = useState<DirectoryAccount[]>([]);
  const [orders, setOrders] = useState<DirectoryOrder[]>([]);
  const [target, setTarget] = useState<EnableTarget | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const view = mode === "orders" ? "orders" : mode === "free" ? "free" : "accounts";
    const response = await fetch(`/api/admin/directory?view=${view}`);
    if (response.status === 403) {
      setAllowed(false);
      return;
    }
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not load this list");
      setAllowed(true);
      return;
    }
    setAllowed(true);
    setAccounts(data.accounts || []);
    setOrders(data.orders || []);
  };

  useEffect(() => {
    void load();
  }, [mode]);

  if (allowed === null) return <p className="text-sm text-slate-500">Loading...</p>;

  if (!allowed) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{copy[mode].title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Sign in as the super admin to open this list.</p>
        <Link href="/admin/super" className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
          Super admin sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AdminSectionNav />
      <div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{copy[mode].title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{copy[mode].detail}</p>
      </div>
      {message && <p className="text-xs text-emerald-700 dark:text-emerald-300">{message}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {target && (
        <EnableAccessForm
          target={target}
          onClose={() => setTarget(null)}
          onSaved={(saved) => {
            setMessage(saved);
            setTarget(null);
            void load();
          }}
        />
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#121a2b]">
        {mode === "orders" ? (
          <OrderRows orders={orders} onEnable={setTarget} onPrinted={() => void load()} />
        ) : (
          <AccountRows accounts={accounts} onEnable={setTarget} />
        )}
      </section>
    </div>
  );
}
