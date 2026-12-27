import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { Provider } from "react-redux";
import { store } from "./Game/GameState/store";
import { CssBaseline, ThemeProvider } from "@mui/material";
import theme from "./theme";
import {
  getPreferredApp,
  isMobileDevice,
  readAppPreferences,
  redirectToPreferredApp
} from "./appPreferences";

const isMobile = isMobileDevice(
  window.innerWidth,
  navigator.maxTouchPoints
);
const redirected =
  import.meta.env.PROD &&
  redirectToPreferredApp("web", import.meta.env.BASE_URL);

if (!redirected) {
  const root = ReactDOM.createRoot(document.getElementById("root"));
  const renderApp = async () => {
    let SelectedApp = App;
    const preferredApp = getPreferredApp(
      isMobile,
      readAppPreferences()
    );
    if (import.meta.env.DEV && preferredApp === "mobile") {
      const [mobileApp] = await Promise.all([
        import("../../mobile/src/App"),
        import("../../mobile/src/mobile.css")
      ]);
      SelectedApp = mobileApp.default;
    }

    root.render(
      <React.StrictMode>
        <Provider store={store}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <SelectedApp />
          </ThemeProvider>
        </Provider>
      </React.StrictMode>
    );
  };
  renderApp();
}
