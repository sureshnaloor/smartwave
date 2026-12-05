"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { AlertTriangle, Crown, LayoutGrid, Lock, ShieldAlert } from "lucide-react";
import { getProfile, generateAndUpdateShortUrl } from "@/app/_actions/profile";
import { saveAccomplishments } from "@/app/_actions/accomplishments";
import { getMyDigitalAccess } from "@/app/_actions/digital-access";
import type { DigitalAccessState } from "@/lib/digital-access";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

function formatDateLabel(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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
  const [access, setAccess] = useState<DigitalAccessState | null>(null);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/accomplishments");
      return;
    }
    if (status !== "authenticated" || !email) return;

    let cancelled = false;
    const load = async () => {
      const [accessState, loadedProfile] = await Promise.all([
        getMyDigitalAccess().catch(() => null),
        getProfile(email),
      ]);
      let profile = loadedProfile;
      if (!profile?.shorturl) {
        const created = await generateAndUpdateShortUrl(email);
        if (created.success) profile = await getProfile(email);
      }
      if (cancelled) return;
      setAccess(accessState);
      const data = normalizeAccomplishments(
        accessState?.resumePhase === "purged" ? undefined : profile?.accomplishments
      );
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

  const trialEndLabel = formatDateLabel(access?.trialEndsAt);
  const graceEndLabel = formatDateLabel(access?.resumeGraceEndsAt);
  const isPaid = Boolean(access?.isPaid);
  const resumePhase = access?.resumePhase;

  if (resumePhase === "purged") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-950 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-100"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="space-y-2">
              <h1 className="text-base font-semibold">
                Resume &amp; Accomplishments Page No Longer Available
              </h1>
              <p className="text-sm leading-relaxed">
                Your 14-day free trial and 30-day post-trial retention window ended
                {graceEndLabel ? ` on ${graceEndLabel}` : ""}. Your Resume &amp; Accomplishments
                data has been permanently removed and this page is no longer available to free
                users.
              </p>
              <p className="text-xs leading-relaxed text-red-900/80 dark:text-red-200/80">
                Upgrade to a paid SmartWave membership to restore your Resume &amp; Accomplishments
                page and unlock drag-and-drop custom layout redesign.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/profile?section=pricing">Upgrade to Paid Membership</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/myprofile">Back to Profile</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const lists: { key: "experience" | "education" | "highlights"; label: string; subtitle: string }[] = [
    { key: "experience", label: "Experience", subtitle: "Company" },
    { key: "education", label: "Education", subtitle: "School" },
    { key: "highlights", label: "Accomplishments", subtitle: "Organization" },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      {/* Trial / 30-day retention alert banners */}
      {resumePhase === "trial" && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/35 dark:text-amber-100"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="text-sm font-semibold">
                  14-Day Free Trial ({access?.daysLeft} {access?.daysLeft === 1 ? "day" : "days"}{" "}
                  left{trialEndLabel ? ` · ends ${trialEndLabel}` : ""})
                </p>
                <p>
                  Drag-and-drop custom layout redesign is available once you upgrade to a{" "}
                  <strong>paid membership</strong> (not during the 14-day trial).
                </p>
                <p>
                  <strong>30-Day Data Retention Notice:</strong> Unless you become a paid member
                  within 30 days after your 14-day trial expires
                  {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, all data in your Resume &amp;
                  Accomplishments page will be permanently removed and the page will no longer be
                  available to free users.
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/profile?section=pricing">Upgrade Now</Link>
            </Button>
          </div>
        </div>
      )}

      {resumePhase === "grace" && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="text-sm font-semibold">
                  Trial Expired — {access?.resumeGraceDaysLeft}{" "}
                  {access?.resumeGraceDaysLeft === 1 ? "day" : "days"} left before Resume data
                  removal
                </p>
                <p>
                  Unless you become a paid member within 30 days of trial expiry
                  {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, your Resume &amp; Accomplishments
                  data will be permanently deleted and this page will no longer be available on the
                  free plan.
                </p>
              </div>
            </div>
            <Button asChild size="sm" variant="destructive" className="shrink-0">
              <Link href="/profile?section=pricing">Upgrade to Keep Data</Link>
            </Button>
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Resume &amp; accomplishments
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Displays all additional profile fields not shown on your digital card (birthday excluded
            by default), linked from your digital profile and wallet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {shorturl && (
            <Link
              href={accomplishmentsPath(shorturl)}
              className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
            >
              View public page
            </Link>
          )}
          {shorturl &&
            (isPaid ? (
              <Button asChild size="sm" className="h-8 gap-1.5 text-xs">
                <Link href={`${accomplishmentsPath(shorturl)}?customize=1`}>
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Customize Layout
                </Link>
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setUpgradeDialogOpen(true)}
                className="h-8 gap-1.5 text-xs"
              >
                <Lock className="h-3.5 w-3.5 text-amber-500" />
                Customize Layout
                <Crown className="h-3.5 w-3.5 text-amber-500" />
              </Button>
            ))}
        </div>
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button type="button" onClick={save} disabled={saving} className="h-9 bg-primary text-sm text-primary-foreground hover:bg-primary/90">
            {saving ? "Saving" : "Save"}
          </Button>
          <Link href="/myprofile" className="text-xs font-medium text-slate-600 hover:underline dark:text-slate-300">
            Edit projects, certificates, references &amp; more in Profile →
          </Link>
        </div>
      </div>

      {/* Paid Membership Required Alert Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              Available for Paid Members Only
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-2 text-left">
              <span className="block">
                Drag-and-drop custom layout redesign for your Resume &amp; Accomplishments page
                will be unlocked once you become a <strong>paid SmartWave member</strong>. This
                feature is not available during the 14-day free trial period.
              </span>
              <span className="block rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                <strong>30-Day Data Retention Notice:</strong> Unless you become a paid member
                within 30 days after your 14-day trial expires
                {graceEndLabel ? ` (by ${graceEndLabel})` : ""}, your Resume &amp; Accomplishments
                data will be permanently removed and the page will no longer be available to free
                users.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
              Not Now
            </Button>
            <Button asChild>
              <Link href="/profile?section=pricing">Upgrade to Paid Membership</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
