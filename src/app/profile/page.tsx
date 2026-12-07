"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, Check, CheckCircle2, LockKeyhole, LogOut, Mail, Pencil, Phone, ShieldCheck, Star, Trophy, UserRound, X } from "lucide-react";

type ProfileData = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  avatar?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  gamification?: { xp: number; level: number; rank: string; streak: number; badges: { id: string; name: string }[] };
};

function roleLabel(role: string) {
  const labels: Record<string, string> = { MASTER: "Administrador", BROKER: "Corretor", CLIENT: "Cliente", PARTNER_MANAGER: "Gerente de parceria", SDR: "SDR" };
  return labels[role] || "Conta Novalis";
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const token = () => typeof window === "undefined" ? "" : localStorage.getItem("token") || "";

  useEffect(() => {
    let active = true;
    fetch("/api/users/me", { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível carregar sua conta.");
        if (active) { setProfile(data); setName(data.name || ""); }
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Não foi possível carregar sua conta."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function saveName() {
    if (!profile || !name.trim()) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar seu nome.");
      setProfile({ ...profile, name: data.name || name.trim() });
      setEditing(false);
      window.dispatchEvent(new Event("novalis-profile-updated"));
      setMessage("Nome atualizado.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível salvar seu nome.");
    } finally { setBusy(false); }
  }

  async function saveAvatar(avatar: string | null) {
    if (!profile) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ avatar }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível atualizar sua foto.");
      setProfile({ ...profile, avatar });
      window.dispatchEvent(new Event("novalis-profile-updated"));
      setMessage(avatar ? "Foto de perfil atualizada." : "Foto de perfil removida.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível atualizar sua foto.");
    } finally { setBusy(false); }
  }

  async function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setError("Escolha uma imagem JPG, PNG ou WebP."); return; }
    if (file.size > 1024 * 1024) { setError("A imagem precisa ter até 1 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") void saveAvatar(reader.result);
      else setError("Não foi possível ler a imagem selecionada.");
    };
    reader.onerror = () => setError("Não foi possível ler a imagem selecionada.");
    reader.readAsDataURL(file);
  }

  async function changePassword() {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível alterar a senha.");
      setCurrentPassword(""); setNewPassword(""); setMessage("Senha alterada com sucesso.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível alterar a senha.");
    } finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    localStorage.removeItem("token"); localStorage.removeItem("user"); localStorage.removeItem("partnerToken"); localStorage.removeItem("partnerCompany");
    router.push("/login");
  }

  if (loading) return <main className="profile-page"><div className="profile-skeleton" aria-label="Carregando perfil" /></main>;
  if (!profile) return <main className="profile-page"><div className="profile-layout"><div className="profile-card"><h1>Não foi possível abrir sua conta</h1><p>{error || "Entre novamente para continuar."}</p><Link className="profile-button primary" href="/login">Ir para o login</Link></div></div></main>;

  const initials = profile.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return <main className="profile-page">
    <div className="profile-layout">
      <header className="profile-heading">
        <div><span className="page-kicker">CONTA NOVALIS</span><h1>Meu perfil</h1><p>Seus dados pessoais, segurança e acessos em um só lugar.</p></div>
        <div className="profile-actions"><Link href="/profile/identity" className="profile-button"><ShieldCheck size={16}/> Identidade e vínculos</Link><button type="button" onClick={logout} className="profile-button"><LogOut size={16}/> Sair</button></div>
      </header>

      {(error || message) && <p className={`profile-message ${error ? "error" : "success"}`} role={error ? "alert" : "status"}>{error || message}</p>}

      <div className="profile-grid">
        <section className="profile-card" aria-labelledby="profile-personal-title">
          <div className="profile-person">
            <div className="profile-avatar-wrap">
              {profile.avatar ? <img className="profile-avatar" src={profile.avatar} alt={`Foto de ${profile.name}`} /> : <span className="profile-avatar" aria-label={`Iniciais de ${profile.name}`}>{initials || <UserRound size={25}/>}</span>}
              <button type="button" className="profile-photo-button" onClick={() => fileInput.current?.click()} disabled={busy} aria-label="Trocar foto de perfil"><Camera size={14}/></button>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onAvatarChange} hidden />
            </div>
            <div><h2>{profile.name}</h2><p>{roleLabel(profile.role)}</p></div>
            {profile.avatar && <button type="button" className="profile-button" onClick={() => void saveAvatar(null)} disabled={busy}>Remover foto</button>}
          </div>

          <h2 id="profile-personal-title"><UserRound size={18}/> Dados pessoais</h2>
          <div className="profile-fields">
            <div className="profile-field"><label htmlFor="profile-name">Nome completo</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} disabled={!editing} autoComplete="name" /></div>
            <div className="profile-field"><label>E-mail</label><div className="profile-contact-row"><span>{profile.email}</span><Link href="/profile/identity">Alterar</Link></div><small className="profile-contact-status">{profile.emailVerified ? <><CheckCircle2 size={13}/> Confirmado</> : "Confirmação pendente"}</small></div>
            <div className="profile-field"><label>Celular</label><div className="profile-contact-row"><span>{profile.phone || "Não informado"}</span><Link href="/profile/identity">Alterar</Link></div><small className="profile-contact-status">{profile.phoneVerified ? <><CheckCircle2 size={13}/> Confirmado</> : "Confirmação pendente"}</small></div>
            <div className="profile-field"><label>Tipo de acesso</label><input value={roleLabel(profile.role)} disabled readOnly /></div>
          </div>
          <div className="profile-actions" style={{ marginTop: 18 }}>
            {editing ? <><button type="button" className="profile-button primary" onClick={() => void saveName()} disabled={busy || !name.trim()}><Check size={15}/> Salvar nome</button><button type="button" className="profile-button" onClick={() => { setName(profile.name); setEditing(false); }}><X size={15}/> Cancelar</button></> : <button type="button" className="profile-button" onClick={() => setEditing(true)}><Pencil size={15}/> Editar nome</button>}
          </div>
        </section>

        <section className="profile-card" aria-labelledby="profile-security-title">
          <h2 id="profile-security-title"><LockKeyhole size={18}/> Segurança da conta</h2>
          <p style={{ margin: "-7px 0 17px", color: "var(--muted)", fontSize: 12, lineHeight: 1.55 }}>Use uma senha forte com pelo menos 12 caracteres.</p>
          <div className="profile-security-form">
            <div className="profile-field"><label htmlFor="current-password">Senha atual</label><input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></div>
            <div className="profile-field"><label htmlFor="new-password">Nova senha</label><input id="new-password" type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></div>
            <button type="button" className="profile-button primary" onClick={() => void changePassword()} disabled={busy || !currentPassword || newPassword.length < 12}>Atualizar senha</button>
          </div>
        </section>

        {profile.gamification && <section className="profile-card profile-gamification" aria-labelledby="profile-progress-title">
          <h2 id="profile-progress-title"><Trophy size={18}/> Sua atividade</h2>
          <div className="profile-gamification-grid"><div><span>Experiência</span><strong>{profile.gamification.xp} XP</strong></div><div><span>Nível</span><strong>{profile.gamification.level}</strong></div><div><span>Sequência</span><strong>{profile.gamification.streak} dias</strong></div><div><span>Categoria</span><strong>{profile.gamification.rank}</strong></div></div>
          {profile.gamification.badges.length > 0 && <p style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "14px 0 0" }}>{profile.gamification.badges.map((badge) => <span key={badge.id} className="profile-button"><Star size={13}/>{badge.name}</span>)}</p>}
        </section>}
      </div>
    </div>
  </main>;
}
