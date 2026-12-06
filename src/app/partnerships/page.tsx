"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Building2, Check, X } from "lucide-react";

interface PartnershipRequest {
  id: string;
  status: string;
  message: string | null;
  requestedPermissions: string;
  createdAt: string;
  project: { id: string; name: string; imageUrl: string | null };
  targetOrganization: { id: string; name: string };
  applicantOrganization: { id: string; name: string; type: string | null } | null;
  applicantUser: { id: string; name: string; email: string };
  grant: { id: string; status: string; expiresAt: string | null } | null;
  viewerCanReview: boolean;
}

const statusLabels: Record<string, string> = { PENDING: "Aguardando análise", APPROVED: "Aprovada", REJECTED: "Recusada", REVOKED: "Acesso revogado" };

export default function PartnershipsPage() {
  const [items, setItems] = useState<PartnershipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/partnership-requests");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Não foi possível carregar as parcerias.");
    setItems(data);
  }, []);
  useEffect(() => { load().catch((reason) => setError(reason instanceof Error ? reason.message : "Erro ao carregar parcerias.")).finally(() => setLoading(false)); }, [load]);
  async function decide(id: string, action: "APPROVE" | "REJECT" | "REVOKE") {
    if (action === "REVOKE" && !window.confirm("Revogar o acesso deste parceiro ao empreendimento?")) return;
    setBusyId(id); setError("");
    try {
      const response = await fetch(`/api/partnership-requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível atualizar a parceria.");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível atualizar a parceria."); }
    finally { setBusyId(""); }
  }
  return <main className="min-h-screen bg-[#f4f6f9] px-5 py-8 text-[#152033] md:px-10">
    <div className="mx-auto max-w-6xl">
      <p className="text-[10px] font-extrabold tracking-[.18em] text-cyan-700">RELACIONAMENTO ENTRE EMPRESAS</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold tracking-tight">Parcerias</h1><p className="mt-2 text-sm text-slate-500">Pedidos comerciais por empreendimento, com acesso aprovado e revogável.</p></div><span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">{items.length} solicitações</span></div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-7 grid gap-3">{loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Carregando…</div> : items.map((item) => {
        const receivedAction = item.status === "PENDING" && item.viewerCanReview;
        return <article key={item.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex min-w-0 gap-4"><div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100">{item.project.imageUrl ? <img src={item.project.imageUrl} alt="" className="h-full w-full object-cover"/> : <Building2 size={22} className="text-slate-400"/>}</div><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-cyan-700">{item.applicantOrganization?.name || item.applicantUser.name} → {item.targetOrganization.name}</p><h2 className="mt-1 truncate font-semibold">{item.project.name}</h2><p className="mt-1 text-xs text-slate-500">{statusLabels[item.status] || item.status} · {new Date(item.createdAt).toLocaleDateString("pt-BR")}</p>{item.message && <p className="mt-2 text-sm text-slate-600">{item.message}</p>}<p className="mt-2 text-xs text-slate-400">Acesso solicitado: {JSON.parse(item.requestedPermissions).map((permission: string) => ({"catalog.read":"ficha pública","inventory.read":"espelho de unidades","pricing.read":"tabela de preços","documents.read":"materiais"}[permission] || permission)).join(" · ")}</p></div></div>
          <div className="flex flex-wrap gap-2">{receivedAction && <><button disabled={busyId===item.id} onClick={()=>decide(item.id,"APPROVE")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><Check size={15}/> Aprovar</button><button disabled={busyId===item.id} onClick={()=>decide(item.id,"REJECT")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 disabled:opacity-50"><X size={15}/> Recusar</button></>}{item.viewerCanReview && item.grant?.status === "ACTIVE" && <button disabled={busyId===item.id} onClick={()=>decide(item.id,"REVOKE")} className="rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700 disabled:opacity-50">Revogar acesso</button>}<a href={`/projects/${item.project.id}`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-600">Projeto <ArrowUpRight size={14}/></a></div>
        </article>;
      })}{!loading&&!items.length&&<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><Building2 className="mx-auto text-slate-400"/><h2 className="mt-3 font-semibold">Nenhuma solicitação por aqui</h2><p className="mt-1 text-sm text-slate-500">Quando um corretor ou imobiliária pedir acesso a um empreendimento, ele aparecerá nesta tela.</p></div>}</div>
    </div>
  </main>;
}
