import type { ReactNode } from "react";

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
      <section className="auth-showcase" aria-hidden="true">
        <img src="/tag-aclimacao/facade.jpg" alt="" />
        <div className="auth-showcase-copy">
          <span>CATÁLOGO IMOBILIÁRIO</span>
          <h2>Encontre o projeto certo para cada busca.</h2>
          <p>Empreendimentos, unidades e materiais organizados em uma experiência só.</p>
          <div className="auth-showcase-facts"><span>TAG Aclimação</span><span>Five Engenharia · Migras</span></div>
        </div>
      </section>
      <section className="auth-form-panel">
        <div className="auth-form-shell">
          <div className="auth-form-heading"><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
          {children}
          <div className="auth-form-footer">{footer}</div>
          <p className="auth-privacy">Acesso destinado à equipe imobiliária Novalis.</p>
        </div>
      </section>
    </main>
  );
}
