import { theme } from "@/ui/theme";

type RichTextViewerProps = {
  value: string;
  className?: string;
};

/**
 * 저장된 HTML 을 그대로 보여주는 읽기 전용 뷰어
 * - 공지 상세, 게시글 상세 등에서 사용
 * - theme 컬러 기준으로 스타일 통일
 */
export function RichTextViewer({ value, className }: RichTextViewerProps) {
  return (
    <div
      className={className}
      style={{
        border: `1px solid ${theme.colors.primary}`,
        borderRadius: 8,
        padding: "10px 12px",
        backgroundColor: theme.colors.bg,
        color: theme.colors.text,
        fontSize: 14,
        lineHeight: 1.6,
      }}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}