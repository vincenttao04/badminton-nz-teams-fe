// API error with its HTTP status code.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}

// A missing record, or an invalid link id (422).
export function isNotFound(error: unknown) {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 422)
  );
}

// Returns the response data or throws an ApiError with the backend's error message.
// - FastAPI errors: {"detail": string}
// - Invalid input: {"detail": [{"msg": string, ...}]}
// - Failed rules check: {"detail": {"ok": false, "findings": [{"message": string, ...}]}}.
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await request;
  if (!response.ok) throw new ApiError(response.status, detailOf(error));
  return data as T;
}

// Extracts the error message from a FastAPI response.
function detailOf(error: unknown) {
  const detail = (error as { detail?: unknown } | undefined)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") {
    return detail[0].msg as string;
  }
  const findings = (detail as { findings?: { message?: unknown }[] } | null)
    ?.findings;
  if (typeof findings?.[0]?.message === "string") return findings[0].message;
  return "Something went wrong. Please try again.";
}
