import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../drizzle/schema.js";

const upserts: unknown[] = [];
vi.mock("./_core/env", () => ({
  ENV: { adminEmails: ["dr@ornek.com"] },
}));
vi.mock("./db", async orig => {
  const real = await orig<typeof import("./db.js")>();
  return {
    ...real,
    upsertUser: vi.fn(async (u: { authId: string; email: string | null }) => {
      upserts.push(u);
      return {
        id: 1,
        authId: u.authId,
        email: u.email,
        name: null,
        loginMethod: "email",
        role: real.roleForEmail(u.email),
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      } satisfies User;
    }),
  };
});

const { authenticateRequest, clearAuthCache, extractBearerToken } = await import("./_core/auth.js");
const { roleForEmail } = await import("./db.js");

const req = (authorization?: string) => ({ headers: authorization ? { authorization } : {} });
const AUTH_ID = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  clearAuthCache();
  upserts.length = 0;
});

describe("extractBearerToken", () => {
  it("reads a bearer token and ignores other schemes", () => {
    expect(extractBearerToken(req("Bearer abc.def"))).toBe("abc.def");
    expect(extractBearerToken(req("bearer  xyz "))).toBe("xyz");
    expect(extractBearerToken(req("Basic abc"))).toBeNull();
    expect(extractBearerToken(req())).toBeNull();
  });
});

describe("roleForEmail", () => {
  it("grants admin only to listed addresses, case-insensitively", () => {
    expect(roleForEmail("DR@ornek.com")).toBe("admin");
    expect(roleForEmail("anne@ornek.com")).toBe("user");
    expect(roleForEmail(null)).toBe("user");
  });
});

describe("authenticateRequest", () => {
  it("returns null without a token or when verification fails", async () => {
    const verify = vi.fn(async () => null);
    expect(await authenticateRequest(req(), verify)).toBeNull();
    expect(await authenticateRequest(req("Bearer bad"), verify)).toBeNull();
    expect(upserts).toHaveLength(0);
  });

  it("upserts the verified user and caches the result", async () => {
    const verify = vi.fn(async () => ({
      authId: AUTH_ID,
      email: "dr@ornek.com",
      emailConfirmed: true,
      name: null,
      loginMethod: "email",
    }));
    const first = await authenticateRequest(req("Bearer t1"), verify, 1_000);
    const second = await authenticateRequest(req("Bearer t1"), verify, 2_000);
    expect(first?.role).toBe("admin");
    expect(second).toEqual(first);
    expect(verify).toHaveBeenCalledTimes(1);
    // Önbellek süresi dolunca yeniden doğrular
    await authenticateRequest(req("Bearer t1"), verify, 1_000 + 61_000);
    expect(verify).toHaveBeenCalledTimes(2);
  });

  it("never grants admin for an unconfirmed admin email", async () => {
    const verify = vi.fn(async () => ({
      authId: AUTH_ID,
      email: "dr@ornek.com",
      emailConfirmed: false,
      name: null,
      loginMethod: "email",
    }));
    const user = await authenticateRequest(req("Bearer t2"), verify);
    expect(user?.role).toBe("user");
    expect(upserts[0]).toMatchObject({ email: null });
  });
});
