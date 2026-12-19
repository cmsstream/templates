// Static build (ADR-002): next.config.mjs uses this file for "@/lib/load-season". No program: the browser asks the Worker.
import { season } from "@/catalog/tmdb";

export const loadSeason = (language: string, id: string, number: number, _signal: AbortSignal) => season(language, id, number);
