import { describe, expect, it } from "vitest";
import { getPreferredApp, isMobileDevice } from "./appPreferences";

describe("app display preferences", () => {
  it("uses a narrow viewport or touch support to identify mobile", () => {
    expect(isMobileDevice(768, 0)).toBe(true);
    expect(isMobileDevice(769, 0)).toBe(false);
    expect(isMobileDevice(1200, 1)).toBe(true);
  });

  it("selects the mobile app by default on mobile and the web app on desktop", () => {
    const preferences = {
      useWebAppOnMobile: false,
      useMobileAppOnWeb: false
    };
    expect(getPreferredApp(true, preferences)).toBe("mobile");
    expect(getPreferredApp(false, preferences)).toBe("web");
  });

  it("honors app preferences for the matching device type", () => {
    expect(
      getPreferredApp(true, {
        useWebAppOnMobile: true,
        useMobileAppOnWeb: false
      })
    ).toBe("web");
    expect(
      getPreferredApp(false, {
        useWebAppOnMobile: false,
        useMobileAppOnWeb: true
      })
    ).toBe("mobile");
  });
});
