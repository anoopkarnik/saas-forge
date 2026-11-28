import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { getConsent } from "@workspace/analytics/client";
import { getMessages } from "@workspace/i18n/messages";
import type { Window as HappyDomWindow } from "happy-dom";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HackathonTrackingNotice } from "@/components/legal/HackathonTracking";
import { SiteConfigProvider } from "@/components/site-config/SiteConfigProvider";
import type { PublicSiteConfig } from "@/lib/site-config/registry";
import { AnalyticsProvider } from "./AnalyticsProvider";

vi.mock("@workspace/auth/better-auth/auth-client", () => ({
  useSession: () => ({ data: null }),
}));

const scriptUrl = "https://www.ship-or-die.com/hackathon/verify.js";
const config = { "analytics.consentRequired": false } as PublicSiteConfig;
const browserSettings = (window as unknown as HappyDomWindow).happyDOM.settings;
const { disableJavaScriptFileLoading, handleDisabledFileLoadingAsSuccess } = browserSettings;

function trackerScripts() {
  return document.head.querySelectorAll<HTMLScriptElement>(`script[src="${scriptUrl}"]`);
}

function renderProvider() {
  return render(
    <NextIntlClientProvider locale="en" messages={getMessages("en")} timeZone="UTC">
      <SiteConfigProvider config={config}>
        <AnalyticsProvider />
      </SiteConfigProvider>
    </NextIntlClientProvider>,
  );
}

beforeEach(() => {
  browserSettings.disableJavaScriptFileLoading = true;
  browserSettings.handleDisabledFileLoadingAsSuccess = true;
  vi.stubGlobal("location", { hostname: "www.saasforge.cc" });
});

afterEach(() => {
  cleanup();
  for (const script of trackerScripts()) script.remove();
  document.cookie = "sf_analytics_consent=; Max-Age=0; Path=/";
  browserSettings.disableJavaScriptFileLoading = disableJavaScriptFileLoading;
  browserSettings.handleDisabledFileLoadingAsSuccess = handleDisabledFileLoadingAsSuccess;
  vi.unstubAllGlobals();
});

describe("Ship or Die traffic tracking", () => {
  it("waits for opt-in and adds the vendor script to the head once", () => {
    const page = renderProvider();
    expect(trackerScripts()).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(getConsent()).toBe("granted");
    expect(trackerScripts()[0]?.dataset.site).toBe("14cc1b5cccc25684bb0152f261355ed19b1318c9");
    expect(trackerScripts()[0]?.defer).toBe(true);

    page.unmount();
    renderProvider();
    expect(trackerScripts()).toHaveLength(1);
  });

  it("keeps the tracker off after a visitor declines", () => {
    const page = renderProvider();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(getConsent()).toBe("denied");
    page.unmount();
    renderProvider();
    expect(trackerScripts()).toHaveLength(0);
  });

  it("applies a withdrawal from the privacy notice on reload", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { hostname: "www.saasforge.cc", reload });
    document.cookie = "sf_analytics_consent=granted; Path=/";
    const page = renderProvider();
    expect(trackerScripts()).toHaveLength(1);

    render(<HackathonTrackingNotice />);
    fireEvent.click(screen.getByRole("button", { name: "Decline optional analytics" }));
    expect(getConsent()).toBe("denied");
    expect(reload).toHaveBeenCalledOnce();

    page.unmount();
    trackerScripts()[0]?.remove();
    renderProvider();
    expect(trackerScripts()).toHaveLength(0);
  });

  it.each([
    ["a preview host", { hostname: "preview.vercel.app" }, {}],
    ["Global Privacy Control", { hostname: "www.saasforge.cc" }, { globalPrivacyControl: true }],
    ["Do Not Track", { hostname: "www.saasforge.cc" }, { doNotTrack: "1" }],
  ])("keeps the tracker off with %s even with saved consent", (_label, location, navigator) => {
    document.cookie = "sf_analytics_consent=granted; Path=/";
    vi.stubGlobal("location", location);
    vi.stubGlobal("navigator", navigator);
    renderProvider();
    expect(trackerScripts()).toHaveLength(0);
  });
});
