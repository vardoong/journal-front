import styles from "@/ui/filter/FilterBox.module.css";

type FilterOption = {
  label: string;
  value: string | boolean;
};

type FilterSelectProps = {
  label: string;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
  options?: FilterOption[];
  withAllOption?: boolean;
};

export function FilterSelect({ label, value, onChange, options, withAllOption }: FilterSelectProps) {
  let finalOptions: FilterOption[];

  if (options) {
    finalOptions = withAllOption
      ? [{ label: "전체", value: "" }, ...options]
      : options;
  } else {
    finalOptions = [
      { label: "전체", value: "" },
      { label: "Y", value: true },
      { label: "N", value: false },
    ];
  }
  
  return (
    <label className={styles.label}>
      {label}
      <select
        className={styles.control}
        value={String(value)}
        onChange={(e) => {
          const raw = e.target.value;

          // convert back to boolean if needed
          if (raw === "true") return onChange(true);
          if (raw === "false") return onChange(false);

          return onChange(raw);
        }}
      >
        {finalOptions.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}