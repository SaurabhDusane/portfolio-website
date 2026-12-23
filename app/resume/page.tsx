import type { Metadata } from "next";
import ResumeView from "@/components/ResumeView";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Saurabh Dusane, ML, AI and data engineer: experience, projects, education and skills.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return <ResumeView />;
}
