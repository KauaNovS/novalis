"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import AppTopbar from "@/components/layout/AppTopbar";
import AIAssistant from "@/components/ai/AIAssistant";

const publicRoutes = ["/login", "/register", "/verify-identity", "/forgot-password", "/reset-password", "/partners/login", "/partners/register"];

export default function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    const isPublic = publicRoutes.includes(pathname);
    if (isPublic) {
      setAuthorized(true);
      return () => { active = false; };
    }

    setAuthorized(false);
    const partnerArea = pathname.startsWith("/partners/");
    const sessionEndpoint = partnerArea ? "/api/partners/session" : "/api/users/me";
    const fallbackToken = partnerArea ? localStorage.getItem("partnerToken") : localStorage.getItem("token");
    const headers = fallbackToken ? { Authorization: `Bearer ${fallbackToken}` } : undefined;

    fetch(sessionEndpoint, { headers, cache: "no-store" })
      .then((response) => {
        if (!active) return;
        if (response.ok) setAuthorized(true);
        else router.replace(partnerArea ? "/partners/login" : "/login");
      })
      .catch(() => {
        if (active) router.replace(partnerArea ? "/partners/login" : "/login");
      });

    return () => { active = false; };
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
        <div className="novalis-app-main">
          <AppTopbar />
          <div className="novalis-route-content">{children}</div>
        </div>
      </div>
      <AIAssistant />
    </>
  );
}
