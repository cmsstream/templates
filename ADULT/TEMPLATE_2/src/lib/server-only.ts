// The catalog code of the server build must never go in the browser (it reads the keys). The static build uses
// static-empty.ts for this file (next.config.mjs): there the Worker keeps the keys.
import "server-only";
