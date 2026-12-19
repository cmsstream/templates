import { permanentRedirect } from "next/navigation";

/** The player is on the title page of this template. This address stays for old links. */
export default async function Watch({ params }: { params: Promise<{ id: string }> }) {
  permanentRedirect(`/title/${(await params).id}`);
}
