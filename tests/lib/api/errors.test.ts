import { describe, expect, it } from "vitest";

import { ApiError, isNotFound, isUnauthorized, unwrap } from "@/lib/api/errors";

// The shape openapi-fetch resolves to.
function reply(status: number, body: unknown) {
  const ok = status < 400;
  return Promise.resolve({
    data: ok ? body : undefined,
    error: ok ? undefined : body,
    response: new Response(null, { status }),
  });
}

async function messageOf(status: number, body: unknown) {
  const error = await unwrap(reply(status, body)).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return (error as ApiError).message;
}

describe("unwrap", () => {
  it("returns the data of a successful response", async () => {
    await expect(unwrap(reply(200, { id: "a" }))).resolves.toEqual({
      id: "a",
    });
  });

  it("throws with the status of a failed response", async () => {
    const error = await unwrap(reply(409, { detail: "Closed" })).catch(
      (e: unknown) => e,
    );
    expect(error).toMatchObject({ status: 409, message: "Closed" });
  });

  it("reads every shape of FastAPI error", async () => {
    expect(await messageOf(422, { detail: [{ msg: "Field required" }] })).toBe(
      "Field required",
    );
    expect(
      await messageOf(422, {
        detail: { ok: false, findings: [{ message: "Too many matches." }] },
      }),
    ).toBe("Too many matches.");
  });

  it("falls back to a general message", async () => {
    expect(await messageOf(500, undefined)).toBe(
      "Something went wrong. Please try again.",
    );
  });
});

describe("error checks", () => {
  it("treats 401 as signed out", () => {
    expect(isUnauthorized(new ApiError(401, ""))).toBe(true);
    expect(isUnauthorized(new Error(""))).toBe(false);
  });

  it("treats 404 and an invalid id (422) as not found", () => {
    expect(isNotFound(new ApiError(404, ""))).toBe(true);
    expect(isNotFound(new ApiError(422, ""))).toBe(true);
    expect(isNotFound(new ApiError(409, ""))).toBe(false);
  });
});
