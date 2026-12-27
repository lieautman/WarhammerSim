export const APP_PREFERENCES_KEY = "warhammerSim.appPreferences";

const DEFAULT_APP_PREFERENCES = {
  useWebAppOnMobile: false,
  useMobileAppOnWeb: false
};

export function readAppPreferences() {
  try {
    const saved = localStorage.getItem(APP_PREFERENCES_KEY);
    if (!saved) return { ...DEFAULT_APP_PREFERENCES };
    const parsed = JSON.parse(saved);
    return {
      useWebAppOnMobile: parsed.useWebAppOnMobile === true,
      useMobileAppOnWeb: parsed.useMobileAppOnWeb === true
    };
  } catch (error) {
    console.error("Could not load app display preferences.", error);
    return { ...DEFAULT_APP_PREFERENCES };
  }
}

export function saveAppPreferences(preferences) {
  localStorage.setItem(APP_PREFERENCES_KEY, JSON.stringify(preferences));
}

export function isMobileDevice(viewportWidth, maxTouchPoints) {
  return viewportWidth <= 768 || maxTouchPoints > 0;
}

export function getPreferredApp(isMobile, preferences) {
  if (isMobile) {
    return preferences.useWebAppOnMobile ? "web" : "mobile";
  }
  return preferences.useMobileAppOnWeb ? "mobile" : "web";
}

export function redirectToPreferredApp(currentApp, baseUrl) {
  const preferences = readAppPreferences();
  const isMobile = isMobileDevice(
    window.innerWidth,
    navigator.maxTouchPoints
  );
  const preferredApp = getPreferredApp(isMobile, preferences);
  if (preferredApp === currentApp) return false;

  const appBaseUrl = new URL(baseUrl, window.location.origin);
  const webBaseUrl =
    currentApp === "web" ? appBaseUrl : new URL("../", appBaseUrl);
  const targetUrl =
    preferredApp === "mobile"
      ? new URL("mobile/", webBaseUrl)
      : webBaseUrl;
  if (targetUrl.pathname === window.location.pathname) return false;

  window.location.replace(targetUrl.href);
  return true;
}
