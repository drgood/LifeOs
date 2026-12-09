import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import type { LoaderFunctionArgs, SerializeFrom } from "@remix-run/node";
import { json } from "@remix-run/node";
import type { ShouldRevalidateFunction } from "@remix-run/react";
import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  useLoaderData,
} from "@remix-run/react";
import { SnackbarProvider } from "notistack";
import { StrictMode, useEffect, useMemo, useState } from "react";
import { serverToClientGlobalProperties } from "@jupiter/core/config-client";
import { GLOBAL_PROPERTIES } from "@jupiter/core/config-server";
import { getPublicName } from "#/core/utils";

import { getGuestApiClient } from "~/api-clients.server";

function buildTheme(useNightMode: boolean) {
  return createTheme({
    palette: {
      mode: useNightMode ? "dark" : "light",
      primary: {
        main: useNightMode ? "#60A5FA" : "#2563EB",
        light: useNightMode ? "#93C5FD" : "#3B82F6",
        dark: useNightMode ? "#3B82F6" : "#1D4ED8",
      },
      secondary: {
        main: useNightMode ? "#2DD4BF" : "#0D9488",
        light: useNightMode ? "#5EEAD4" : "#14B8A6",
        dark: useNightMode ? "#14B8A6" : "#0F766E",
      },
      background: useNightMode
        ? {
            default: "#0B1120",
            paper: "#111827",
          }
        : {
            default: "#F8FAFC",
            paper: "#FFFFFF",
          },
      divider: useNightMode ? "rgba(148, 163, 184, 0.16)" : "#E2E8F0",
      text: useNightMode
        ? {
            primary: "#F1F5F9",
            secondary: "#94A3B8",
            disabled: "#475569",
          }
        : {
            primary: "#0F172A",
            secondary: "#475569",
            disabled: "#94A3B8",
          },
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      h5: { fontWeight: 600, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600, letterSpacing: "-0.01em" },
      subtitle1: { fontWeight: 600 },
      button: {
        textTransform: "none",
        fontWeight: 500,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            overflowX: "hidden",
          },
          body: {
            overflowX: "hidden",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundColor: useNightMode ? "#0F172A" : "#0F172A",
            color: "#F8FAFC",
            borderBottom: useNightMode
              ? "1px solid rgba(148, 163, 184, 0.16)"
              : "1px solid rgba(15, 23, 42, 0.12)",
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            border: useNightMode
              ? "1px solid rgba(148, 163, 184, 0.16)"
              : "1px solid #E2E8F0",
            boxShadow: useNightMode
              ? "none"
              : "0 1px 2px rgba(15, 23, 42, 0.04)",
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            paddingLeft: 14,
            paddingRight: 14,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            marginLeft: 8,
            marginRight: 8,
            marginBottom: 2,
          },
        },
      },
    },
  });
}

export async function loader({ request }: LoaderFunctionArgs) {
  let useNightMode: boolean | null = null;
  try {
    const apiClient = await getGuestApiClient(request);
    const result = await apiClient.users.webUiSettingsLoad({});
    useNightMode = result.web_ui_settings.use_night_mode;
  } catch {
    // Not authenticated or settings not found - fall back to OS preference on the client
  }

  return json({
    globalProperties: serverToClientGlobalProperties(GLOBAL_PROPERTIES),
    useNightMode,
  });
}

export function meta({ data }: { data: SerializeFrom<typeof loader> }) {
  return [
    { charset: "utf-8" },
    { title: getPublicName(data.globalProperties) },
  ];
}

export function links() {
  return [{ rel: "manifest", href: "/pwa-manifest" }];
}

export const shouldRevalidate: ShouldRevalidateFunction = ({ nextUrl }) => {
  return nextUrl.searchParams.has("invalidateTopLevel");
};

export default function Root() {
  const loaderData = useLoaderData<typeof loader>();

  const osPrefersDark =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false;
  const [systemNightMode, setSystemNightMode] = useState(osPrefersDark);

  useEffect(() => {
    if (loaderData.useNightMode !== null) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemNightMode(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemNightMode(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [loaderData.useNightMode]);

  const effectiveNightMode = loaderData.useNightMode ?? systemNightMode;
  const theme = useMemo(
    () => buildTheme(effectiveNightMode),
    [effectiveNightMode],
  );
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <StrictMode>
          <ThemeProvider theme={theme}>
            <SnackbarProvider>
              <CssBaseline />
              <Outlet />
            </SnackbarProvider>
          </ThemeProvider>
        </StrictMode>
        <Scripts />
        <LiveReload />
      </body>
    </html>
  );
}
