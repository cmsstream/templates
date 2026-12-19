// What the header needs from the catalog (the shell reads it on the server, the header only shows it).
export type NavItem = { id: string; name: string; image?: string };
export type NavData = {
  chips: NavItem[]; // tags of the thin row
  panelTags: NavItem[]; // tags of the Categories panel
  channels: NavItem[];
  performers: NavItem[];
  videos: { id: string; name: string; cover: string; minutes: number | null; channel: string }[];
  sorts: string[];
};
export const emptyNav: NavData = { chips: [], panelTags: [], channels: [], performers: [], videos: [], sorts: [] };
