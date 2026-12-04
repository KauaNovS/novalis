"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ChevronRight,
  FileText,
  Globe,
  Layers,
  Plus,
  Search,
} from "lucide-react";

interface Developer {
  id: string;
  name: string;
  legalName: string | null;
  document: string | null;
  description: string | null;
  website: string | null;
  logo: string | null;
  active: boolean;
  _count?: { projects: number };
}

type StatusFilter = "all" | "active" | "inactive";

export default function DevelopersPage() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError("");
    const params = searchQuery ? "?search=" + encodeURIComponent(searchQuery) : "";

    fetch("/api/developers" + params)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Não foi possível carregar as incorporadoras.");
        if (!Array.isArray(data)) throw new Error(data.error || "A resposta do catálogo está inválida.");
        setDevelopers(data);
      })
      .catch((err: Error) => setError(err.message || "Erro ao carregar incorporadoras."))
      .finally(() => setLoading(false));
  }, [searchQuery, requestVersion]);

  const visibleDevelopers = developers.filter((developer) => {
    if (statusFilter === "active") return developer.active;
    if (statusFilter === "inactive") return !developer.active;
    return true;
  });
  const activeCount = developers.filter((developer) => developer.active).length;
  const portfolioCount = developers.filter((developer) => (developer._count?.projects || 0) > 0).length;
  const projectLinks = developers.reduce((total, developer) => total + (developer._count?.projects || 0), 0);

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "Todas", count: developers.length },
    { id: "active", label: "Ativas", count: activeCount },
    { id: "inactive", label: "Inativas", count: developers.length - activeCount },
  ];

  return (
    <main className="min-h-screen bg-[#f3f5f8] px-5 py-7 text-[#17202c] md:px-9 md:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-2 text-[10px] font-semibold tracking-[0.18em] text-[#31718a]">CATÁLOGO GLOBAL · EMPRESAS</div>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-[#17202c] md:text-[38px]">Incorporadoras</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#687484]">
              Consulte as empresas responsáveis e abra o portfólio de empreendimentos cadastrado no Novalis.
            </p>
          </div>
          <Link
            href="/developers/new"
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#1d4ed8] px-4 text-sm font-medium text-white shadow-sm transition hover:bg-[#1c43b8] md:self-auto"
          >
            <Plus size={16} />
            Cadastrar incorporadora
          </Link>
        </div>

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Resumo do catálogo">
          <div className="rounded-xl border border-[#e3e8ee] bg-white px-4 py-4 shadow-[0_3px_12px_rgba(20,32,48,0.03)]">
            <span className="text-xs text-[#768292]">Empresas encontradas</span>
            <strong className="mt-2 block text-2xl font-semibold tracking-tight text-[#17202c]">{developers.length}</strong>
            <span className="mt-1 block text-[11px] text-[#929ba7]">no catálogo de incorporadoras</span>
          </div>
          <div className="rounded-xl border border-[#e3e8ee] bg-white px-4 py-4 shadow-[0_3px_12px_rgba(20,32,48,0.03)]">
            <span className="text-xs text-[#768292]">Empresas ativas</span>
            <strong className="mt-2 block text-2xl font-semibold tracking-tight text-[#17202c]">{activeCount}</strong>
            <span className="mt-1 block text-[11px] text-[#929ba7]">com cadastro habilitado</span>
          </div>
          <div className="rounded-xl border border-[#e3e8ee] bg-white px-4 py-4 shadow-[0_3px_12px_rgba(20,32,48,0.03)]">
            <span className="text-xs text-[#768292]">Portfólios relacionados</span>
            <strong className="mt-2 block text-2xl font-semibold tracking-tight text-[#17202c]">{portfolioCount}</strong>
            <span className="mt-1 block text-[11px] text-[#929ba7]">{projectLinks} vínculos com empreendimentos</span>
          </div>
        </section>

        <section className="mb-5 rounded-xl border border-[#e3e8ee] bg-white p-3 shadow-[0_3px_12px_rgba(20,32,48,0.03)] md:p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <label className="relative block w-full md:max-w-[440px]">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8793a1]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar por incorporadora..."
                aria-label="Buscar por incorporadora"
                className="h-10 w-full rounded-lg border border-[#e1e6ec] bg-[#fbfcfd] pl-10 pr-3 text-sm text-[#263342] outline-none transition placeholder:text-[#9aa4af] focus:border-[#7294c6] focus:ring-2 focus:ring-[#dce8f8]"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setStatusFilter(filter.id)}
                  aria-pressed={statusFilter === filter.id}
                  className={"inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs transition " + (
                    statusFilter === filter.id
                      ? "border-[#1c2a3a] bg-[#1c2a3a] font-medium text-white"
                      : "border-[#e1e6ec] bg-white text-[#647181] hover:border-[#bfcbd8] hover:text-[#263342]"
                  )}
                >
                  {filter.label}
                  <span className={statusFilter === filter.id ? "text-white/70" : "text-[#98a2ae"}>{filter.count}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#2c3744]">Empresas responsáveis</h2>
            <p className="mt-1 text-xs text-[#84909e]">{visibleDevelopers.length} de {developers.length} empresas</p>
          </div>
          <span className="hidden items-center gap-1.5 text-[11px] text-[#84909e] sm:inline-flex">
            <Layers size={14} />
            {projectLinks} vínculos com projetos
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-52 animate-pulse rounded-xl border border-[#e3e8ee] bg-white p-5">
                <div className="h-12 w-12 rounded-lg bg-[#edf1f5]" />
                <div className="mt-5 h-4 w-2/5 rounded bg-[#edf1f5]" />
                <div className="mt-3 h-3 w-3/5 rounded bg-[#f1f3f6]" />
                <div className="mt-8 h-px w-full bg-[#edf1f5]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#f0d9d9] bg-white p-8 text-center">
            <p className="text-sm text-[#a34343]">{error}</p>
            <button onClick={() => setRequestVersion((version) => version + 1)} className="mt-4 text-xs font-medium text-[#315f9e] hover:underline">
              Limpar busca e tentar novamente
            </button>
          </div>
        ) : visibleDevelopers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d8e0e8] bg-white px-6 py-14 text-center">
            <Building2 size={26} className="mx-auto text-[#9aa6b3]" />
            <h3 className="mt-3 text-base font-medium text-[#344253]">Nenhuma incorporadora encontrada</h3>
            <p className="mt-1 text-sm text-[#8793a1]">Ajuste a busca ou escolha outro filtro para consultar o catálogo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {visibleDevelopers.map((developer) => {
              const projectCount = developer._count?.projects || 0;
              const initials = developer.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase();

              return (
                <Link
                  key={developer.id}
                  href={"/developers/" + developer.id}
                  className="group rounded-xl border border-[#e1e6ec] bg-white p-5 shadow-[0_3px_12px_rgba(20,32,48,0.025)] transition hover:-translate-y-0.5 hover:border-[#c3cfdd] hover:shadow-[0_12px_28px_rgba(20,32,48,0.08)]"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e4e9ef] bg-[#f1f4f7] text-sm font-semibold tracking-wide text-[#34485e]">
                      {developer.logo ? (
                        <img src={developer.logo} alt="" className="h-full w-full object-cover" />
                      ) : (
                        initials || <Building2 size={21} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold tracking-[-0.02em] text-[#202b38]">{developer.name}</h3>
                        <span className={"inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium " + (
                          developer.active ? "bg-[#e8f5ee] text-[#28714a]" : "bg-[#f0f2f4] text-[#76808c]"
                        )}>
                          <span className={"h-1.5 w-1.5 rounded-full " + (developer.active ? "bg-[#39a36a]" : "bg-[#97a0aa]")} />
                          {developer.active ? "Ativa" : "Inativa"}
                        </span>
                      </div>
                      {developer.legalName && (
                        <p className="mt-1 truncate text-xs text-[#83909d]">{developer.legalName}</p>
                      )}
                      {developer.description && (
                        <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#697686]">{developer.description}</p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#7e8a97]">
                        {developer.document && (
                          <span className="inline-flex items-center gap-1.5">
                            <FileText size={13} />
                            <span className="max-w-[180px] truncate">{developer.document}</span>
                          </span>
                        )}
                        {developer.website && (
                          <span className="inline-flex items-center gap-1.5">
                            <Globe size={13} />
                            <span className="max-w-[180px] truncate">{developer.website.replace(/^https?:\/\//, "")}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="mt-1 shrink-0 text-[#99a5b2] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#345f9d]" />
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#edf0f3] pt-4">
                    <span className="inline-flex items-center gap-2 text-xs text-[#617080]">
                      <Layers size={14} />
                      {projectCount} {projectCount === 1 ? "empreendimento relacionado" : "empreendimentos relacionados"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#345f9d]">
                      Abrir portfólio
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#ece7d8] bg-[#fbfaf6] px-3.5 py-3 text-[11px] leading-5 text-[#756e5f]">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#f0ead8] text-[10px] font-semibold text-[#806d42]">i</span>
          <p>O catálogo apresenta as incorporadoras e seus vínculos registrados no banco do Novalis. Os dados exibidos são carregados do cadastro atual.</p>
        </div>
      </div>
    </main>
  );
}
