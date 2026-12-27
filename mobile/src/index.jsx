import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { CssBaseline, ThemeProvider } from "@mui/material";
import App from "./App";
import "../../web/src/index.css";
import "./mobile.css";
import { store } from "../../web/src/Game/GameState/store";
import theme from "../../web/src/theme";
import { redirectToPreferredApp } from "../../web/src/appPreferences";

const redirected =
  import.meta.env.PROD &&
  redirectToPreferredApp("mobile", import.meta.env.BASE_URL);

if (!redirected) {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App />
        </ThemeProvider>
      </Provider>
    </React.StrictMode>
  );
}
