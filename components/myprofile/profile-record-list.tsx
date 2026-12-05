"use client";

type Field = {
  key: string;
  label: string;
  multiline?: boolean;
  wide?: boolean;
};

export default function ProfileRecordList<T extends { id: string }>({
  items,
  fields,
  readOnly,
  addLabel,
  createItem,
  onChange,
}: {
  items: T[];
  fields: Field[];
  readOnly?: boolean;
  addLabel: string;
  createItem: () => T;
  onChange: (next: T[]) => void;
}) {
  const update = (id: string, key: string, value: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [key]: value } : item)));
  };

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-white/5">
          <div className="grid gap-2 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className={`block ${field.wide || field.multiline ? "sm:col-span-2" : ""}`}>
                <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{field.label}</span>
                {field.multiline ? (
                  <textarea
                    rows={3}
                    disabled={readOnly}
                    value={String((item as Record<string, unknown>)[field.key] || "")}
                    onChange={(event) => update(item.id, field.key, event.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-100"
                  />
                ) : (
                  <input
                    disabled={readOnly}
                    value={String((item as Record<string, unknown>)[field.key] || "")}
                    onChange={(event) => update(item.id, field.key, event.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-100"
                  />
                )}
              </label>
            ))}
          </div>
          {!readOnly && (
            <button type="button" onClick={() => onChange(items.filter((entry) => entry.id !== item.id))} className="text-xs font-medium text-red-600 dark:text-red-300">
              Remove
            </button>
          )}
        </div>
      ))}
      {!readOnly && (
        <button type="button" onClick={() => onChange([...items, createItem()])} className="text-xs font-medium text-blue-700 dark:text-sky-300">
          {addLabel}
        </button>
      )}
      {readOnly && items.length === 0 && <p className="text-xs italic text-slate-400">Nothing added yet.</p>}
    </div>
  );
}
