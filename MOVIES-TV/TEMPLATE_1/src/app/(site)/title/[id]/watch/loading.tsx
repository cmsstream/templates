import { LogoLoader } from "@/kit/logo-loader";

export default function Loading() {
  return <div className="kit-on-media fixed inset-0 z-50 bg-black"><LogoLoader size="cover" /></div>;
}
