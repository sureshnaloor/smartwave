"use client";

import { ProfileData } from "@/app/_actions/profile";
import EditableField from "@/components/myprofile/EditableField";
import PhotoUpload from "@/components/myprofile/PhotoUpload";
import CompanyLogoUpload from "@/components/myprofile/CompanyLogoUpload";
import { REQUIRED_PROFILE_FIELDS_MESSAGE } from "@/lib/profile-completeness";

type Props = {
  form: Partial<ProfileData>;
  readOnly: boolean;
  isProfileComplete: boolean;
  onField: (key: keyof ProfileData, value: string) => void;
  onPhoto: (url: string) => void;
  onLogo: (url: string) => void;
};

export default function ProfileIdentityHeader({ form, readOnly, isProfileComplete, onField, onPhoto, onLogo }: Props) {
  return (
    <div className="mb-8 flex flex-col items-start gap-6 md:flex-row md:items-end">
      <div className="relative">
        <div className="h-28 w-28 rounded-2xl bg-white p-1.5 shadow-xl md:h-36 md:w-36">
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-slate-50">
            {readOnly ? (
              form.photo ? <img src={form.photo} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[10px] italic text-slate-400">No photo</div>
            ) : (
              <PhotoUpload value={form.photo || ""} onUploaded={onPhoto} />
            )}
          </div>
        </div>
      </div>

      <div className="min-w-0 flex-1 pb-1">
        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <EditableField label="First name" value={form.firstName || ""} placeholder="First name" onChange={(value) => onField("firstName", value)} readOnly={readOnly} className={!form.firstName?.trim() ? "!border-red-300 dark:!border-red-500" : ""} />
          <EditableField label="Middle name" value={form.middleName || ""} placeholder="Middle name" onChange={(value) => onField("middleName", value)} readOnly={readOnly} className={!form.middleName?.trim() && !form.lastName?.trim() ? "!border-red-300 dark:!border-red-500" : ""} />
          <EditableField label="Last name" value={form.lastName || ""} placeholder="Last name" onChange={(value) => onField("lastName", value)} readOnly={readOnly} className={!form.middleName?.trim() && !form.lastName?.trim() ? "!border-red-300 dark:!border-red-500" : ""} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <EditableField label="Position" value={form.title || ""} placeholder="Position" onChange={(value) => onField("title", value)} readOnly={readOnly} className={!form.title?.trim() ? "!border-red-300 dark:!border-red-500" : ""} />
          <EditableField label="Company" value={form.company || ""} placeholder="Company" onChange={(value) => onField("company", value)} readOnly={readOnly} className={!form.company?.trim() ? "!border-red-300 dark:!border-red-500" : ""} />
        </div>
        {!readOnly && !isProfileComplete && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            {REQUIRED_PROFILE_FIELDS_MESSAGE}
          </p>
        )}
      </div>

      <div className="h-20 w-20 rounded-2xl border border-slate-100 bg-white p-2 shadow-lg md:h-24 md:w-24">
        {readOnly ? (
          form.companyLogo ? <img src={form.companyLogo} alt="" className="h-full w-full object-contain" /> : <div className="flex h-full items-center justify-center text-[10px] italic text-slate-400">No logo</div>
        ) : (
          <CompanyLogoUpload value={form.companyLogo || ""} onUploaded={onLogo} />
        )}
      </div>
    </div>
  );
}
