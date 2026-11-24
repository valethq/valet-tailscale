import { describe, expect, test } from "bun:test";
import { normalizeTarget, resolve } from "../src/config";
import { downArgs, upArgs } from "../src/tailscale";

describe("normalizeTarget", () => {
  test.each([
    ["3000", "http://127.0.0.1:3000"],
    ["localhost:3000", "http://localhost:3000"],
    ["http://127.0.0.1:7418", "http://127.0.0.1:7418"],
    ["https+insecure://localhost:8443", "https+insecure://localhost:8443"],
    ["unix:/tmp/x.sock", "unix:/tmp/x.sock"],
  ])("%s -> %s", (input, out) => expect(normalizeTarget(input)).toBe(out));
});

describe("resolve + args", () => {
  test("defaults: serve on https 443, with no target", () => {
    expect(resolve(undefined)).toEqual({
      mode: "serve",
      httpsPort: 443,
      target: undefined,
      command: ["tailscale"],
    });
    expect(downArgs(resolve(undefined))).toEqual(["serve", "--https=443", "off"]);
  });

  test("a blank target is no target", () => {
    expect(resolve({ target: "  " }).target).toBeUndefined();
  });

  test("serve a port on https 443", () => {
    const r = resolve({ target: "7418" });
    expect(upArgs(r, r.target as string)).toEqual([
      "serve",
      "--bg",
      "--yes",
      "--https=443",
      "http://127.0.0.1:7418",
    ]);
  });

  test("funnel on a custom port to an explicit target", () => {
    const r = resolve({
      mode: "funnel",
      httpsPort: 8443,
      target: "127.0.0.1:7417",
      command: "sudo tailscale",
    });
    expect(r.command).toEqual(["sudo", "tailscale"]);
    expect(upArgs(r, r.target as string)).toEqual([
      "funnel",
      "--bg",
      "--yes",
      "--https=8443",
      "http://127.0.0.1:7417",
    ]);
    expect(downArgs(r)).toEqual(["funnel", "--https=8443", "off"]);
  });
});
