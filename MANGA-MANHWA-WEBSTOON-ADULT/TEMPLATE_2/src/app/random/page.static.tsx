import { RandomStatic } from "@/components/static-pages";

// Static build (ADR-002): the route of the server build (307) becomes a page that makes the same choice and changes the address.
export default function Page() {
  return <RandomStatic />;
}
