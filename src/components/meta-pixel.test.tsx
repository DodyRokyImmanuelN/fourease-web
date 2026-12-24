import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MetaPixel } from "./meta-pixel";

const PIXEL_ID = "123456789012345";
let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const metaScripts = () =>
  document.querySelectorAll('script[src*="connect.facebook.net"]');
const tracked = () =>
  (window.fbq?.queue ?? [])
    .filter(([method]) => method === "track")
    .map(([, event]) => event);
const ui = () => (
  <>
    <MetaPixel pixelId={PIXEL_ID} />
    <a href="https://wa.me/6281234567890?text=Halo">Chat</a>
    <a href="#lain">Lain</a>
  </>
);

beforeEach(() => {
  pathname = "/";
  delete window.fbq;
  delete window._fbq;
  metaScripts().forEach((script) => script.remove());
});
afterEach(cleanup);

describe("MetaPixel", () => {
  it("memuat Pixel sekali dan mencatat PageView sekali per halaman", () => {
    const { rerender } = render(ui());
    expect(window.fbq?.queue).toContainEqual(["init", PIXEL_ID]);
    expect(tracked()).toEqual(["PageView"]);

    pathname = "/portofolio";
    rerender(ui());
    rerender(ui());
    expect(tracked()).toEqual(["PageView", "PageView"]);
    expect(metaScripts()).toHaveLength(1);
  });

  it("mencatat Contact hanya untuk tautan WhatsApp", () => {
    render(ui());
    fireEvent.click(screen.getByRole("link", { name: "Lain" }));
    expect(tracked()).toEqual(["PageView"]);
    fireEvent.click(screen.getByRole("link", { name: "Chat" }));
    expect(tracked()).toEqual(["PageView", "Contact"]);
  });
});
