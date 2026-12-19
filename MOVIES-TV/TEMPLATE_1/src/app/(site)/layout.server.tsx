// The group of all pages. The slot @modal shows the title in a dialog over the page (intercepting route).
export default function SiteLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
