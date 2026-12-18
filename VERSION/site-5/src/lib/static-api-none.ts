// Server build (ADR-002): next.config.mjs uses this file for "@/lib/static-api". The browser code then does not
// include the AniList code of the static build (it asks the /api routes of the program).
import type { AxiosAdapter } from "axios";

export const staticAdapter: AxiosAdapter | undefined = undefined;
