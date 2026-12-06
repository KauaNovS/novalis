"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, ShieldCheck } from "lucide-react";

type Professional = { id: string; creci: string; region: string; submittedAt: string; user: { name: string; email: string; identityStatus: string; emailVerifiedAt: string | null; phoneVerifiedAt: string | null } };
type Organization = { id: string; name: string; legalName: string | null; type: string | null; cnpj: string | null; createdAt: string; memberships: { user: { name: string; email: string; phone: string | null } }[] };

export default function IdentityReviewPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const token = () => localStorage.getItem("token") || "";
  const load = async () => {
    const headers = { Authorization: `Bearer ${token()}` };
    const [p, o] = await Promise.all([fetch("/api/admin/professional-profiles", { headers }), fetch("/api/admin/organizations", { headers })]);
    const [pd, od] = await Promise.all([p.json(), o.json()]);
    if (!p.ok || !o.ok) throw new Error(pd.error || od.error || "Não foi possível carregar as solicitações.");
    setProfessionals(pd); setOrganizations(od);
  };
  useEffect(() => { load().catch(cause => setError(cause.message)); }, []);

  const review = async (kind: "professional" | "organization", id: string, status: "VERIFIED" | "APPROVED" | "REJECTED") => {
    setBusy(id); setError("");
    try {
      const response = await fetch(kind === "professional" ? `/api/admin/professional-profiles/${id}` : `/api/admin/organizations/${id}`, {
        method: kind === "professional" ? "PATCH" : "PATCH",
        headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
        body: JSON.stringify(kind === "professional" ? { status, reviewNote: status === "VERIFIED" ? "Conferido pela equipe Novalis." : "Solicite a correção dos dados e envie novamente." } : { status, note: status === "APPROVED" ? "CNPJ e responsável conferidos pela equipe Novalis." : "Solicite a correção dos dados e envie novamente." }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível registrar a decisão.");
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Falha ao revisar solicitação."); }
    finally { setBusy(""); }
  };

  return <main className="identity-page"><header className="identity-header"><Link href="/admin/access"><ArrowLeft size={16}/> Administração</Link><div><span>SEGURANÇA DE CADASTRO</span><h1>Validação de identidade</h1><p>Conferências humanas antes de liberar acesso profissional ou empresarial.</p></div></header>
    {error && <div className="identity-alert error" role="alert">{error}</div>}
    <section className="identity-card"><div className="identity-card-title"><div className="identity-icon"><ShieldCheck size={19}/></div><div><h2>CRECI aguardando conferência</h2><p>Confirme o registro na região indicada antes de habilitar o perfil corretor.</p></div><span className="identity-status pending">{professionals.length} pendente(s)</span></div>
      {professionals.length === 0 ? <p className="identity-note">Nenhuma solicitação pendente.</p> : <div className="identity-review-list">{professionals.map(item => <article key={item.id}><div><strong>{item.user.name}</strong><span>{item.user.email}</span><b>CRECI {item.creci}/{item.region}</b><small>E-mail {item.user.emailVerifiedAt ? "confirmado" : "pendente"} · Celular {item.user.phoneVerifiedAt ? "confirmado" : "pendente"}</small></div><div className="identity-review-actions"><button disabled={busy === item.id || !item.user.emailVerifiedAt || !item.user.phoneVerifiedAt} onClick={() => void review("professional", item.id, "VERIFIED")}><BadgeCheck size={15}/> Aprovar</button><button className="reject" disabled={busy === item.id} onClick={() => void review("professional", item.id, "REJECTED")}>Recusar</button></div></article>)}</div>}
    </section>
    <section className="identity-card"><div className="identity-card-title"><div className="identity-icon"><Building2 size={19}/></div><div><h2>Empresas aguardando conferência</h2><p>Valide CNPJ e vínculo do responsável antes de ativar a organização.</p></div><span className="identity-status pending">{organizations.length} pendente(s)</span></div>
      {organizations.length === 0 ? <p className="identity-note">Nenhuma empresa pendente.</p> : <div className="identity-review-list">{organizations.map(item => <article key={item.id}><div><strong>{item.name}</strong><span>{item.legalName} · {item.type}</span><b>CNPJ {item.cnpj}</b>{item.memberships[0]?.user && <small>Responsável: {item.memberships[0].user.name} · {item.memberships[0].user.email}</small>}</div><div className="identity-review-actions"><button disabled={busy === item.id} onClick={() => void review("organization", item.id, "APPROVED")}><BadgeCheck size={15}/> Aprovar</button><button className="reject" disabled={busy === item.id} onClick={() => void review("organization", item.id, "REJECTED")}>Recusar</button></div></article>)}</div>}
    </section>
  </main>;
}
