import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-header"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{action && <div className="page-header-action">{action}</div>}</div>;
}

export function LoadingState() { return <div className="loading-state"><span className="spinner" />Loading…</div>; }
export function ErrorState({ message = "Something went wrong while loading this page." }: { message?: string }) { return <div className="empty-state error-state"><span className="empty-icon">!</span><strong>{message}</strong><small>Try refreshing or check that the API is running.</small></div>; }
export function EmptyState({ title, description }: { title: string; description: string }) { return <div className="empty-state"><span className="empty-icon">＋</span><strong>{title}</strong><small>{description}</small></div>; }
