"use client";

import { Button } from "@/components/ui/button";
import type { DirectoryAccount } from "@/lib/admin/account-directory";
import type { EnableTarget } from "./enable-access-form";

function formatWhen(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function AccountRows({
  accounts,
  onEnable,
}: {
  accounts: DirectoryAccount[];
  onEnable: (target: EnableTarget) => void;
}) {
  if (accounts.length === 0) {
    return <p className="p-4 text-xs text-slate-500">No accounts in this list.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead className="bg-slate-50 text-slate-500 dark:bg-white/5 dark:text-slate-400">
          <tr>
            <th className="px-3 py-2 font-medium">Registered</th>
            <th className="px-3 py-2 font-medium">Email</th>
            <th className="px-3 py-2 font-medium">Name</th>
            <th className="px-3 py-2 font-medium">Payment</th>
            <th className="px-3 py-2 font-medium">Access</th>
            <th className="px-3 py-2 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr key={account.email} className="border-t border-slate-200 dark:border-slate-700">
              <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{formatWhen(account.registeredAt)}</td>
              <td className="px-3 py-2 text-slate-900 dark:text-slate-100">{account.email}</td>
              <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                <p>{account.name || "—"}</p>
                {account.company && <p className="text-slate-500">{account.company}</p>}
              </td>
              <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{account.payment}</td>
              <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{account.access}</td>
              <td className="px-3 py-2">
                {account.access === "Enabled" ? (
                  <span className="text-slate-500">Enabled</span>
                ) : (
                  <Button
                    type="button"
                    className="h-7 bg-primary px-2 text-xs text-primary-foreground"
                    onClick={() => onEnable(account)}
                  >
                    Enable
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
