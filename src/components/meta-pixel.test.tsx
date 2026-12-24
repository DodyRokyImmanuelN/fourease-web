import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chooseCookies } from "@/lib/cookie-consent";
import { stopPixel } from "@/lib/meta-pixel";
import { CookieBanner, CookieSettingsButton } from "./cookie-banner";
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
  stopPixel();
  act(() => chooseCookies("accepted"));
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

describe("pilihan cookie", () => {
  const banner = () => screen.queryByRole("region", { name: "Pilihan cookie" });

  it("Tolak: Pixel tidak dimuat dan kotak tertutup; bisa diubah lewat footer", () => {
    act(() => chooseCookies("rejected"));
    render(
      <>
        {ui()}
        <CookieBanner />
        <CookieSettingsButton />
      </>,
    );
    expect(banner()).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Chat" }));
    expect(metaScripts()).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Pengaturan cookie" }));
    fireEvent.click(screen.getByRole("button", { name: "Terima" }));
    expect(banner()).toBeNull();
    expect(tracked()).toEqual(["PageView"]);
    expect(localStorage.getItem("fourease-cookie")).toBe("accepted");
  });

  it("berubah jadi Tolak: izin dicabut dan kejadian berhenti dikirim", () => {
    render(ui());
    act(() => chooseCookies("rejected"));
    expect(window.fbq?.queue).toContainEqual(["consent", "revoke"]);
    fireEvent.click(screen.getByRole("link", { name: "Chat" }));
    expect(tracked()).toEqual(["PageView"]);
  });

  it("belum memilih: kotak tampil dan Pixel belum dimuat", async () => {
    localStorage.clear();
    vi.resetModules();
    const fresh = await import("./cookie-banner");
    const pixel = await import("./meta-pixel");
    render(
      <>
        <pixel.MetaPixel pixelId={PIXEL_ID} />
        <fresh.CookieBanner />
      </>,
    );
    expect(banner()).not.toBeNull();
    expect(metaScripts()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Tolak" }));
    expect(banner()).toBeNull();
    expect(metaScripts()).toHaveLength(0);
  });
});
