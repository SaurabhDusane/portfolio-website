import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resumeFocuses } from "@/data/resume";
import ResumeView from "@/components/ResumeView";

export const dynamicParams = false;

export function generateStaticParams() {
  return resumeFocuses.map((f) => ({ focus: f.slug }));
}

interface PageProps {
  params: Promise<{ focus: string }>;
}

/** For sending with applications, so kept out of search engines: /resume is the public one. */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { focus: slug } = await params;
  const focus = resumeFocuses.find((f) => f.slug === slug);
  return {
    title: "Resume",
    description: `Resume of Saurabh Dusane, ${focus?.role}: experience, projects, education and skills.`,
    alternates: { canonical: "/resume" },
    robots: { index: false, follow: true },
  };
}

export default async function FocusedResumePage({ params }: PageProps) {
  const { focus: slug } = await params;
  const focus = resumeFocuses.find((f) => f.slug === slug);
  if (!focus) notFound();
  return <ResumeView focus={focus} />;
}
