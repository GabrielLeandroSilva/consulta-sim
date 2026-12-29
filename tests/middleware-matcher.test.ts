import { describe, expect, it, vi } from "vitest";

vi.mock("@/auth", () => ({
  auth: (handler: unknown) => handler,
}));

vi.mock("next/server", () => ({
  NextResponse: {
    next: () => ({}),
    redirect: () => ({}),
  },
}));

import { config } from "../middleware";

const matcher = new RegExp(`^${config.matcher[0]}$`);

describe("middleware matcher — arquivos públicos do PWA", () => {
  it.each([
    "/sw.js",
    "/workbox-f1770938.js",
    "/swe-worker-5c72df51bb1f6ee0.js",
    "/manifest.json",
    "/favicon.ico",
    "/icons/icon-192x192.png",
    "/icons/icon-512x512.png",
    "/login",
    "/_next/static/chunks/app.js",
    "/_next/image?url=%2Ficons%2Ficon-192x192.png&w=64&q=75",
  ])("não passa pelo middleware: %s", (pathname) => {
    expect(matcher.test(pathname)).toBe(false);
  });

  it.each(["/", "/compras", "/historico", "/api/compras", "/outro.js"])(
    "continua protegido pelo middleware: %s",
    (pathname) => {
      expect(matcher.test(pathname)).toBe(true);
    },
  );
});
