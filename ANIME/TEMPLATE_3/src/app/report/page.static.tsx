"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Container from "@/components/container";
import ReportForm from "./report-form";

function Form() {
  const value = Number(useSearchParams().get("title"));
  return <ReportForm title={Number.isInteger(value) && value > 0 ? value : null} />;
}

// Static build (ADR-002): the title of the report comes from the address in the browser.
export default function Page() {
  return (
    <Container className="pt-28 pb-16 min-h-[70vh]">
      <Suspense>
        <Form />
      </Suspense>
    </Container>
  );
}
