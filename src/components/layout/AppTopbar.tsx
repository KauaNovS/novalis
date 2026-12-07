"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Search, ChevronDown } from "lucide-react";

type SessionUser = { name?: string; avatar?: string | null };

const routeLabels: Array<[string, string]> = [
  ["/dashboard", "Painel geral"],
  ["/developers", "Incorporadoras"],
  ["/projects", "Empreendimentos"],
  ["/profile", "Minha conta"],
  ["/partnerships", "Parcerias"],
  ["/admin", "Administração"],
];

export default function AppTopbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [query, setQuery] = useState("");
  const [crumb, setCrumb] = useState("NOVALIS");

  useEffect(() => {
    const loadUser = () => fetch("/api/users/me", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setUser(data ? { name: data.name, avatar: data.avatar } : null))
      .catch(() => setUser(null));
    void loadUser();
    window.addEventListener("novalis-profile-updated", loadUser);
    return () => window.removeEventListener("novalis-profile-updated", loadUser);
  }, []);

  useEffect(() => {
    const match = routeLabels.find(([route]) => pathname === route || pathname.startsWith(`${route}/`));
    if (pathname.startsWith("/projects/tag-aclimacao") || pathname.startsWith("/projects/mirror") || pathname.startsWith("/projects/prices") || pathname.startsWith("/projects/gallery") || pathname.startsWith("/projects/implantation")) {
      setCrumb("TAG Aclimação");
    } else if (pathname.startsWith("/developers/")) {
      setCrumb("Perfil da incorporadora");
    } else {
      setCrumb(match?.[1] ?? "NOVALIS");
    }
  }, [pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  const initials = (user?.name || "K").split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return <header className="app-topbar">
    <div className="app-breadcrumb"><span>NOVALIS</span><b>/</b><strong>{crumb}</strong></div>
    <form className="app-global-search" onSubmit={submitSearch} role="search">
      <Search size={17} aria-hidden="true" />
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar empreendimento, unidade ou incorporadora" aria-label="Busca global" />
      <kbd>Enter</kbd>
    </form>
    <div className="app-topbar-actions">
      <Link href="/notifications" className="app-icon-button" aria-label="Notificações"><Bell size={18} /></Link>
      <Link href="/profile" className="app-account-button" aria-label="Abrir meu perfil">
        {user?.avatar ? <img src={user.avatar} alt="" /> : <span>{initials}</span>}
        <span className="app-account-name">{user?.name || "Minha conta"}</span>
        <ChevronDown size={15} />
      </Link>
    </div>
  </header>;
}
