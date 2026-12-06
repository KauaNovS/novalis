import Link from 'next/link';
import AuthShell from '@/components/AuthShell';
import { ArrowRight, UserRound } from 'lucide-react';

export default function PartnerRegisterPage() {
  return <AuthShell eyebrow="CONTA ÚNICA" title="Cadastre a empresa pelo seu perfil" description="No NOVALIS, a empresa fica vinculada à conta pessoal do responsável. Você poderá incluir imobiliária, incorporadora ou construtora após confirmar seus dados." footer={<>Já tem uma conta? <Link href="/login">Entrar <ArrowRight size={14}/></Link></>}>
    <div className="auth-success"><UserRound size={16}/> Primeiro crie ou acesse sua conta pessoal. Depois, em Identidade e acessos, envie os dados da empresa para validação.</div>
    <Link href="/register" className="auth-submit auth-link-submit">Criar conta pessoal <ArrowRight size={16}/></Link>
    <Link href="/login" className="identity-text-button auth-back-login">Já tenho cadastro</Link>
  </AuthShell>;
}
