"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, LayoutDashboard, Layers3, LogOut, Shield, Users, type LucideIcon } from "lucide-react";

const primaryItems = [
  { href: "/dashboard", label: "Painel geral", icon: LayoutDashboard },
  { href: "/developers", label: "Incorporadoras", icon: Building2 },
  { href: "/projects", label: "Empreendimentos", icon: Layers3 },
];

type UserInfo = { name?: string; role?: string; avatar?: string | null };
type WorkspaceFeatures = { partnerships: boolean };

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [features, setFeatures] = useState<WorkspaceFeatures>({ partnerships: false });

  useEffect(() => {
    const loadUser = () => fetch("/api/users/me", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setUser(data ? { name: data.name, role: data.role, avatar: data.avatar } : null))
      .catch(() => setUser(null));
    void loadUser();
    window.addEventListener("novalis-profile-updated", loadUser);
    fetch("/api/workspace", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setFeatures({ partnerships: Boolean(data?.features?.partnerships) }))
      .catch(() => setFeatures({ partnerships: false }));
    return () => window.removeEventListener("novalis-profile-updated", loadUser);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("partnerToken");
    localStorage.removeItem("partnerCompany");
    router.push("/login");
  }

  function itemLink(href: string, label: string, Icon: LucideIcon) {
    const active = pathname === href || (href !== "/projects" && pathname.startsWith(`${href}/`));
    return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rail-link ${active ? "is-active" : ""}`}>
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
    </Link>;
  }

  const initials = (user?.name || "N").split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return <aside className="novalis-rail" aria-label="Navegação principal">
    <Link href="/dashboard" className="rail-brand" aria-label="NOVALIS · painel geral"><span aria-hidden="true">✦</span></Link>
    <div className="rail-workspace"><span className="rail-workspace-mark">N</span><span><b>NOVALIS</b><small>Catálogo imobiliário</small></span></div>
    <div className="rail-caption">ESPAÇO DE TRABALHO</div>
    <nav className="rail-nav" aria-label="Seções">
      {primaryItems.map(({ href, label, icon }) => itemLink(href, label, icon))}
      {features.partnerships && itemLink("/partnerships", "Parcerias", Building2)}
      {user?.role === "MASTER" && <>
        <div className="rail-caption rail-admin-caption">ADMINISTRAÇÃO</div>
        {itemLink("/admin/access", "Acessos", Shield)}
        {itemLink("/admin/teams", "Equipe", Users)}
      </>}
    </nav>
    <div className="rail-bottom">
      {user && <Link href="/profile" className="rail-profile" aria-label={`Perfil de ${user.name || "usuário"}`}>
        {user.avatar ? <img className="rail-avatar" src={user.avatar} alt=""/> : <span className="rail-avatar">{initials}</span>}<span className="rail-profile-copy"><b>{user.name || "Minha conta"}</b><small>{user.role === "MASTER" ? "Administrador" : "Conta Novalis"}</small></span>
      </Link>}
      <button onClick={logout} className="rail-link rail-logout"><LogOut size={17} aria-hidden="true"/><span>Sair</span></button>
    </div>
  </aside>;
}
