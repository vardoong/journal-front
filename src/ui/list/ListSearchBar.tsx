import type { FormEvent } from "react";
import { PrimaryButton, SecondaryButton, TextInput } from "@/ui/components";
import { PAGE_SIZE_OPTIONS } from "@/utils/pagination";
import styles from "@/ui/layout/TablePageLayout.module.css";

type ListSearchBarProps = {
  keyword: string;
  onKeywordChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  size: number;
  onSizeChange: (size: number) => void;
  placeholder?: string;
};

export function ListSearchBar({
  keyword,
  onKeywordChange,
  onSubmit,
  onClear,
  size,
  onSizeChange,
  placeholder = "검색...",
}: ListSearchBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.searchForm}>
      <TextInput
        placeholder={placeholder}
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        className={styles.searchInput}
      />
      <PrimaryButton type="submit">Search</PrimaryButton>
      <SecondaryButton type="button" onClick={onClear}>
        Clear
      </SecondaryButton>

      <div className={styles.sizeSelector}>
        <span className={styles.sizeLabel}>Size</span>
        <select
          className={styles.sizeSelect}
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
        >
          {PAGE_SIZE_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}