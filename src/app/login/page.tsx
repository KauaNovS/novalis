"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import AuthShell from "@/components/AuthShell";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    setRegistered(new URLSearchParams(window.location.search).get("registered") === "true");
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível entrar. Confira seus dados e tente novamente.");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível entrar agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="BEM-VINDO DE VOLTA"
      title="Acesse sua conta"
      description="Entre para consultar empreendimentos, unidades e materiais."
      footer={<>Ainda não tem acesso? <Link href="/register">Criar cadastro <ArrowRight size={14}/></Link></>}
    >
      {registered && <div className="auth-success" role="status"><ShieldCheck size={17}/> Cadastro concluído. Entre com seu e-mail e senha.</div>}
      {error && <div className="auth-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit} className="auth-form">
        <label className="auth-field"><span>E-mail</span><div><Mail size={17}/><input type="email" name="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@exemplo.com" required/></div></label>
        <label className="auth-field"><span>Senha</span><div className="auth-password"><LockKeyhole size={17}/><input type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Digite sua senha" required/><button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        <div className="auth-form-options"><span><ShieldCheck size={14}/> Acesso seguro</span><Link href="/forgot-password">Esqueceu a senha?</Link></div>
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Entrando…" : <>Entrar na plataforma <ArrowRight size={17}/></>}</button>
      </form>
    </AuthShell>
  );
}
