import { MyList } from "./my-list";
import { Frame } from "@/components/frame";
import { PageTitle } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <><PageTitle word="account" /><Frame><MyList /></Frame></>;
}
