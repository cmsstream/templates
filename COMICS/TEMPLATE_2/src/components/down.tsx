import Link from "@/components/link";
import { RefreshCw } from "lucide-react";

/** The catalog does not answer: the frame stays, with a retry link. */
export function Down({ message, retry, href }: { message: string; retry: string; href: string }) {
  return (
    <div role="status" className="gc-panel mx-auto my-10 flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      <p className="text-lg font-semibold">{message}</p>
      <Link href={href} className="kit-button !rounded-full gap-2"><RefreshCw size={16} aria-hidden="true" />{retry}</Link>
    </div>
  );
}
