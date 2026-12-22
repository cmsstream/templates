// The loading state of a page: the logo of the website (loading.tsx and the static pages show it).
import { LogoLoader } from "@/kit/logo-loader";

export function PageSkeleton() {
  return <LogoLoader size="page" />;
}

export function HeroSkeleton() {
  return <LogoLoader size="page" />;
}

export function GridSkeleton() {
  return <LogoLoader size="page" />;
}
