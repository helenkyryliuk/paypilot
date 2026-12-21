import { Outlet, ScrollRestoration } from "react-router";

// Wraps every page. Links inside the app change the page without reloading
// it, so without ScrollRestoration the browser would keep the last page's
// scroll position: "Try the demo" clicked halfway down the landing page would
// open the dashboard halfway down. With it, each new page opens at the top,
// and Back and Forward return to where you were.
export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
