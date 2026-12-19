import { StaticFrame } from "@/components/static-frame";

// Static build (ADR-002): the frame is a client component (the publishers of the drawer load in the browser).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <StaticFrame>{children}</StaticFrame>;
}
