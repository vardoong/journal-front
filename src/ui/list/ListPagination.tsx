import { PrimaryButton, SecondaryButton, TextInput } from "@/ui/components";
import styles from "@/ui/layout/TablePageLayout.module.css";

type ListPaginationProps = {
  page: number;
  totalPages: number;
  hasNext: boolean;
  onChangePage: (page: number) => void;
  showGoInput?: boolean;
};

export function ListPagination({
  page,
  totalPages,
  hasNext,
  onChangePage,
  showGoInput,
}: ListPaginationProps) {
  return (
    <div className={styles.pagination}>
      <SecondaryButton
        type="button"
        disabled={page <= 1}
        onClick={() => onChangePage(page - 1)}
      >
        Prev
      </SecondaryButton>
      <PrimaryButton
        type="button"
        disabled={!hasNext}
        onClick={() => onChangePage(page + 1)}
      >
        Next
      </PrimaryButton>

      {showGoInput && (
        <div className={styles.goInputWrapper}>
          <span className={styles.goLabel}>Go</span>
          <TextInput
            type="number"
            min={1}
            max={totalPages}
            defaultValue={page}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              const v = Number((e.target as HTMLInputElement).value);
              if (!Number.isFinite(v)) return;
              const safe = Math.min(Math.max(v, 1), totalPages || 1);
              onChangePage(safe);
            }}
            className={styles.goInput}
          />
          <span className={styles.enterHint}>(enter)</span>
        </div>
      )}
    </div>
  );
}