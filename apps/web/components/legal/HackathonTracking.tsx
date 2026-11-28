"use client";

import { useEffect, useState } from "react";
import { getConsent, setConsent } from "@workspace/analytics/client";
import { Button } from "@workspace/ui/components/shadcn/button";

const trackerId = "ship-or-die-hackathon-tracker";

export function isHackathonTrackingAvailable(): boolean {
  const { hostname } = window.location;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return (
    (hostname === "saasforge.cc" || hostname === "www.saasforge.cc") &&
    browser.doNotTrack !== "1" &&
    browser.globalPrivacyControl !== true
  );
}

export function loadHackathonTracker() {
  if (!isHackathonTrackingAvailable() || getConsent() !== "granted" || document.getElementById(trackerId)) return;

  const script = document.createElement("script");
  script.id = trackerId;
  script.src = "https://www.ship-or-die.com/hackathon/verify.js";
  script.defer = true;
  script.dataset.site = "14cc1b5cccc25684bb0152f261355ed19b1318c9";
  script.referrerPolicy = "origin";
  document.head.appendChild(script);
}

export function HackathonTrackingNotice() {
  const [canChoose, setCanChoose] = useState(false);
  useEffect(() => setCanChoose(isHackathonTrackingAvailable()), []);

  function changeConsent(consent: "granted" | "denied") {
    setConsent(consent);
    // Reload to clear the vendor's page-navigation listeners after withdrawal.
    window.location.reload();
  }

  return (
    <>
      <h4>Ship or Die hackathon traffic verification</h4>
      <p>
        If you accept optional analytics, SaaS Forge shares the page path, referring website, campaign source and
        medium, and whether the visit carried an ad click marker with Ship or Die. The hackathon organizers use this
        information to verify traffic sources and identify paid traffic for contest scoring. The verification script
        uses no tracking cookies or persistent browser identifiers. It respects Global Privacy Control and Do Not Track.
        See the <a href="https://www.ship-or-die.com/privacy">Ship or Die privacy policy</a> for more information.
      </p>
      {canChoose && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => changeConsent("denied")}>
            Decline optional analytics
          </Button>
          <Button type="button" size="sm" onClick={() => changeConsent("granted")}>
            Accept optional analytics
          </Button>
        </div>
      )}
    </>
  );
}
