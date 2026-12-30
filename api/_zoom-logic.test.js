import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createZoomMeeting, zoomCredentialsStatus } from "./_zoom-logic.js";

describe("zoom meeting creation", () => {
  it("reports the missing Zoom credential names", () => {
    const status = zoomCredentialsStatus({});
    assert.equal(status.ready, false);
    assert.deepEqual(status.missing, ["ZOOM_ACCOUNT_ID", "ZOOM_CLIENT_ID", "ZOOM_CLIENT_SECRET"]);
  });

  it("does not invent a join link when credentials are missing", async () => {
    const result = await createZoomMeeting({
      topic: "Portfolio review",
      startIso: "2026-12-24T08:00:00.000Z",
      env: {},
    });
    assert.equal(result.ok, false);
    assert.equal(result.joinUrl, undefined);
    assert.equal(result.status, 503);
  });

  it("creates a meeting through the Zoom API when credentials are present", async () => {
    const calls = [];
    const fetchImpl = async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("/oauth/token")) {
        return {
          ok: true,
          status: 200,
          async json() {
            return { access_token: "zoom-token" };
          },
        };
      }
      return {
        ok: true,
        status: 201,
        async json() {
          return { id: 987, join_url: "https://zoom.example/j/987" };
        },
      };
    };

    const result = await createZoomMeeting({
      topic: "Portfolio review",
      startIso: "2026-12-24T08:00:00.000Z",
      hostUser: "michael@aliyafinancial.com",
      env: {
        ZOOM_ACCOUNT_ID: "acct",
        ZOOM_CLIENT_ID: "client",
        ZOOM_CLIENT_SECRET: "secret",
      },
      fetchImpl,
    });

    assert.equal(result.ok, true);
    assert.equal(result.joinUrl, "https://zoom.example/j/987");
    assert.match(calls[1].url, /users\/michael%40aliyafinancial.com\/meetings/);
    const created = JSON.parse(calls[1].options.body);
    assert.equal(created.settings.join_before_host, true);
    assert.equal(created.settings.jbh_time, 0);
    assert.equal(created.settings.waiting_room, false);
  });

  it("lets ZOOM_HOST_USER override Michael but keeps Lisa on lisa@", async () => {
    const hosts = [];
    const fetchImpl = async (url) => {
      if (String(url).includes("/oauth/token")) {
        return { ok: true, status: 200, async json() { return { access_token: "zoom-token" }; } };
      }
      hosts.push(String(url));
      return { ok: true, status: 201, async json() { return { id: 1, join_url: "https://zoom.example/j/1" }; } };
    };
    const env = {
      ZOOM_ACCOUNT_ID: "acct",
      ZOOM_CLIENT_ID: "client",
      ZOOM_CLIENT_SECRET: "secret",
      ZOOM_HOST_USER: "host@aliyafinancial.com",
    };
    await createZoomMeeting({
      topic: "Website booking",
      startIso: "2026-12-24T08:00:00.000Z",
      hostUser: "michael@aliyafinancial.com",
      env,
      fetchImpl,
    });
    await createZoomMeeting({
      topic: "Lisa booking",
      startIso: "2026-12-24T08:00:00.000Z",
      hostUser: "lisa@aliyafinancial.com",
      env,
      fetchImpl,
    });
    assert.match(hosts[0], /users\/host%40aliyafinancial.com\/meetings/);
    assert.match(hosts[1], /users\/lisa%40aliyafinancial.com\/meetings/);
  });
});
