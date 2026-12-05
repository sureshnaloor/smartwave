import type { Metadata } from "next";
import AccomplishmentsEditor from "@/components/accomplishments/accomplishments-editor";

export const metadata: Metadata = {
  title: "Resume & accomplishments | SmartWave",
  description: "Edit the public resume and accomplishments page linked from your digital profile and wallet.",
};

export default function AccomplishmentsEditorPage() {
  return <AccomplishmentsEditor />;
}
