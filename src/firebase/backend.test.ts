import { afterEach, describe, expect, it, vi } from "vitest";
import { firebaseBackend } from "./backend";

function respond(status: number, body: object) {
  vi.stubGlobal("fetch", () =>
    Promise.resolve(
      new Response(JSON.stringify([body]), {
        status,
        headers: { "content-type": "application/json" },
      }),
    ),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("firebaseBackend.fetchRoster", () => {
  it("ルールで拒否されたら denied にする", async () => {
    respond(403, { error: { code: 403, message: "denied", status: "PERMISSION_DENIED" } });
    await expect(firebaseBackend.fetchRoster()).rejects.toMatchObject({ kind: "denied" });
  });

  it("サーバーに届かなければ network にする", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(firebaseBackend.fetchRoster()).rejects.toMatchObject({ kind: "network" });
  });

  it("サーバーが一時的に使えなければ network にする", async () => {
    respond(503, { error: { code: 503, message: "unavailable", status: "UNAVAILABLE" } });
    await expect(firebaseBackend.fetchRoster()).rejects.toMatchObject({ kind: "network" });
  });
});
