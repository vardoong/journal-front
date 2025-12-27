import formStyles from "@/ui/layout/FormLayout.module.css";

export function FormTextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  return <textarea {...props} className={formStyles.textArea} />;
}