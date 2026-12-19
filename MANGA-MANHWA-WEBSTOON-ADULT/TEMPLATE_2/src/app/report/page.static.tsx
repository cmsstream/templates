"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/static-pages";
import ReportForm from "./report-form";

function Form() {
  const search = useSearchParams();
  return <div className="eh-box eh-pad"><ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} /></div>;
}

// Static build (ADR-002): the title of the report comes from the address in the browser.
export default function Page() {
  return <Suspense><PageTitle word="report" /><Form /></Suspense>;
}
