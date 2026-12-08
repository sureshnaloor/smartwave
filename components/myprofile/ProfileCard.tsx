"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProfileData, saveProfile } from "@/app/_actions/profile";
import { useDebouncedSave } from "@/hooks/useDebouncedSave";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { Spinner, Check } from "@/components/ui/icons";
import { hasRequiredProfileFields } from "@/lib/profile-completeness";
import ProfileDrawer, { ProfileSectionId } from "@/components/myprofile/profile-drawer";
import ProfileIdentityHeader from "@/components/myprofile/profile-identity-header";
import ProfileSectionPanel from "@/components/myprofile/profile-section-panel";
import { emptyProfessional, normalizeProfessional, ProfessionalProfile } from "@/lib/professional-profile";

const AUTOSAVE_DELAY_MS = 2500;
const PREVIEW_UPDATE_DELAY_MS = 500;

function hasText(...values: Array<string | undefined | null>): boolean {
  return values.some((value) => typeof value === "string" && value.trim().length > 0);
}

function hasFilledRecord(items?: Array<Record<string, unknown>>): boolean {
  if (!Array.isArray(items) || items.length === 0) return false;
  return items.some((item) =>
    Object.entries(item).some(
      ([key, value]) => key !== "id" && typeof value === "string" && value.trim().length > 0
    )
  );
}

type Props = {
  userEmail: string;
  initialData?: ProfileData;
  onPreviewChange?: (p: Partial<ProfileData>) => void;
  /** When true (e.g. employee profile), display only; no edit/save/upload */
  readOnly?: boolean;
};

export default function ProfileCard({ userEmail, initialData, onPreviewChange, readOnly = false }: Props) {
  const [form, setForm] = useState<Partial<ProfileData>>(() => ({
    firstName: initialData?.firstName || "",
    middleName: initialData?.middleName || "",
    lastName: initialData?.lastName || "",
    title: initialData?.title || "",
    company: initialData?.company || "",
    workEmail: initialData?.workEmail || "",
    personalEmail: initialData?.personalEmail || "",
    mobile: initialData?.mobile || "",
    workPhone: initialData?.workPhone || "",
    homePhone: initialData?.homePhone || "",
    fax: initialData?.fax || "",
    github: initialData?.github || "",
    website: initialData?.website || "",
    workStreet: initialData?.workStreet || "",
    workDistrict: initialData?.workDistrict || "",
    workCity: initialData?.workCity || "",
    workState: initialData?.workState || "",
    workZipcode: initialData?.workZipcode || "",
    workCountry: initialData?.workCountry || "",
    homeStreet: initialData?.homeStreet || "",
    homeDistrict: initialData?.homeDistrict || "",
    homeCity: initialData?.homeCity || "",
    homeState: initialData?.homeState || "",
    homeZipcode: initialData?.homeZipcode || "",
    homeCountry: initialData?.homeCountry || "",
    linkedin: initialData?.linkedin || "",
    twitter: initialData?.twitter || "",
    facebook: initialData?.facebook || "",
    instagram: initialData?.instagram || "",
    youtube: initialData?.youtube || "",
    notes: initialData?.notes || "",
    photo: initialData?.photo || "",
    companyLogo: initialData?.companyLogo || "",
    birthday: initialData?.birthday || "",
    name: initialData?.name || "",
    professional: normalizeProfessional(initialData?.professional),
  }));
  const [section, setSection] = useState<ProfileSectionId>("contact");
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const snapshotRef = useRef<Partial<ProfileData>>({ ...form });
  const pendingSaveRef = useRef<Partial<ProfileData>>({});
  const previewTimerRef = useRef<number | null>(null);
  const isProfileComplete = hasRequiredProfileFields(form);

  const filledSections = useMemo<Record<ProfileSectionId, boolean>>(() => {
    const prof = form.professional || emptyProfessional();
    return {
      contact: hasText(
        form.mobile,
        form.workPhone,
        form.homePhone,
        form.fax,
        form.workEmail,
        form.personalEmail,
        form.website
      ),
      work: hasText(
        form.workStreet,
        form.workDistrict,
        form.workCity,
        form.workState,
        form.workZipcode,
        form.workCountry
      ),
      home: hasText(
        form.homeStreet,
        form.homeDistrict,
        form.homeCity,
        form.homeState,
        form.homeZipcode,
        form.homeCountry
      ),
      social: hasText(
        form.linkedin,
        form.twitter,
        form.facebook,
        form.instagram,
        form.youtube,
        form.github
      ),
      about: hasText(prof.headline, prof.industry, prof.languages, prof.about),
      skills: prof.skills.some((skill) => skill.trim().length > 0),
      experience: hasFilledRecord(prof.experience as Array<Record<string, unknown>>),
      projects: hasFilledRecord(prof.projects as Array<Record<string, unknown>>),
      education: hasFilledRecord(prof.education as Array<Record<string, unknown>>),
      references: hasFilledRecord(prof.references as Array<Record<string, unknown>>),
      certificates: hasFilledRecord(prof.certificates as Array<Record<string, unknown>>),
      company:
        hasFilledRecord(prof.companyCertificates as Array<Record<string, unknown>>) ||
        hasFilledRecord(prof.capabilities as Array<Record<string, unknown>>),
      honors: hasFilledRecord(prof.honors as Array<Record<string, unknown>>),
      volunteer: hasFilledRecord(prof.volunteer as Array<Record<string, unknown>>),
      publications: hasFilledRecord(prof.publications as Array<Record<string, unknown>>),
      additional: hasText(form.birthday, form.notes),
    };
  }, [form]);

  useUnsavedChanges({ isDirty, profilePathStartsWith: "/myprofile" });

  const { schedule, cancel, isSaving } = useDebouncedSave<Partial<ProfileData>>(async (data) => {
    if (!userEmail) return;
    const changed = Object.keys(data).some((k) => {
      const key = k as keyof ProfileData;
      return data[key] !== snapshotRef.current[key];
    });
    if (!changed) return;
    const result = await saveProfile({ ...data, userEmail }, userEmail);
    if (result.success) {
      snapshotRef.current = { ...snapshotRef.current, ...data };
      pendingSaveRef.current = {};
      setIsDirty(false);
      setLastSavedAt(Date.now());
    }
  }, AUTOSAVE_DELAY_MS);

  const queuePreviewChange = useCallback((next: Partial<ProfileData>) => {
    if (!onPreviewChange) return;

    if (previewTimerRef.current) {
      window.clearTimeout(previewTimerRef.current);
    }

    previewTimerRef.current = window.setTimeout(() => {
      onPreviewChange(next);
      previewTimerRef.current = null;
    }, PREVIEW_UPDATE_DELAY_MS) as unknown as number;
  }, [onPreviewChange]);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const updateProfessional = (next: ProfessionalProfile) => {
    setForm((current) => ({ ...current, professional: next }));
    setIsDirty(true);
    pendingSaveRef.current = { ...pendingSaveRef.current, professional: next };
    schedule({ ...pendingSaveRef.current });
  };

  const schedulePendingSave = () => {
    if (Object.keys(pendingSaveRef.current).length === 0) {
      cancel();
      return;
    }

    schedule({ ...pendingSaveRef.current });
  };

  const updateField = (key: keyof ProfileData, value: string) => {
    const next = { ...form, [key]: value } as Partial<ProfileData>;
    const parts = [next.firstName, next.middleName, next.lastName].filter(Boolean);
    next.name = parts.join(" ").trim();

    setForm(next);
    if (["firstName", "middleName", "lastName", "title", "company"].includes(key) && onPreviewChange) {
      if (previewTimerRef.current) {
        window.clearTimeout(previewTimerRef.current);
        previewTimerRef.current = null;
      }
      onPreviewChange(next);
    } else {
      queuePreviewChange(next);
    }
    setIsDirty(true);
    // Exclude image fields from autosave here; dedicated upload components will save explicitly
    if (key !== "photo" && key !== "companyLogo") {
      const payload: Partial<ProfileData> = { [key]: value } as Partial<ProfileData>;
      if (["firstName", "middleName", "lastName"].includes(key)) {
        payload.name = next.name;
      }

      const isRequiredTextField = ["firstName", "title", "company"].includes(key);
      const isNamePairInvalid =
        ["middleName", "lastName"].includes(key) &&
        !next.middleName?.trim() &&
        !next.lastName?.trim();

      if ((isRequiredTextField && !value.trim()) || isNamePairInvalid) {
        delete pendingSaveRef.current[key];
        if (["firstName", "middleName", "lastName"].includes(key)) {
          delete pendingSaveRef.current.name;
        }
      } else {
        pendingSaveRef.current = { ...pendingSaveRef.current, ...payload };
      }

      schedulePendingSave();
    }
  };

  return (
    <div className="relative max-w-5xl mx-auto">
      {/* Main Card Container */}
      <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-gray-950/50 overflow-hidden border border-slate-100 dark:border-gray-800">

        {/* Vibrant Header Background */}
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light"></div>
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white dark:from-gray-900 to-transparent"></div>
        </div>

        <div className="relative px-5 pb-10 pt-10 sm:px-8">
          <ProfileIdentityHeader
            form={form}
            readOnly={readOnly}
            isProfileComplete={isProfileComplete}
            onField={updateField}
            onPhoto={(url) => {
              setForm((current) => ({ ...current, photo: url }));
              setIsDirty(true);
              void saveProfile({ photo: url, userEmail }, userEmail).then(() => {
                snapshotRef.current = { ...snapshotRef.current, photo: url };
                setIsDirty(false);
                setLastSavedAt(Date.now());
              });
            }}
            onLogo={(url) => {
              setForm((current) => ({ ...current, companyLogo: url }));
              setIsDirty(true);
              void saveProfile({ companyLogo: url, userEmail }, userEmail).then(() => {
                snapshotRef.current = { ...snapshotRef.current, companyLogo: url };
                setIsDirty(false);
                setLastSavedAt(Date.now());
              });
            }}
          />

          <ProfileDrawer
            active={section}
            onChange={setSection}
            filledSections={filledSections}
            readOnly={readOnly}
          />

          <ProfileSectionPanel
            section={section}
            form={form}
            readOnly={readOnly}
            professional={form.professional || emptyProfessional()}
            onField={updateField}
            onProfessional={updateProfessional}
          />
        </div>
      </div>

      {/* Desktop status badge */}
      <div className="hidden md:block fixed bottom-8 right-8 z-50">
        {(isSaving || lastSavedAt) && (
          <div className={`rounded-full shadow-lg border border-slate-100 dark:border-gray-700 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md px-4 py-2 text-sm font-medium transition-all duration-500 transform ${isSaving ? 'opacity-100 translate-y-0' : 'opacity-80 translate-y-2 hover:opacity-100 hover:translate-y-0'}`}>
            {isSaving ? (
              <span className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400"><Spinner className="h-4 w-4 animate-spin" />Saving changes...</span>
            ) : (
              <span className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400"><Check className="h-4 w-4" />All changes saved</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


