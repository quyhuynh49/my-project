import { TopLoader } from "@/components/common/top-loader";
import { QueryProvider } from "@/components/providers/query-provider";
import type { ReactNode } from "react";
import { GlobalLoadingComponent } from "../components/common/global-loading";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <GlobalLoadingComponent />
          <TopLoader />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
