import assert from "node:assert/strict";
import test from "node:test";
import { normalizeIp, trustedIp, assertOrigin, readJson } from "../src/lib/hosted";
import { readAllowance } from "../src/lib/run-policy";

test("trusted IP ignores spoofed forwarding headers and normalizes IPv4-mapped/expanded addresses", () => {
  const prior = { VERCEL: process.env.VERCEL, NODE_ENV: process.env.NODE_ENV };
  try {
    Object.assign(process.env, { VERCEL: "1", NODE_ENV: "production" });
    const r = new Request("https://100reactions.com/api/react", { headers: { "x-forwarded-for": "evil", "x-real-ip": "evil", "x-vercel-forwarded-for": "::ffff:192.0.2.1" } });
    assert.equal(trustedIp(r), "192.0.2.1");
    assert.equal(normalizeIp("2001:0db8:0000:0000:0000:0000:0000:0001"), "2001:db8::1");
    assert.throws(() => trustedIp(new Request(r.url, { headers: { "x-forwarded-for": "192.0.2.1" } })));
    assert.throws(() => normalizeIp("192.0.2.1, 192.0.2.2"));
    assert.doesNotThrow(() => assertOrigin(new Request(r.url, { headers: { origin: "https://100reactions.com" } })));
    assert.throws(() => assertOrigin(new Request(r.url, { headers: { origin: "https://other.example" } })));
    assert.throws(() => assertOrigin(new Request("https://evil.example/api/react", { headers: { origin: "https://evil.example" } })));
    delete process.env.VERCEL;
    assert.throws(() => trustedIp(r));
  } finally { for (const [key, value] of Object.entries(prior)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } }
});
test("hosted bodies are bounded before parsing and paid allowances remain separate", async () => {
  await assert.rejects(readJson(new Request("http://localhost", { method: "POST", headers: { "Content-Type": "application/json" }, body: "x".repeat(9000) })), /too large/);
  const a = { remaining: 0, limit: 10, paidRemaining: 100, available: true, reason: null };
  assert.deepEqual(readAllowance(a), a);
  assert.equal(readAllowance({ ...a, paidRemaining: -1 }), null);
  assert.deepEqual(readAllowance({ ...a, remaining: 10 }), { ...a, remaining: 10 });
  assert.equal(readAllowance({ ...a, remaining: 11 }), null);
  assert.deepEqual(readAllowance({ ...a, limit: 3 }), { ...a, limit: 3 });
  assert.equal(readAllowance({ ...a, limit: 3, remaining: 4 }), null);
});
