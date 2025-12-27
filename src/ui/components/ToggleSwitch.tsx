import formStyles from "@/ui/layout/FormLayout.module.css";

type ToggleSwitchProps = {
  checked: boolean;
  onChange: (value: boolean) => void;
};

export function ToggleSwitch({ checked, onChange }: ToggleSwitchProps) {
  return (
    <label className={formStyles.toggle}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={formStyles.toggleSlider}></span>
    </label>
  );
}