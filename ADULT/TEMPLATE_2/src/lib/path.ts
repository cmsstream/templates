// The address of a title, without importing the (server-only) catalog.
export const pathOf = (title: { id: string }) => `/title/${title.id}`;
