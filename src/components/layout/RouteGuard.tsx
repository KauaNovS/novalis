"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import AIAssistant from "@/components/ai/AIAssistant";

const publicRoutes = ["/login", "/register"];

export default function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token && !publicRoutes.includes(pathname)) {
      router.replace("/login");
    } else {
      setAuthorized(true);
    }
  }, [pathname, router]);

  const isPublicRoute = publicRoutes.includes(pathname);

  if (!authorized && !isPublicRoute) {
    return null;
  }

  if (isPublicRoute) return <>{children}</>;

  return (
    <>
      <div className="novalis-app-shell">
        <Sidebar />
        <main className="novalis-app-main">{children}</main>
      </div>
      <AIAssistant />
    </>
  );
}
