import type { ReactNode } from "react";
import { isPlainClick } from "../../lib/linkNavigation";
import { useLibraryRoutes } from "./LibraryRoutes";
import styles from "../books.module.css";

export function BookLink({ id, label, children, onSelect, className }: { id: string; label: string; children: ReactNode; onSelect: (id: string) => void; className?: string }) {
  const routes = useLibraryRoutes();
  return <a className={className ?? styles.bookTarget} href={routes.paths.get(id)} aria-label={label} onClick={event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    onSelect(id);
  }}>{children}</a>;
}
