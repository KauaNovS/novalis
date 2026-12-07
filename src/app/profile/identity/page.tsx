"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, Check, Clock3, ShieldCheck, UserRoundCheck } from "lucide-react";

type Membership = { id: string; role: string; status: string; organization: { id: string; name: string; type: string | null; verificationStatus: string } };
type Profile = {
  id: string; name: string; email: string; phone: string | null; role: string; identityStatus: string;
  emailVerified: boolean; phoneVerified: boolean; cpfRegistered: boolean;
  professionalProfile: { region: string; status: string; creciMasked: string | null; submittedAt: string; verifiedAt: string | null; reviewNote: string | null } | null;
  memberships: Membership[];
};

const statusText: Record<string, string> = { PENDING: "Em análise", VERIFIED: "Verificado", APPROVED: "Aprovado", REJECTED: "Precisa de ajuste", SUSPENDED: "Suspenso", LEGACY: "Cadastro anterior" };
const organizationTypes = [{ value: "AGENCY", label: "Imobiliária" }, { value: "DEVELOPER", label: "Incorporadora" }, { value: "BUILDER", label: "Construtora" }];

export default function IdentityProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [creci, setCreci] = useState("");
  const [region, setRegion] = useState("SP");
  const [cpf, setCpf] = useState("");
  const [cpfPassword, setCpfPassword] = useState("");
  const [companyType, setCompanyType] = useState("AGENCY");
  const [companyName, setCompanyName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("BDR");
  const [inviteOrganizationId, setInviteOrganizationId] = useState("");
  const [contactChannel, setContactChannel] = useState<"EMAIL" | "PHONE">("EMAIL");
  const [contactValue, setContactValue] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [contactCode, setContactCode] = useState("");
  const [contactPending, setContactPending] = useState(false);
  const [existingEmailCode, setExistingEmailCode] = useState("");
  const [existingPhoneCode, setExistingPhoneCode] = useState("");

  const token = () => typeof window === "undefined" ? "" : localStorage.getItem("token") || "";
  const load = async () => {
    const response = await fetch("/api/users/me", { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Não foi possível carregar sua conta.");
    setProfile(data);
  };

  useEffect(() => { load().catch(() => router.replace("/login")); }, []);

  const submit = async (path: string, body: unknown, successText: string) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível concluir a solicitação.");
      setMessage(data.message || successText);
      await load();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível concluir a solicitação.");
      return false;
    } finally { setBusy(false); }
  };

  const acceptMembership = async (id: string) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/organizations/memberships/${id}/accept`, { method: "POST", headers: { Authorization: `Bearer ${token()}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível aceitar o convite.");
      setMessage(data.message); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Falha ao aceitar convite."); }
    finally { setBusy(false); }
  };

  const inviteMember = async (organizationId: string) => {
    const ok = await submit(`/api/organizations/${organizationId}/members`, { email: inviteEmail, role: inviteRole }, "Convite criado; o membro precisa aceitá-lo no próprio perfil.");
    if (ok) setInviteEmail("");
  };

  if (!profile) return <main className="identity-page"><div className="identity-loading">Carregando sua conta…</div></main>;
  const profileReady = profile.cpfRegistered && profile.emailVerified && profile.phoneVerified;
  const canRegisterOrganization = profile.role === "MASTER" || profileReady;
  const manageableOrganizations = profile.memberships.filter(item => item.status === "APPROVED" && item.organization.verificationStatus === "APPROVED" && ["OWNER", "ADMIN"].includes(item.role));

  return <main className="identity-page">
    <header className="identity-header"><Link href="/profile"><ArrowLeft size={16}/> Meu perfil</Link><div><span>CONTA NOVALIS</span><h1>Identidade e acessos</h1><p>Uma conta pessoal para seus diferentes vínculos profissionais e empresariais.</p></div></header>
    {(error || message) && <div className={error ? "identity-alert error" : "identity-alert success"} role={error ? "alert" : "status"}>{error || message}</div>}

    <section className="identity-card">
      <div className="identity-card-title"><div className="identity-icon"><UserRoundCheck size={19}/></div><div><h2>Conta pessoal</h2><p>{profile.name} · {profile.email}</p></div><span className={`identity-status ${profileReady ? "good" : "pending"}`}>{statusText[profile.identityStatus] || profile.identityStatus}</span></div>
      <div className="identity-verification-grid">
        <div><span>E-mail</span><b>{profile.emailVerified ? "Confirmado" : "Pendente"}</b></div><div><span>Celular</span><b>{profile.phoneVerified ? "Confirmado" : "Pendente"}</b></div><div><span>CPF</span><b>{profile.cpfRegistered ? "Protegido e cadastrado" : "Não informado"}</b></div>
      </div>
      {profile.identityStatus === "PENDING" && <p className="identity-note">Confirme e-mail e celular para solicitar perfis profissionais ou cadastrar uma empresa.</p>}
      {!profile.cpfRegistered && <form className="identity-form identity-cpf-form" onSubmit={event => { event.preventDefault(); void submit("/api/users/me/identity", { cpf, currentPassword: cpfPassword }, "CPF protegido e vinculado à conta.").then(ok => { if (ok) { setCpf(""); setCpfPassword(""); } }); }}>
        <label>Adicionar CPF<input value={cpf} onChange={event => setCpf(event.target.value)} inputMode="numeric" placeholder="000.000.000-00" required/></label><label>Senha atual<input value={cpfPassword} onChange={event => setCpfPassword(event.target.value)} type="password" autoComplete="current-password" required/></label><button disabled={busy}>{busy ? "Salvando…" : "Vincular CPF à conta"}</button>
      </form>}
      {(!profile.emailVerified || !profile.phoneVerified) && <div className="identity-contact-verify">
        {!profile.emailVerified && <form onSubmit={event => { event.preventDefault(); void submit("/api/auth/verify-identity", { email: profile.email, channel: "EMAIL", code: existingEmailCode }, "E-mail confirmado."); }}><label>Código enviado ao e-mail<input value={existingEmailCode} onChange={event => setExistingEmailCode(event.target.value.replace(/\D/g, ""))} inputMode="numeric" maxLength={6} required/></label><button disabled={busy}>Confirmar e-mail</button><button type="button" className="identity-text-button" onClick={() => void fetch("/api/auth/resend-identity-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: profile.email, channel: "EMAIL" }) }).then(async response => { const data = await response.json(); setMessage(data.message || data.error || "Solicitação enviada."); })}>Reenviar código</button></form>}
        {!profile.phoneVerified && <form onSubmit={event => { event.preventDefault(); void submit("/api/auth/verify-identity", { email: profile.email, channel: "PHONE", code: existingPhoneCode }, "Celular confirmado."); }}><label>Código enviado ao celular<input value={existingPhoneCode} onChange={event => setExistingPhoneCode(event.target.value.replace(/\D/g, ""))} inputMode="numeric" maxLength={6} required/></label><button disabled={busy}>Confirmar celular</button><button type="button" className="identity-text-button" onClick={() => void fetch("/api/auth/resend-identity-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: profile.email, channel: "PHONE" }) }).then(async response => { const data = await response.json(); setMessage(data.message || data.error || "Solicitação enviada."); })}>Reenviar código</button></form>}
      </div>}
    </section>

    <section className="identity-card">
      <div className="identity-card-title"><div className="identity-icon"><ShieldCheck size={19}/></div><div><h2>Perfil de corretor</h2><p>O CRECI é conferido antes da liberação das ferramentas profissionais.</p></div>{profile.professionalProfile && <span className={`identity-status ${profile.professionalProfile.status === "VERIFIED" ? "good" : "pending"}`}>{statusText[profile.professionalProfile.status] || profile.professionalProfile.status}</span>}</div>
      {profile.professionalProfile ? <div className="identity-existing"><span>CRECI {profile.professionalProfile.creciMasked} · {profile.professionalProfile.region}</span>{profile.professionalProfile.reviewNote && <p>{profile.professionalProfile.reviewNote}</p>}{profile.professionalProfile.status === "VERIFIED" && <strong><BadgeCheck size={16}/> Perfil de corretor ativo</strong>}</div> : null}
      {profile.professionalProfile?.status !== "VERIFIED" && <form className="identity-form" onSubmit={event => { event.preventDefault(); void submit("/api/users/me/professional-profile", { creci, region }, "Solicitação enviada para validação."); }}>
        <label>Número do CRECI<input value={creci} onChange={event => setCreci(event.target.value)} placeholder="Ex.: 123456" inputMode="numeric" required/></label>
        <label>UF<select value={region} onChange={event => setRegion(event.target.value)}>{"AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ").map(uf => <option key={uf}>{uf}</option>)}</select></label>
        <button disabled={busy || !profileReady}>{busy ? "Enviando…" : profile.professionalProfile?.status === "REJECTED" ? "Corrigir e reenviar" : "Solicitar acesso de corretor"}</button>
      </form>}
      <p className="identity-note">O formato e os dígitos do CPF/CNPJ são validados automaticamente. A situação profissional exige conferência do registro no CRECI.</p>
    </section>

    <section className="identity-card">
      <div className="identity-card-title"><div className="identity-icon"><Building2 size={19}/></div><div><h2>Empresas vinculadas</h2><p>Imobiliárias, incorporadoras e construtoras são vinculadas à sua conta, sem criar outro login.</p></div></div>
      {profile.memberships.length > 0 && <div className="identity-org-list">{profile.memberships.map(item => <div key={item.id}><div><strong>{item.organization.name}</strong><span>{organizationTypes.find(type => type.value === item.organization.type)?.label || item.organization.type} · {item.role === "OWNER" ? "Responsável" : item.role}</span></div><div className="identity-membership-actions"><span className={`identity-status ${item.status === "APPROVED" ? "good" : "pending"}`}>{statusText[item.status] || item.status}</span>{item.status === "PENDING" && item.organization.verificationStatus === "APPROVED" && <button onClick={() => void acceptMembership(item.id)} disabled={busy}>Aceitar</button>}</div></div>)}</div>}
      {manageableOrganizations.length > 0 && <form className="identity-form identity-invite-form" onSubmit={event => { event.preventDefault(); void inviteMember(inviteOrganizationId || manageableOrganizations[0].organization.id); }}>
        {manageableOrganizations.length > 1 && <label>Empresa<select value={inviteOrganizationId || manageableOrganizations[0].organization.id} onChange={event => setInviteOrganizationId(event.target.value)}>{manageableOrganizations.map(item => <option key={item.id} value={item.organization.id}>{item.organization.name}</option>)}</select></label>}<label>Convidar membro por e-mail<input value={inviteEmail} onChange={event => setInviteEmail(event.target.value)} type="email" placeholder="corretor@imobiliaria.com.br" required/></label><label>Função<select value={inviteRole} onChange={event => setInviteRole(event.target.value)}><option value="BDR">BDR</option><option value="BROKER">Corretor (CRECI verificado)</option></select></label><button disabled={busy}>{busy ? "Enviando…" : "Criar convite"}</button>
      </form>}
      <form className="identity-form identity-company-form" onSubmit={event => { event.preventDefault(); void submit("/api/organizations", { type: companyType, name: companyName, legalName, cnpj }, "Empresa enviada para validação cadastral."); }}>
        <label>Tipo de empresa<select value={companyType} onChange={event => setCompanyType(event.target.value)}>{organizationTypes.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}</select></label>
        <label>Nome fantasia<input value={companyName} onChange={event => setCompanyName(event.target.value)} required placeholder="Nome usado no mercado"/></label>
        <label>Razão social<input value={legalName} onChange={event => setLegalName(event.target.value)} required placeholder="Como consta no CNPJ"/></label>
        <label>CNPJ<input value={cnpj} onChange={event => setCnpj(event.target.value)} required inputMode="numeric" placeholder="00.000.000/0000-00"/></label>
        <button disabled={busy || !canRegisterOrganization}>{busy ? "Enviando…" : "Cadastrar empresa"}</button>
      </form>
      <p className="identity-note">A empresa fica em análise até conferirmos o CNPJ e o vínculo do responsável. Após aprovada, cada membro recebe acesso conforme sua função. Cadastros administrativos também passam por essa análise.</p>
    </section>

    <section className="identity-card">
      <div className="identity-card-title"><div className="identity-icon"><Check size={19}/></div><div><h2>Alterar e-mail ou celular</h2><p>O contato atual só muda depois da confirmação do novo endereço ou número.</p></div></div>
      <form className="identity-form" onSubmit={async event => { event.preventDefault(); if (contactPending) { const ok = await submit("/api/users/me/verify-contact", { channel: contactChannel, code: contactCode }, "Contato confirmado e atualizado."); if (ok) { setContactPending(false); setContactValue(""); setContactCode(""); setCurrentPassword(""); } return; } const started = await submit("/api/users/me/change-contact", { channel: contactChannel, currentPassword, ...(contactChannel === "EMAIL" ? { email: contactValue } : { phone: contactValue }) }, "Código enviado."); if (started) setContactPending(true); }}>
        <label>Contato a alterar<select value={contactChannel} onChange={event => { setContactChannel(event.target.value as "EMAIL" | "PHONE"); setContactPending(false); }}><option value="EMAIL">E-mail</option><option value="PHONE">Celular</option></select></label>
        <label>{contactChannel === "EMAIL" ? "Novo e-mail" : "Novo celular com DDD"}<input value={contactValue} onChange={event => setContactValue(event.target.value)} type={contactChannel === "EMAIL" ? "email" : "tel"} required/></label>
        <label>Senha atual<input value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} type="password" autoComplete="current-password" required/></label>
        {contactPending && <label>Código recebido<input value={contactCode} onChange={event => setContactCode(event.target.value.replace(/\D/g, ""))} inputMode="numeric" maxLength={6} required/></label>}
        <button disabled={busy}>{busy ? "Aguarde…" : contactPending ? "Validar código" : "Enviar código de confirmação"}</button>
      </form>
    </section>

    <section className="identity-help"><Clock3 size={17}/> BDRs e corretores de imobiliária entram como membros de uma empresa, com convite e aprovação do responsável. <span> </span><Link href="/partners/register">Ver acesso de parceiro</Link></section>
  </main>;
}
