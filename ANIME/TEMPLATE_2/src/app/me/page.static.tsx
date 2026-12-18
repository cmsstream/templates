import Container from "@/components/container";
import MyList from "./my-list";

// Static build (ADR-002): the Worker writes the title and noindex.
export default function Page() {
  return (
    <Container className="pt-28 pb-16 min-h-[70vh]">
      <MyList />
    </Container>
  );
}
