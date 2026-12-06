"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Mail, Phone, RefreshCw } from "lucide-react";
import AuthShell from "@/components/AuthShell";

function VerifyIdentityContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [emailCode, setEmailCode] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const verify = async (channel: "EMAIL" | "PHONE", event: FormEvent) => {
    event.preventDefault();
    setBusy(channel);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/verify-identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), channel, code: channel === "EMAIL" ? emailCode : phoneCode }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Código inválido ou expirado.");
      setEmailVerified(result.emailVerified);
      setPhoneVerified(result.phoneVerified);
      if (result.accessReady) router.push("/login?verified=true");
      else setMessage(channel === "EMAIL" ? "E-mail confirmado. Agora confirme seu celular." : "Celular confirmado. Agora confirme seu e-mail.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível confirmar o código.");
    } finally {
      setBusy("");
    }
  };

  const resend = async (channel: "EMAIL" | "PHONE") => {
    setBusy(`resend-${channel}`);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/resend-identity-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), channel }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível reenviar o código.");
      setMessage(result.message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível reenviar o código.");
    } finally {
      setBusy("");
    }
  };

  return (
    <AuthShell eyebrow="CONFIRMAÇÃO DE IDENTIDADE" title="Confirme seus contatos" description="Os códigos expiram em 10 minutos. Você precisa confirmar os dois para liberar sua conta." footer={<>Já concluiu? <Link href="/login">Entrar <ArrowRight size={14}/></Link></>}>
      {error && <div className="auth-error" role="alert">{error}</div>}
      {message && <div className="auth-success" role="status">{message}</div>}
      <label className="auth-field"><span>E-mail do cadastro</span><div><Mail size={17}/><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required/></div></label>
      <form className="auth-form identity-code-form" onSubmit={event => verify("EMAIL", event)}>
        <label className="auth-field"><span>Código do e-mail {emailVerified && "· confirmado"}</span><div><Mail size={17}/><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={emailCode} onChange={event => setEmailCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" required disabled={emailVerified}/></div></label>
        <div className="identity-actions"><button className="auth-submit" type="submit" disabled={busy !== "" || emailVerified}>{busy === "EMAIL" ? "Validando…" : "Confirmar e-mail"}</button><button type="button" className="identity-resend" onClick={() => resend("EMAIL")} disabled={busy !== "" || emailVerified}><RefreshCw size={14}/> Reenviar</button></div>
      </form>
      <form className="auth-form identity-code-form" onSubmit={event => verify("PHONE", event)}>
        <label className="auth-field"><span>Código do celular {phoneVerified && "· confirmado"}</span><div><Phone size={17}/><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={phoneCode} onChange={event => setPhoneCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" required disabled={phoneVerified}/></div></label>
        <div className="identity-actions"><button className="auth-submit" type="submit" disabled={busy !== "" || phoneVerified}>{busy === "PHONE" ? "Validando…" : "Confirmar celular"}</button><button type="button" className="identity-resend" onClick={() => resend("PHONE")} disabled={busy !== "" || phoneVerified}><RefreshCw size={14}/> Reenviar</button></div>
      </form>
    </AuthShell>
  );
}

export default function VerifyIdentityPage() {
  return <Suspense fallback={<div className="auth-loading" role="status">Preparando a validação segura dos seus contatos…</div>}>
    <VerifyIdentityContent />
  </Suspense>;
}
