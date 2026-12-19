import { TitleDialog } from "@/components/static-pages";

// Static build (ADR-002): the slot @modal is empty (no intercepting routes); TitleDialog shows the title over the page.
export default function SiteLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <>
      {children}
      {modal}
      <TitleDialog />
    </>
  );
}
