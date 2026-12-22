import request from "supertest";
import app from "../../src/app";
import { AppDataSource } from "../../src/config/database.config";
import {
  siapkanDatabase,
  tutupDatabase,
} from "../helpers/db";

describe("GET /api/health", () => {
  beforeAll(siapkanDatabase);
  afterAll(tutupDatabase);
  afterEach(() => jest.restoreAllMocks());

  it("200 jika database siap", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: "ok",
    });
  });

  it("503 jika database tidak siap", async () => {
    jest
      .spyOn(AppDataSource, "query")
      .mockRejectedValueOnce(new Error("Database error"));

    const res = await request(app).get("/api/health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({
      status: "database-tidak-siap",
    });

    expect(JSON.stringify(res.body)).not.toContain("Database error");
  });
});