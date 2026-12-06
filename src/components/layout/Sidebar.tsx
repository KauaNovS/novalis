"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Building2, Layers, Grid2X2, FileText, LogOut, Shield, Users } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Painel geral", icon: LayoutDashboard },
  { href: "/developers", label: "Incorporadoras", icon: Building2 },
  { href: "/projects", label: "Empreendimentos", icon: Layers },
  { href: "/units", label: "Espelho de unidades", icon: Grid2X2 },
  { href: "/documents", label: "Materiais", icon: FileText },
];
type UserInfo = { name?: string; role?: string };
type WorkspaceFeatures = { partnerships: boolean; inventory: boolean; documents: boolean };

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [features, setFeatures] = useState<WorkspaceFeatures>({ partnerships: false, inventory: false, documents: false });
  useEffect(() => {
    fetch("/api/users/me").then((response) => response.ok ? response.json() : null).then((data) => setUser(data ? { name: data.name, role: data.role } : null)).catch(() => setUser(null));
    fetch("/api/workspace").then((response) => response.ok ? response.json() : null).then((data) => setFeatures({ partnerships: Boolean(data?.features?.partnerships), inventory: Boolean(data?.features?.inventory), documents: Boolean(data?.features?.documents) })).catch(() => setFeatures({ partnerships: false, inventory: false, documents: false }));
  }, []);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("partnerToken");
    localStorage.removeItem("partnerCompany");
    router.push("/login");
  }
  return (
    <aside className="novalis-rail">
      <Link href="/dashboard" className="rail-brand" aria-label="NOVALIS início"><span>✦</span></Link>
      <div className="rail-caption">PORTFÓLIO GLOBAL</div>
      <nav className="rail-nav" aria-label="Navegação principal">
        {items.filter(({ href }) => href !== "/units" || features.inventory).filter(({ href }) => href !== "/documents" || features.documents).map(({href,label,icon:Icon}) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return <Link key={href} href={href} title={label} aria-label={label} className={`rail-link ${active ? "is-active" : ""}`}>
            <Icon size={19} strokeWidth={1.7} /><span>{label}</span>
          </Link>;
        })}
        {features.partnerships && <Link href="/partnerships" className={`rail-link ${pathname.startsWith("/partnerships") ? "is-active" : ""}`} title="Parcerias" aria-label="Parcerias"><Building2 size={19}/><span>Parcerias</span></Link>}
        {user?.role === "MASTER" && <>
          <Link href="/admin/access" className={`rail-link ${pathname.startsWith("/admin/access") ? "is-active" : ""}`} title="Acessos"><Shield size={19}/><span>Acessos</span></Link>
          <Link href="/admin/teams" className={`rail-link ${pathname.startsWith("/admin/teams") ? "is-active" : ""}`} title="Equipe"><Users size={19}/><span>Equipe</span></Link>
        </>}
      </nav>
      <div className="rail-bottom">
        {user && <Link href="/profile" title={user.name || "Perfil"} className="rail-avatar">{(user.name || "N").split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</Link>}
        <button onClick={logout} className="rail-link rail-logout" title="Sair" aria-label="Sair"><LogOut size={18}/><span>Sair</span></button>
      </div>
    </aside>
  );
}
