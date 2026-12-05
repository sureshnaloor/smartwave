"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { getProfile, generateAndUpdateShortUrl } from "@/app/_actions/profile";
import { saveAccomplishments } from "@/app/_actions/accomplishments";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  accomplishmentsPath,
  emptyAccomplishments,
  normalizeAccomplishments,
  type AccomplishmentItem,
  type AccomplishmentsData,
} from "@/lib/accomplishments";

function blankItem(): AccomplishmentItem {
  return {
    id: crypto.randomUUID().replace(/-/g, "").slice(0, 12),
    title: "",
    subtitle: "",
    start: "",
    end: "",
    description: "",
    url: "",
  };
}

function EntryFields({
  item,
  onChange,
  onRemove,
  subtitleLabel,
}: {
  item: AccomplishmentItem;
  onChange: (next: AccomplishmentItem) => void;
  onRemove: () => void;
  subtitleLabel: string;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-white/5">
      <div className="grid gap-2 sm:grid-cols-2">
        <Input value={item.title} placeholder="Title" onChange={(event) => onChange({ ...item, title: event.target.value })} className="h-9 text-sm" />
        <Input value={item.subtitle} placeholder={subtitleLabel} onChange={(event) => onChange({ ...item, subtitle: event.target.value })} className="h-9 text-sm" />
        <Input value={item.start} placeholder="Start" onChange={(event) => onChange({ ...item, start: event.target.value })} className="h-9 text-sm" />
        <Input value={item.end} placeholder="End" onChange={(event) => onChange({ ...item, end: event.target.value })} className="h-9 text-sm" />
      </div>
      <Textarea value={item.description} placeholder="Description" onChange={(event) => onChange({ ...item, description: event.target.value })} className="min-h-20 text-sm" />
      <Input value={item.url} placeholder="Link (optional)" onChange={(event) => onChange({ ...item, url: event.target.value })} className="h-9 text-sm" />
      <button type="button" onClick={onRemove} className="text-xs font-medium text-red-600 dark:text-red-300">
        Remove
      </button>
    </div>
  );
}

export default function AccomplishmentsEditor() {
  const { data: session, status } = useSession();
  const email = session?.user?.email;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shorturl, setShorturl] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [form, setForm] = useState<AccomplishmentsData>(emptyAccomplishments());

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/accomplishments");
      return;
    }
    if (status !== "authenticated" || !email) return;

    let cancelled = false;
    const load = async () => {
      let profile = await getProfile(email);
      if (!profile?.shorturl) {
        const created = await generateAndUpdateShortUrl(email);
        if (created.success) profile = await getProfile(email);
      }
      if (cancelled) return;
      const data = normalizeAccomplishments(profile?.accomplishments);
      setForm(data);
      setSkillsText(data.skills.join(", "));
      setShorturl(profile?.shorturl || "");
      setLoading(false);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [status, email, router]);

  const updateList = (key: "experience" | "education" | "highlights", items: AccomplishmentItem[]) => {
    setForm((current) => ({ ...current, [key]: items }));
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = normalizeAccomplishments({
        ...form,
        skills: skillsText.split(",").map((skill) => skill.trim()).filter(Boolean),
      });
      const result = await saveAccomplishments(payload);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setShorturl(result.shorturl);
      setForm(payload);
      toast.success("Accomplishments saved");
    } finally {
      setSaving(false);
    }
  };

  if (loading || status === "loading") return <LoadingSpinner />;

  const lists: { key: "experience" | "education" | "highlights"; label: string; subtitle: string }[] = [
    { key: "experience", label: "Experience", subtitle: "Company" },
    { key: "education", label: "Education", subtitle: "School" },
    { key: "highlights", label: "Accomplishments", subtitle: "Organization" },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Resume & accomplishments</h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">This page is public and linked from your digital profile and wallet.</p>
        </div>
        {shorturl && (
          <Link href={accomplishmentsPath(shorturl)} className="text-xs font-medium text-blue-700 dark:text-sky-300">
            View public page
          </Link>
        )}
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#121a2b]">
        <Input value={form.headline} placeholder="Headline" onChange={(event) => setForm({ ...form, headline: event.target.value })} className="h-9 text-sm" />
        <Textarea value={form.summary} placeholder="Summary" onChange={(event) => setForm({ ...form, summary: event.target.value })} className="min-h-28 text-sm" />
        <Input value={form.resumeUrl} placeholder="Resume link (https://)" onChange={(event) => setForm({ ...form, resumeUrl: event.target.value })} className="h-9 text-sm" />
        <Input value={skillsText} placeholder="Skills, separated by commas" onChange={(event) => setSkillsText(event.target.value)} className="h-9 text-sm" />

        {lists.map((list) => (
          <section key={list.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">{list.label}</h2>
              <button
                type="button"
                className="text-xs font-medium text-blue-700 dark:text-sky-300"
                onClick={() => updateList(list.key, [...form[list.key], blankItem()])}
              >
                Add
              </button>
            </div>
            {form[list.key].map((item, index) => (
              <EntryFields
                key={item.id}
                item={item}
                subtitleLabel={list.subtitle}
                onChange={(next) => {
                  const copy = [...form[list.key]];
                  copy[index] = next;
                  updateList(list.key, copy);
                }}
                onRemove={() => updateList(list.key, form[list.key].filter((entry) => entry.id !== item.id))}
              />
            ))}
          </section>
        ))}

        <Button type="button" onClick={save} disabled={saving} className="h-9 bg-primary text-sm text-primary-foreground hover:bg-primary/90">
          {saving ? "Saving" : "Save"}
        </Button>
      </div>
    </div>
  );
}
