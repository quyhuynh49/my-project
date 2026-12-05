import { AppSidebar } from "@/components/common/app-sidebar";
import { AUTH_KEYS } from "@/features/auth/constants/auth.keys";
import { getCurrentUser } from "@/features/auth/services/auth.server";
import { requireSession } from "@/lib/auth-session";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSession(); // require authenticated

  const user = await getCurrentUser();

  const queryClient = new QueryClient();

  queryClient.setQueryData(AUTH_KEYS.user, user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AppSidebar>{children}</AppSidebar>
    </HydrationBoundary>
  );
}

// HydrationBoundary + dehydrate()	Đồng bộ Cache từ Server xuống Browser
