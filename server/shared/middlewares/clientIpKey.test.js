import { describe, it, expect, vi, afterEach } from "vitest";
import jwt from "jsonwebtoken";
import clientIpKey from "./clientIpKey.js";

const SECRET = "test-netlify-proxy-secret";

// The JWS Netlify adds as x-nf-sign on the signed /api proxy rule
const netlifySignature = (overrides = {}, secret = SECRET) =>
  jwt.sign(
    {
      deploy_context: "production",
      netlify_id: "test-site-id",
      site_url: "https://rpgtabletop.netlify.app",
      ...overrides,
    },
    secret,
    { algorithm: "HS256", issuer: "netlify", expiresIn: 60 },
  );

const request = (headers = {}) => ({ ip: "100.64.0.9", headers });

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("clientIpKey", () => {
  it("uses Netlify's client IP when the signature verifies", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const key = clientIpKey(
      request({
        "x-nf-sign": netlifySignature(),
        "x-nf-client-connection-ip": "203.0.113.7",
      }),
    );
    expect(key).toBe("203.0.113.7");
  });

  it("ignores the client IP header without a signature (a direct call to Railway)", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const key = clientIpKey(
      request({ "x-nf-client-connection-ip": "203.0.113.7" }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("ignores a signature made with a different secret", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const key = clientIpKey(
      request({
        "x-nf-sign": netlifySignature({}, "an-attackers-guess"),
        "x-nf-client-connection-ip": "203.0.113.7",
      }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("ignores an expired signature", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const expired = jwt.sign({}, SECRET, {
      algorithm: "HS256",
      issuer: "netlify",
      expiresIn: -120, // past the 30-second clock tolerance
    });
    const key = clientIpKey(
      request({
        "x-nf-sign": expired,
        "x-nf-client-connection-ip": "203.0.113.7",
      }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("ignores a signature from another issuer", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const wrongIssuer = jwt.sign({}, SECRET, {
      algorithm: "HS256",
      issuer: "someone-else",
      expiresIn: 60,
    });
    const key = clientIpKey(
      request({
        "x-nf-sign": wrongIssuer,
        "x-nf-client-connection-ip": "203.0.113.7",
      }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("ignores a client IP header that isn't an IP address", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const key = clientIpKey(
      request({
        "x-nf-sign": netlifySignature(),
        "x-nf-client-connection-ip": "not-an-ip",
      }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("falls back to req.ip when the secret isn't configured", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", "");
    const key = clientIpKey(
      request({
        "x-nf-sign": netlifySignature(),
        "x-nf-client-connection-ip": "203.0.113.7",
      }),
    );
    expect(key).toBe("100.64.0.9");
  });

  it("groups IPv6 addresses in the same /56, and separates different ones", () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", SECRET);
    const keyFor = (ip) =>
      clientIpKey(
        request({
          "x-nf-sign": netlifySignature(),
          "x-nf-client-connection-ip": ip,
        }),
      );

    const a = keyFor("2001:db8:abcd:1200::1");
    const sameBlock = keyFor("2001:db8:abcd:12ff:ffff::9");
    const otherBlock = keyFor("2001:db8:abcd:1300::1");

    expect(a).toBe(sameBlock);
    expect(a).not.toBe(otherBlock);
  });
});
