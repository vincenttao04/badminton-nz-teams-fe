import createClient from "openapi-fetch";

import type { paths } from "@/lib/api/schema";

// Typed API client. Requests go through /api, which Next.js forwards to the backend.
// Session cookies are sent automatically.
// Never hand-write calls or types; regenerate schema.ts.
export const api = createClient<paths>({ baseUrl: "/api" });
