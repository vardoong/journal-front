import styles from "@/ui/layout/TablePageLayout.module.css";

type ListSummaryProps = {
  totalCount: number;
  page: number;
  totalPages: number;
}

export function ListSummary({ totalCount, page, totalPages }: ListSummaryProps) {
  return (
        <div className={styles.summaryText}>
      total: {totalCount} / page: {page} of {totalPages}
    </div>
  );
}