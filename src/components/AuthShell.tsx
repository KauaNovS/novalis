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
