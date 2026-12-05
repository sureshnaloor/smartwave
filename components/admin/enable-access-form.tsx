"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type EnableTarget = {
  email: string;
  plan?: string;
  reference?: string;
  amount?: string;
  currency?: string;
  paidOn?: string;
};

export function EnableAccessForm({
  target,
  onClose,
  onSaved,
}: {
  target: EnableTarget;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState({
    plan: target.plan || "",
    reference: target.reference || "",
    amount: target.amount || "",
    currency: target.currency || "",
    paidOn: target.paidOn || "",
    note: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/digital-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target.email, ...form }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not enable this profile");
      onSaved(data.profileFound ? "Full digital profile and wallet are enabled." : "Access is saved for this email.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not enable this profile");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#121a2b]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-900 dark:text-slate-100">Enable {target.email}</p>
        <button type="button" onClick={onClose} className="text-xs text-slate-500">Close</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input value={form.plan} placeholder="Plan or product" onChange={(event) => setField("plan", event.target.value)} className="h-8 text-xs" />
        <Input value={form.reference} placeholder="Payment reference" onChange={(event) => setField("reference", event.target.value)} className="h-8 text-xs" />
        <Input value={form.amount} placeholder="Amount" onChange={(event) => setField("amount", event.target.value)} className="h-8 text-xs" />
        <Input value={form.currency} placeholder="Currency" maxLength={3} onChange={(event) => setField("currency", event.target.value)} className="h-8 text-xs" />
        <Input type="date" value={form.paidOn} onChange={(event) => setField("paidOn", event.target.value)} className="h-8 text-xs" />
        <Input value={form.note} placeholder="Note" onChange={(event) => setField("note", event.target.value)} className="h-8 text-xs" />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button type="submit" disabled={busy} className="h-8 bg-primary text-xs text-primary-foreground">
        {busy ? "Saving" : "Enable"}
      </Button>
    </form>
  );
}
