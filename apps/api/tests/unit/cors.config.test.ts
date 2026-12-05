import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import env, { collectClientOrigins } from "../../src/config/env.js";
import { buildAllowedOrigins, createCorsOptions } from "../../src/config/cors.js";
import app from "../../src/app.js";

const checkOrigin = (
  corsOpts: ReturnType<typeof createCorsOptions>,
  origin: string | undefined,
): Promise<boolean | undefined> =>
  new Promise((resolve, reject) => {
    const fn = corsOpts.origin;
    assert.equal(typeof fn, "function");
    (fn as (o: string | undefined, cb: (err: Error | null, allow?: boolean) => void) => void)(
      origin,
      (err, allow) => {
        if (err) reject(err);
        else resolve(allow);
      },
    );
  });

describe("Multiple Client Origin Configuration & CORS", () => {
  it("collects numbered CLIENT_ORIGIN_* variables in numeric order and normalizes trailing slashes", () => {
    const origins = collectClientOrigins({
      CLIENT_ORIGIN_10: "https://ten.example.com/",
      CLIENT_ORIGIN_2: "https://orvexaworkspace.vercel.app/",
      CLIENT_ORIGIN_1: " http://localhost:5152/ ",
      CLIENT_ORIGIN_3: "http://orvexaworkspace.vercel.app",
      CLIENT_ORIGIN_4: "https://orvexa.vishnuthangaraj.in",
      CLIENT_ORIGIN_5: "http://orvexa.vishnuthangaraj.in",
      CLIENT_ORIGIN_EMPTY: "   ",
    });

    assert.deepStrictEqual(origins, [
      "http://localhost:5152",
      "https://orvexaworkspace.vercel.app",
      "http://orvexaworkspace.vercel.app",
      "https://orvexa.vishnuthangaraj.in",
      "http://orvexa.vishnuthangaraj.in",
      "https://ten.example.com",
    ]);
  });

  it("combines CLIENT_ORIGIN, CLIENT_ORIGINS, and CLIENT_ORIGIN_* without duplicates", () => {
    const origins = collectClientOrigins({
      CLIENT_ORIGIN: "http://localhost:5152, https://a.example.com/",
      CLIENT_ORIGINS: "https://a.example.com,https://b.example.com",
      CLIENT_ORIGIN_1: "https://c.example.com",
      CLIENT_ORIGIN_2: "http://localhost:5152/",
    });

    assert.deepStrictEqual(origins, [
      "http://localhost:5152",
      "https://a.example.com",
      "https://b.example.com",
      "https://c.example.com",
    ]);
  });

  it("falls back to Vercel URLs or localhost:5155 when no explicit origins are set", () => {
    assert.deepStrictEqual(
      collectClientOrigins({ VERCEL_PROJECT_PRODUCTION_URL: "prod.example.com" }),
      ["https://prod.example.com"],
    );
    assert.deepStrictEqual(
      collectClientOrigins({ VERCEL_URL: "https://preview.example.com/" }),
      ["https://preview.example.com"],
    );
    assert.deepStrictEqual(collectClientOrigins({}), ["http://localhost:5155"]);
  });

  it("buildAllowedOrigins appends Vercel hosts and deduplicates", () => {
    const allowed = buildAllowedOrigins(
      ["http://localhost:5152", "https://prod.example.com"],
      {
        VERCEL_URL: "preview.example.com",
        VERCEL_BRANCH_URL: "branch.example.com/",
        VERCEL_PROJECT_PRODUCTION_URL: "https://prod.example.com",
      },
    );

    assert.deepStrictEqual(allowed, [
      "http://localhost:5152",
      "https://prod.example.com",
      "https://preview.example.com",
      "https://branch.example.com",
    ]);
  });

  it("createCorsOptions allows configured origins and requests without Origin, and rejects unknown origins", async () => {
    const opts = createCorsOptions([
      "http://localhost:5152",
      "https://orvexa.vishnuthangaraj.in",
    ]);

    assert.equal(await checkOrigin(opts, undefined), true);
    assert.equal(await checkOrigin(opts, "http://localhost:5152"), true);
    assert.equal(await checkOrigin(opts, "https://orvexa.vishnuthangaraj.in/"), true);
    assert.equal(await checkOrigin(opts, "https://unauthorized.example.com"), false);
  });

  describe("Express app CORS enforcement", () => {
    let server: Server;
    let baseUrl = "";

    before(async () => {
      await new Promise<void>((resolve) => {
        server = app.listen(0, "127.0.0.1", () => {
          const addr = server.address();
          if (addr && typeof addr === "object") {
            baseUrl = `http://127.0.0.1:${addr.port}`;
          }
          resolve();
        });
      });
    });

    after(async () => {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    });

    it("reflects Access-Control-Allow-Origin for every configured client origin", async () => {
      assert.ok(env.CLIENT_ORIGINS.length >= 1);

      for (const origin of env.CLIENT_ORIGINS) {
        const res = await fetch(`${baseUrl}/health`, {
          headers: { Origin: origin },
        });
        assert.equal(res.status, 200);
        assert.equal(res.headers.get("access-control-allow-origin"), origin);
        assert.equal(res.headers.get("access-control-allow-credentials"), "true");

        const preflight = await fetch(`${baseUrl}/health`, {
          method: "OPTIONS",
          headers: {
            Origin: origin,
            "Access-Control-Request-Method": "POST",
          },
        });
        assert.equal(preflight.status, 204);
        assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
        assert.equal(preflight.headers.get("access-control-allow-credentials"), "true");
      }
    });

    it("does not emit Access-Control-Allow-Origin for disallowed origins and still serves non-browser requests", async () => {
      const disallowed = await fetch(`${baseUrl}/health`, {
        headers: { Origin: "https://disallowed-origin.example.com" },
      });
      assert.equal(disallowed.status, 200);
      assert.equal(disallowed.headers.get("access-control-allow-origin"), null);

      const noOrigin = await fetch(`${baseUrl}/health`);
      assert.equal(noOrigin.status, 200);
      assert.equal(noOrigin.headers.get("access-control-allow-origin"), null);
    });
  });
});
