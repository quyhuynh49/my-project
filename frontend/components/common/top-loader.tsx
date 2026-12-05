"use client";

import NextTopLoader from "nextjs-toploader";

export function TopLoader() {
  return (
    <NextTopLoader
      color="var(--color-primary)"
      height={3}
      initialPosition={0.08}
      crawlSpeed={200}
      speed={200}
      easing="ease"
      crawl={true}
      showSpinner={false}
      showForHashAnchor={false}
      shadow={false}
      zIndex={9999}
    />
  );
}
