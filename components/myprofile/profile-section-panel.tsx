"use client";

import { useState } from "react";
import { ProfileData } from "@/app/_actions/profile";
import EditableField from "@/components/myprofile/EditableField";
import ProfileRecordList from "@/components/myprofile/profile-record-list";
import { ProfileSectionId } from "@/components/myprofile/profile-drawer";
import {
  blankCapability,
  blankCertificate,
  blankReference,
  blankTimeline,
  ProfessionalProfile,
} from "@/lib/professional-profile";

const timelineFields = [
  { key: "title", label: "Title" },
  { key: "subtitle", label: "Organization" },
  { key: "start", label: "Start" },
  { key: "end", label: "End" },
  { key: "description", label: "Description", multiline: true, wide: true },
  { key: "url", label: "Link", wide: true },
];

export default function ProfileSectionPanel({
  section,
  form,
  readOnly,
  professional,
  onField,
  onProfessional,
}: {
  section: ProfileSectionId;
  form: Partial<ProfileData>;
  readOnly: boolean;
  professional: ProfessionalProfile;
  onField: (key: keyof ProfileData, value: string) => void;
  onProfessional: (next: ProfessionalProfile) => void;
}) {
  if (section === "contact") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <EditableField label="Mobile" value={form.mobile || ""} placeholder="Mobile" onChange={(value) => onField("mobile", value)} readOnly={readOnly} />
        <EditableField label="Work phone" value={form.workPhone || ""} placeholder="Work phone" onChange={(value) => onField("workPhone", value)} readOnly={readOnly} />
        <EditableField label="Home phone" value={form.homePhone || ""} placeholder="Home phone" onChange={(value) => onField("homePhone", value)} readOnly={readOnly} />
        <EditableField label="Fax" value={form.fax || ""} placeholder="Fax" onChange={(value) => onField("fax", value)} readOnly={readOnly} />
        <EditableField label="Work email" value={form.workEmail || ""} placeholder="you@company.com" onChange={(value) => onField("workEmail", value)} readOnly={readOnly} />
        <EditableField label="Personal email" value={form.personalEmail || ""} placeholder="you@email.com" onChange={(value) => onField("personalEmail", value)} readOnly={readOnly} />
        <EditableField label="Website" value={form.website || ""} placeholder="https://" onChange={(value) => onField("website", value)} readOnly={readOnly} />
      </div>
    );
  }

  if (section === "work" || section === "home") {
    const prefix = section === "work" ? "work" : "home";
    const fields = [
      ["Street", "Street"],
      ["District", "District"],
      ["City", "City"],
      ["State", "State"],
      ["Zipcode", "Postal code"],
      ["Country", "Country"],
    ] as const;
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([suffix, label]) => {
          const key = `${prefix}${suffix}` as keyof ProfileData;
          return (
            <div key={key} className={suffix === "Street" ? "sm:col-span-2" : ""}>
              <EditableField label={label} value={String(form[key] || "")} placeholder={label} onChange={(value) => onField(key, value)} readOnly={readOnly} />
            </div>
          );
        })}
      </div>
    );
  }

  if (section === "social") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <EditableField label="LinkedIn" value={form.linkedin || ""} placeholder="LinkedIn URL" onChange={(value) => onField("linkedin", value)} readOnly={readOnly} />
        <EditableField label="X / Twitter" value={form.twitter || ""} placeholder="Profile URL" onChange={(value) => onField("twitter", value)} readOnly={readOnly} />
        <EditableField label="Instagram" value={form.instagram || ""} placeholder="Profile URL" onChange={(value) => onField("instagram", value)} readOnly={readOnly} />
        <EditableField label="Facebook" value={form.facebook || ""} placeholder="Profile URL" onChange={(value) => onField("facebook", value)} readOnly={readOnly} />
        <EditableField label="YouTube" value={form.youtube || ""} placeholder="Channel URL" onChange={(value) => onField("youtube", value)} readOnly={readOnly} />
        <EditableField label="GitHub" value={form.github || ""} placeholder="Profile URL" onChange={(value) => onField("github", value)} readOnly={readOnly} />
      </div>
    );
  }

  if (section === "about") {
    return (
      <div className="grid gap-3">
        <EditableField label="Headline" value={professional.headline} placeholder="How you introduce your work" onChange={(value) => onProfessional({ ...professional, headline: value })} readOnly={readOnly} />
        <div className="grid gap-3 sm:grid-cols-2">
          <EditableField label="Industry" value={professional.industry} placeholder="Industry" onChange={(value) => onProfessional({ ...professional, industry: value })} readOnly={readOnly} />
          <EditableField label="Languages" value={professional.languages} placeholder="English, Arabic" onChange={(value) => onProfessional({ ...professional, languages: value })} readOnly={readOnly} />
        </div>
        <EditableField label="About" value={professional.about} placeholder="Professional summary" onChange={(value) => onProfessional({ ...professional, about: value })} readOnly={readOnly} multiline />
      </div>
    );
  }

  if (section === "skills") return <SkillsEditor skills={professional.skills} readOnly={readOnly} onChange={(skills) => onProfessional({ ...professional, skills })} />;

  if (section === "experience" || section === "projects" || section === "education" || section === "honors" || section === "volunteer" || section === "publications") {
    const key = section;
    const labels = {
      experience: ["Add a role", "Organization"],
      projects: ["Add a project", "Client or organization"],
      education: ["Add education", "School"],
      honors: ["Add an honor", "Issuer"],
      volunteer: ["Add volunteer work", "Organization"],
      publications: ["Add a publication", "Publisher"],
    } as const;
    return (
      <ProfileRecordList
        items={professional[key]}
        fields={timelineFields.map((field, index) => index === 1 ? { ...field, label: labels[key][1] } : field)}
        readOnly={readOnly}
        addLabel={labels[key][0]}
        createItem={blankTimeline}
        onChange={(items) => onProfessional({ ...professional, [key]: items })}
      />
    );
  }

  if (section === "references") {
    return (
      <ProfileRecordList
        items={professional.references}
        readOnly={readOnly}
        addLabel="Add a reference"
        createItem={blankReference}
        onChange={(references) => onProfessional({ ...professional, references })}
        fields={[
          { key: "name", label: "Name" },
          { key: "title", label: "Position" },
          { key: "company", label: "Company" },
          { key: "relationship", label: "Relationship" },
          { key: "year", label: "Year" },
          { key: "quote", label: "Recommendation", multiline: true, wide: true },
        ]}
      />
    );
  }

  if (section === "certificates") {
    return (
      <ProfileRecordList
        items={professional.certificates}
        readOnly={readOnly}
        addLabel="Add a certificate"
        createItem={blankCertificate}
        onChange={(certificates) => onProfessional({ ...professional, certificates })}
        fields={[
          { key: "name", label: "Certificate" },
          { key: "issuer", label: "Issuer" },
          { key: "issued", label: "Issued" },
          { key: "credentialId", label: "Credential ID" },
          { key: "url", label: "Link", wide: true },
        ]}
      />
    );
  }

  if (section === "company") {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-100">Company certificates</h3>
          <ProfileRecordList
            items={professional.companyCertificates}
            readOnly={readOnly}
            addLabel="Add a company certificate"
            createItem={blankCertificate}
            onChange={(companyCertificates) => onProfessional({ ...professional, companyCertificates })}
            fields={[
              { key: "name", label: "Certificate" },
              { key: "issuer", label: "Issuer" },
              { key: "issued", label: "Issued" },
              { key: "credentialId", label: "Credential ID" },
              { key: "url", label: "Link", wide: true },
            ]}
          />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-100">Capabilities</h3>
          <ProfileRecordList
            items={professional.capabilities}
            readOnly={readOnly}
            addLabel="Add a capability"
            createItem={blankCapability}
            onChange={(capabilities) => onProfessional({ ...professional, capabilities })}
            fields={[
              { key: "name", label: "Capability" },
              { key: "description", label: "Description", multiline: true, wide: true },
            ]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <EditableField label="Birthday" value={form.birthday || ""} placeholder="Birthday" onChange={(value) => onField("birthday", value)} readOnly={readOnly} inputType="date" />
      <EditableField label="Notes" value={form.notes || ""} placeholder="Anything else you want to keep with this profile" onChange={(value) => onField("notes", value)} readOnly={readOnly} multiline />
    </div>
  );
}

function SkillsEditor({ skills, readOnly, onChange }: { skills: string[]; readOnly: boolean; onChange: (skills: string[]) => void }) {
  const [text, setText] = useState(skills.join(", "));
  return (
    <EditableField
      label="Skills"
      value={text}
      placeholder="Strategy, NFC, Product design"
      readOnly={readOnly}
      multiline
      onChange={(value) => {
        setText(value);
        onChange(value.split(",").map((skill) => skill.trim()).filter(Boolean));
      }}
    />
  );
}
