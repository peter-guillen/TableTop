import { useEffect, useState } from "react";
import { useRouteError } from "react-router";
import { LuBug, LuMapPin } from "react-icons/lu";
import { ErrorPage } from "./ErrorPage.tsx";
import { LoadingSpinner } from "../../shared/components/LoadingSpinner.tsx";

// Vite sends this event when a page's code can't be fetched, with the same
// error the router then passes to CrashPage. Browsers each word that error
// differently, so this is how CrashPage tells it apart from a bug in a page
let failedPageLoad: unknown;
window.addEventListener("vite:preloadError", (event) => {
  failedPageLoad = event.payload;
});

// The router shows this when a page throws while rendering or its code can't
// be fetched. Going to another page clears it
export function CrashPage() {
  const error = useRouteError();

  // Every deploy renames the files that changed, so a tab opened before the
  // deploy can ask for a page file that is gone. Reloading picks up the new
  // version. This file's own URL changes on every deploy, so it marks which
  // build this tab already reloaded for: the same build never reloads twice,
  // which rules out a loop. No reload while offline, where it would replace
  // the app with the browser's own error page
  const [shouldReload] = useState(
    () =>
      error !== undefined &&
      error === failedPageLoad &&
      navigator.onLine &&
      sessionStorage.getItem("reloadedForBuild") !== import.meta.url,
  );

  useEffect(() => {
    if (!shouldReload) return;
    sessionStorage.setItem("reloadedForBuild", import.meta.url);
    window.location.reload();
  }, [shouldReload]);

  if (shouldReload) return <LoadingSpinner />;

  return (
    <ErrorPage
      title="Critical Fail"
      subtitle="Something on this page broke."
      message="It's not your fault. Reload the page to roll again, or head home. The rest of the site still works."
      location="Behind the GM Screen"
      icon={LuBug}
      locationIcon={LuMapPin}
      onReload={() => window.location.reload()}
    />
  );
}
