// The two-column page: the main column (about 70 percent) and the right sidebar with its widgets (components/sidebar.tsx).
import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { SidebarSkeleton } from "@/views/sidebar";

export { SidebarSkeleton };

export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="cb-cols">
      <div className="cb-main">{children}</div>
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
    </div>
  );
}
