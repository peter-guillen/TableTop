import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";

// The public reads of every content domain when the database fails. They
// answer 500 with a message of their own, never the database's, which can
// name hosts and collections
let server;

beforeAll(() => {
  server = app.listen(0, "127.0.0.1");
});

afterAll(() => {
  server.close();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each([
  ["articles", "Failed to load articles", "Failed to load article"],
  ["backgrounds", "Failed to load backgrounds", "Failed to load background"],
  ["conditions", "Failed to load conditions", "Failed to load condition"],
  ["items", "Failed to load items", "Failed to load item"],
  ["powers", "Failed to load powers", "Failed to load power"],
  ["professions", "Failed to load professions", "Failed to load profession"],
  ["species", "Failed to load species", "Failed to load species"],
])("GET /api/%s when the database fails", (path, listError, recordError) => {
  it("answers 500 without the database's message", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    // Every read in the services ends in one of these queries
    vi.spyOn(mongoose.Query.prototype, "exec").mockRejectedValue(
      new Error("connect ECONNREFUSED db-host-1:27017"),
    );

    const list = await request(server).get(`/api/${path}`);
    expect(list.status).toBe(500);
    expect(list.body).toEqual({ error: listError });

    const record = await request(server).get(
      `/api/${path}/0123456789abcdef01234567`,
    );
    expect(record.status).toBe(500);
    expect(record.body).toEqual({ error: recordError });
  });
});
