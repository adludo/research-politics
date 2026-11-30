import type { ReactNode, Ref } from 'react';
import styles from './AnchoredDetailPanel.module.css';

export default function AnchoredDetailPanel({ id, title, onClose, panelRef, headingRef, children }: {
  id: string;
  title: string;
  onClose: () => void;
  panelRef: Ref<HTMLElement>;
  headingRef: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  const headingId = `${id}-title`;

  return (
    <section ref={panelRef} id={id} className={styles.panel} aria-labelledby={headingId}>
      <header className={styles.header}>
        <h3 ref={headingRef} id={headingId} tabIndex={-1}>{title}</h3>
        <button type="button" className={styles.close} onClick={onClose}>Close</button>
      </header>
      {children}
    </section>
  );
}
