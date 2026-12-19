"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/static-pages";
import ReportForm from "./report-form";

function Form() {
  const search = useSearchParams();
  return <div className="gc-panel mx-auto max-w-2xl p-6 md:p-10"><ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} /></div>;
}

// Static build (ADR-002): the title of the report comes from the address in the browser.
export default function Page() {
  return <Suspense><PageTitle word="report" /><Form /></Suspense>;
}
