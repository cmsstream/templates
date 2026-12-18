import type { MetadataRoute } from "next";
import { getSite } from "@/kit/cms";
import { robots } from "@/kit/seo";

export default async function Robots(): Promise<MetadataRoute.Robots> {
  return robots(await getSite());
}
