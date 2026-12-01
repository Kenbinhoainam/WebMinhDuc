import type {ReactNode} from 'react';
import type {LucideIcon} from 'lucide-react';

export function WorkspacePanel({title, icon: Icon, children}: {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return <section className="admin-card admin-workspace-panel">
    <h2>{Icon && <Icon size={19} aria-hidden="true"/>}{title}</h2>
    {children}
  </section>;
}
