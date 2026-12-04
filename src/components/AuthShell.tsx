import type { ReactNode } from "react";
import Link from "next/link";

type AuthShellProps = {
  children: ReactNode;
  title: string;
  description: string;
  eyebrow: string;
  footer: ReactNode;
};

export default function AuthShell({ children, title, description, eyebrow, footer }: AuthShellProps) {
  return (
    <main className="auth-screen">
      <aside className="auth-story">
        <div className="auth-story-photo" />
        <div className="auth-story-shade" />
        <Link href="/" className="auth-brand"><span className="auth-brand-mark">N</span><span>NOVALIS</span></Link>
        <div className="auth-story-content">
          <span>PLATAFORMA PARA CORRETORES</span>
          <h1>Seu próximo imóvel começa com uma boa busca.</h1>
          <p>Empreendimentos, plantas e disponibilidade reunidos em um só lugar para apoiar sua rotina comercial.</p>
          <div className="auth-story-points"><span>01 <b>Catálogo de empreendimentos</b></span><span>02 <b>Unidades e plantas</b></span><span>03 <b>Materiais organizados</b></span></div>
        </div>
        <small className="auth-story-credit">NOVALIS · INTELIGÊNCIA IMOBILIÁRIA</small>
      </aside>
      <section className="auth-form-panel">
        <div className="auth-form-shell">
          <Link href="/" className="auth-mobile-brand"><span className="auth-brand-mark">N</span><span>NOVALIS</span></Link>
          <div className="auth-form-heading"><span>{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>
          {children}
          <div className="auth-form-footer">{footer}</div>
          <p className="auth-privacy">Acesso destinado à equipe imobiliária Novalis.</p>
        </div>
      </section>
    </main>
  );
}
