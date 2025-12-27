import type { ReactNode } from "react";
import styles from "@/ui/layout/TablePageLayout.module.css";

type ListHeaderProps = {
  /** 메인 타이틀 (string 또는 커스텀 노드) */
  title: ReactNode;
  /** 타이틀 하단에 표시할 보조 설명 */
  subtitle?: ReactNode;
  /** 로딩 중 표시 여부 (기본 refreshing 텍스트) */
  isFetching?: boolean;
  /** 우측 영역 커스텀 (버튼, 필터, 카운트 등) */
  rightSlot?: ReactNode;
};

export function ListHeader({ title, subtitle, isFetching, rightSlot }: ListHeaderProps) {
  return (
    <div className={styles.headerRow}>
      <div className={styles.headerMain}>
        <h1 className={styles.headerTitle}>{title}</h1>
        {subtitle && <p className={styles.headerSubtitle}>{subtitle}</p>}
      </div>
      <div className={styles.headerRight}>
        {isFetching && <span className={styles.refreshing}>(refreshing...)</span>}
        {rightSlot}
      </div>
    </div>
  );
}