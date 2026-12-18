import React from "react";

// Anistream: a plain circular progress in the brand color.
const Loading = () => (
  <div className="flex h-screen w-full items-center justify-center" role="status">
    <span className="h-12 w-12 animate-spin rounded-full border-4 border-secondary border-t-[var(--brand)] motion-reduce:animate-none" />
  </div>
);

export default Loading;
