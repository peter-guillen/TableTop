import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 1234;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rpghub";

if (!process.env.MONGODB_URI && process.env.NODE_ENV === "production") {
  throw new Error("MONGODB_URI is required in production");
}

// A warning, not a crash: without the secret the site still works, but the
// login and signup rate limits can't tell visitors apart behind Netlify, so
// all of them share one allowance (shared/middlewares/clientIpKey.js)
if (!process.env.NETLIFY_PROXY_SECRET && process.env.NODE_ENV === "production") {
  console.warn(
    "NETLIFY_PROXY_SECRET is not set: login and signup rate limits will treat every visitor as one. Set it to the same value on Railway and Netlify.",
  );
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Listening on ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
