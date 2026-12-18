import axios from "axios";
import { staticAdapter } from "@/lib/static-api";

// Server build: the /api routes of the program. Static build (ADR-002): the same answers, made in the browser.
export const api = axios.create({
  baseURL: "/api",
  ...(process.env.NEXT_PUBLIC_STATIC === "1" ? { adapter: staticAdapter } : {}),
});
