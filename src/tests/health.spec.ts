import request from "supertest";
import { app } from "../index";

describe("Health Check Endpoint", () => {
  it("should return 200 and server status", async () => {
    const res = await request(app).get("/api/v1/health");
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe("Server is running");
    expect(res.body.data).toHaveProperty("host");
    expect(res.body.data).toHaveProperty("port");
    expect(res.body.data).toHaveProperty("uptime");
  });
});
