import { type ButtonHTMLAttributes } from "react";
import filterStyles from "@/ui/filter/FilterBox.module.css";

type Props = {
  label?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function FilterResetButton({ label = "Filter Reset", ...rest }: Props) {
  return (
    <button
      type="button"
      className={filterStyles.resetButton}
      {...rest}
    >
      {label}
    </button>
  );
}