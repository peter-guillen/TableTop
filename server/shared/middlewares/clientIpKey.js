import net from "node:net";
import jwt from "jsonwebtoken";
import { ipKeyGenerator } from "express-rate-limit";

// The rate-limit key for "this visitor" (ROADMAP item 4), shared by the login
// and signup limiters so both follow the same rule.
//
// Production requests come Netlify -> Railway. There, req.ip is a proxy
// address shared by every visitor, and the visitor's real IP is only in
// Netlify's x-nf-client-connection-ip header. Anyone can send that header
// straight to Railway, so it's trusted only when the request also carries a
// valid x-nf-sign: a JWS (HS256) that Netlify adds to the signed /api proxy
// rule in client/netlify.toml, using the NETLIFY_PROXY_SECRET env var that is
// set to the same value on Netlify and on Railway.
//
// Anything else (local dev, tests, direct calls to Railway) falls back to
// req.ip. IPv6 addresses are grouped by /56, so a visitor can't get a fresh
// allowance by rotating addresses inside their own block.
const clientIpKey = (req) => {
  let ip = req.ip;

  const secret = process.env.NETLIFY_PROXY_SECRET;
  const signature = req.headers["x-nf-sign"];
  const netlifyClientIp = req.headers["x-nf-client-connection-ip"];
  if (secret && signature && net.isIP(String(netlifyClientIp ?? ""))) {
    try {
      jwt.verify(signature, secret, {
        algorithms: ["HS256"],
        issuer: "netlify",
        clockTolerance: 30, // seconds, for clock drift between Netlify and Railway
      });
      ip = netlifyClientIp;
    } catch {
      // Missing, forged or expired signature: keep req.ip
    }
  }

  return ipKeyGenerator(ip, 56);
};

export default clientIpKey;
