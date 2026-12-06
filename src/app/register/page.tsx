"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound, Phone, CreditCard } from "lucide-react";
import AuthShell from "@/components/AuthShell";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [consent, setConsent] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("As senhas não coincidem. Confira os dois campos.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), phone, cpf, password, termsAccepted: consent }),
      });
      const data = await response.json().catch(() => ({}));
      if (data.verificationRequired) {
        router.push(`/verify-identity?email=${encodeURIComponent(email.trim().toLowerCase())}`);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Não foi possível concluir o cadastro. Tente novamente.");
      router.push(`/verify-identity?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível concluir o cadastro agora.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="NOVO ACESSO"
      title="Crie seu cadastro"
      description="Uma conta pessoal. Depois você pode ativar o perfil profissional ou vincular sua empresa."
      footer={<>Já tem uma conta? <Link href="/login">Entrar <ArrowRight size={14}/></Link></>}
    >
      {error && <div className="auth-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit} className="auth-form auth-register-form">
        <label className="auth-field"><span>Nome completo</span><div><UserRound size={17}/><input type="text" name="name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Como podemos chamar você?" required/></div></label>
        <label className="auth-field"><span>E-mail</span><div><Mail size={17}/><input type="email" name="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@exemplo.com" required/></div></label>
        <label className="auth-field"><span>Celular com DDD</span><div><Phone size={17}/><input type="tel" name="phone" autoComplete="tel" inputMode="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="(11) 99999-9999" required/></div></label>
        <label className="auth-field"><span>CPF</span><div><CreditCard size={17}/><input type="text" name="cpf" autoComplete="off" inputMode="numeric" value={cpf} onChange={event => setCpf(event.target.value)} placeholder="000.000.000-00" required/></div></label>
        <label className="auth-field"><span>Senha</span><div className="auth-password"><LockKeyhole size={17}/><input type={showPassword ? "text" : "password"} name="new-password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Crie uma senha" required/><button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        <label className="auth-field"><span>Confirmar senha</span><div className="auth-password"><LockKeyhole size={17}/><input type={showConfirmation ? "text" : "password"} name="confirm-password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Digite a senha novamente" required/><button type="button" aria-label={showConfirmation ? "Ocultar confirmação" : "Mostrar confirmação"} aria-pressed={showConfirmation} onClick={() => setShowConfirmation(value => !value)}>{showConfirmation ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        <label className="auth-consent"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} required/><span>Confirmo que os dados são meus e autorizo sua validação para proteger a conta e liberar os perfis profissionais solicitados.</span></label>
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Criando cadastro…" : <>Criar cadastro <ArrowRight size={17}/></>}</button>
      </form>
    </AuthShell>
  );
}
