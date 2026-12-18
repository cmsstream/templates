import { LegalBody } from "@/components/legal-body";

// Static build (ADR-002): the Worker writes the title and the canonical address.
export default function Legal() {
  return <LegalBody />;
}
