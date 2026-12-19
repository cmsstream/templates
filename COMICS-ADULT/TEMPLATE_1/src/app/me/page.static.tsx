import { PageTitle } from "@/components/static-pages";
import { MyList } from "./my-list";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <><PageTitle word="account" /><MyList /></>;
}
