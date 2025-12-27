import { Card } from "@/ui/components";

type ListErrorProps = {
  error: unknown;
  hint?: string;
};

const DEFAULT_HINT =
  "목록 데이터를 불러오는 중 오류가 발생했습니다.\n잠시 후 다시 시도하거나 관리자에게 문의해주세요.";

export function ListError({ error, hint }: ListErrorProps) {
  return (
    <Card>
      <div style={{ whiteSpace: "pre-wrap" }}>
        Error: {String((error as Error)?.message ?? error)}
        {"\n\n"}
        {hint ?? DEFAULT_HINT}
      </div>
    </Card>
  );
}