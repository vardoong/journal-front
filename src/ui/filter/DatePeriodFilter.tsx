import filterStyles from "@/ui/filter/FilterBox.module.css";

export type DatePeriodChange = {
  from?: string;
  to?: string;
};

type DatePeriodFilterProps = {
  fromLabel: string;
  toLabel?: string;
  from?: string;
  to?: string;
  onChange: (next: DatePeriodChange) => void;
};

export function DatePeriodFilter({
  fromLabel,
  toLabel,
  from,
  to,
  onChange,
}: DatePeriodFilterProps) {
  return (
    <>
      <label className={filterStyles.label}>
        {fromLabel}
        <input
          className={filterStyles.control}
          type="date"
          value={from ?? ""}
          onChange={(e) =>
            onChange({
              from: e.target.value || undefined,
              to,
            })
          }
        />
      </label>

      {toLabel && (
        <label className={filterStyles.label}>
          {toLabel}
          <input
            className={filterStyles.control}
            type="date"
            value={to ?? ""}
            onChange={(e) =>
              onChange({
                from,
                to: e.target.value || undefined,
              })
            }
          />
        </label>
      )}
    </>
  );
}