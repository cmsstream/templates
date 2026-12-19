"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ReportForm from "./report-form";
import { Frame } from "@/components/frame";
import { PageTitle } from "@/components/static-pages";

function Form() {
  const search = useSearchParams();
  return <Frame><ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} /></Frame>;
}

// Static build (ADR-002): the title of the report comes from the address in the browser.
export default function Page() {
  return <Suspense><PageTitle word="report" /><Form /></Suspense>;
}
