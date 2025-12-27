import type { ReactNode } from "react";
import styles from "./FormLayout.module.css";

type DetailItemProps = {
  label: ReactNode;
  children: ReactNode;
};

/**
 * Grid 2-column detail row component.
 * This must be used inside `detailWrapper` grid to align properly.
 */
export function DetailItem({ label, children }: DetailItemProps) {
  return (
    <>
      <div className={styles.detailLabel}>{label}</div>
      <div className={styles.detailValue}>{children}</div>
    </>
  );
}