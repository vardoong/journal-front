import { Card } from "@/ui/components";

type ListErrorProps = {
  error: unknown;
  hint?: string;
};

const DEFAULT_HINT =
  "목록 데이터를 불러오는 중 오류가 발생했습니다.\n잠시 후 다시 시도하거나 관리자에게 문의해주세요.";

type ApiErrorData = { code?: string; message?: string };
type ApiError = {
  response?: {
    data?: ApiErrorData;
  };
};

function extractErrorMessage(error: unknown): { code?: string; message: string } {
  const apiErr = error as ApiError;
  const data = apiErr?.response?.data;

  if (data?.code || data?.message) {
    return {
      code: data.code,
      message: data.message ?? "",
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: String(error) };
}

export function ListError({ error, hint }: ListErrorProps) {
  const { code, message } = extractErrorMessage(error);

  return (
    <Card>
      <div style={{ whiteSpace: "pre-wrap" }}>
        {code ? `Error ${code}: ${message}` : `Error: ${message}`}
        {"\n\n"}
        {hint ?? DEFAULT_HINT}
      </div>
    </Card>
  );
}