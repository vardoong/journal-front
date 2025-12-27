import { useEffect } from "react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";

import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import Code from "@tiptap/extension-code";
import Highlight from "@tiptap/extension-highlight";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";

import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";

import Heading from "@tiptap/extension-heading";
import Blockquote from "@tiptap/extension-blockquote";
import CodeBlock from "@tiptap/extension-code-block";
import HorizontalRule from "@tiptap/extension-horizontal-rule";

import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Document from "@tiptap/extension-document";

import History from "@tiptap/extension-history";
import Placeholder from "@tiptap/extension-placeholder";
import HardBreak from "@tiptap/extension-hard-break";

import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

import TextAlign from "@tiptap/extension-text-align";

import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";

import Color from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";

import { theme } from "@/ui/theme";
import "./RichTextEditor.css";

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  className?: string;
  withToolbar?: boolean;
  placeholder?: string;
};

type ToolbarButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
  title?: string;
};

function ToolbarButton({
  onClick,
  disabled,
  active,
  children,
  title,
}: ToolbarButtonProps) {
  const baseStyle: React.CSSProperties = {
    border: `1px solid ${theme.colors.surface}`,
    backgroundColor: theme.colors.bg,
    padding: "4px 8px",
    cursor: "pointer",
    fontSize: 13,
    color: theme.colors.text,
    borderRadius: 6,
    transition:
      "background-color 0.12s ease-out, border-color 0.12s ease-out, color 0.12s ease-out, opacity 0.12s ease-out",
  };

  const disabledStyle: React.CSSProperties = {
    opacity: 0.5,
    cursor: "not-allowed",
  };

  const activeStyle: React.CSSProperties = {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    color: theme.colors.bg,
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        ...baseStyle,
        ...(active ? activeStyle : {}),
        ...(disabled ? disabledStyle : {}),
      }}
    >
      {children}
    </button>
  );
}

function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  const groupStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    borderRight: `1px solid ${theme.colors.surface}`,
    paddingRight: 4,
    marginRight: 4,
  };

  const isActive = (name: string, attrs?: Record<string, unknown>) =>
    editor.isActive(name, attrs);

  const handleSetLink = () => {
    if (!editor) return;
    const previousUrl =
      (editor.getAttributes("link").href as string | undefined) ?? "";
    const url = window.prompt(
      "링크 URL을 입력하세요",
      previousUrl || "https://",
    );
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmed })
      .run();
  };

  const handleUnsetLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
  };

  const handleSetImage = () => {
    if (!editor) return;
    const url = window.prompt("이미지 URL을 입력하세요", "https://");
    if (!url) return;
    const trimmed = url.trim();
    if (!trimmed) return;
    editor.chain().focus().setImage({ src: trimmed }).run();
  };

  const handleSetTextColor = () => {
    if (!editor) return;
    const currentColor =
      (editor.getAttributes("textStyle").color as string | undefined) ?? "";
    const input = window.prompt(
      "텍스트 색상 (예: #ff0000 또는 red)",
      currentColor || "#000000",
    );
    if (input === null) return;
    const trimmed = input.trim();
    if (!trimmed) {
      editor.chain().focus().unsetColor().run();
      return;
    }
    editor.chain().focus().setColor(trimmed).run();
  };

  const handleUnsetTextColor = () => {
    if (!editor) return;
    editor.chain().focus().unsetColor().run();
  };

  const handleAddTable = () => {
    if (!editor) return;
    editor
      .chain()
      .focus()
      .insertTable({
        rows: 3,
        cols: 3,
        withHeaderRow: true,
      })
      .run();
  };

  const handleAddColumnBefore = () => {
    if (!editor) return;
    editor.chain().focus().addColumnBefore().run();
  };

  const handleAddColumnAfter = () => {
    if (!editor) return;
    editor.chain().focus().addColumnAfter().run();
  };

  const handleDeleteColumn = () => {
    if (!editor) return;
    editor.chain().focus().deleteColumn().run();
  };

  const handleAddRowBefore = () => {
    if (!editor) return;
    editor.chain().focus().addRowBefore().run();
  };

  const handleAddRowAfter = () => {
    if (!editor) return;
    editor.chain().focus().addRowAfter().run();
  };

  const handleDeleteRow = () => {
    if (!editor) return;
    editor.chain().focus().deleteRow().run();
  };

  const handleDeleteTable = () => {
    if (!editor) return;
    editor.chain().focus().deleteTable().run();
  };

  return (
    <div
      style={{
        border: `1px solid ${theme.colors.surface}`,
        borderRadius: "8px 8px 0 0",
        padding: 4,
        display: "flex",
        flexWrap: "wrap",
        gap: 4,
        backgroundColor: theme.colors.surface,
      }}
    >
      {/* Text styles */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          active={isActive("bold")}
          title="굵게 (Ctrl+B)"
        >
          B
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          active={isActive("italic")}
          title="기울임 (Ctrl+I)"
        >
          I
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={!editor.can().chain().focus().toggleUnderline().run()}
          active={isActive("underline")}
          title="밑줄"
        >
          U
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          active={isActive("strike")}
          title="취소선"
        >
          S
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={!editor.can().chain().focus().toggleCode().run()}
          active={isActive("code")}
          title="인라인 코드"
        >
          {"</>"}
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          disabled={!editor.can().chain().focus().toggleHighlight().run()}
          active={isActive("highlight")}
          title="형광펜"
        >
          HL
        </ToolbarButton>
      </div>

      {/* Headings */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          active={isActive("heading", { level: 1 })}
          title="제목 1"
        >
          H1
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          active={isActive("heading", { level: 2 })}
          title="제목 2"
        >
          H2
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          active={isActive("heading", { level: 3 })}
          title="제목 3"
        >
          H3
        </ToolbarButton>
      </div>

      {/* Alignment */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          active={isActive("paragraph", { textAlign: "left" })}
          title="왼쪽 정렬"
        >
          L
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          active={isActive("paragraph", { textAlign: "center" })}
          title="가운데 정렬"
        >
          C
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          active={isActive("paragraph", { textAlign: "right" })}
          title="오른쪽 정렬"
        >
          R
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          active={isActive("paragraph", { textAlign: "justify" })}
          title="양쪽 정렬"
        >
          J
        </ToolbarButton>
      </div>

      {/* Lists */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={isActive("bulletList")}
          title="글머리 목록"
        >
          • List
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={isActive("orderedList")}
          title="번호 목록"
        >
          1. List
        </ToolbarButton>
      </div>

      {/* Block */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={isActive("blockquote")}
          title="인용구"
        >
          ❝ ❞
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={isActive("codeBlock")}
          title="코드 블록"
        >
          {"{ }"}
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="구분선"
        >
          ―
        </ToolbarButton>
      </div>

      {/* Links & Media */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={handleSetLink}
          active={isActive("link")}
          title="링크 추가/수정"
        >
          Link
        </ToolbarButton>
        <ToolbarButton
          onClick={handleUnsetLink}
          title="링크 제거"
        >
          Unlink
        </ToolbarButton>
        <ToolbarButton
          onClick={handleSetImage}
          title="이미지 추가"
        >
          Img
        </ToolbarButton>
      </div>

      {/* Color */}
      <div style={groupStyle}>
        <ToolbarButton
          onClick={handleSetTextColor}
          title="텍스트 색상"
        >
          A
        </ToolbarButton>
        <ToolbarButton
          onClick={handleUnsetTextColor}
          title="텍스트 색상 제거"
        >
          A-
        </ToolbarButton>
      </div>

      {/* Table */}
      <div style={groupStyle}>
        <ToolbarButton onClick={handleAddTable} title="표 추가">
          Tbl
        </ToolbarButton>
        <ToolbarButton onClick={handleAddColumnBefore} title="열 추가 (앞)">
          ⬅︎ Col
        </ToolbarButton>
        <ToolbarButton onClick={handleAddColumnAfter} title="열 추가 (뒤)">
          Col ➜
        </ToolbarButton>
        <ToolbarButton onClick={handleDeleteColumn} title="열 삭제">
          Col X
        </ToolbarButton>
        <ToolbarButton onClick={handleAddRowBefore} title="행 추가 (위)">
          ⬆︎ Row
        </ToolbarButton>
        <ToolbarButton onClick={handleAddRowAfter} title="행 추가 (아래)">
          Row ⬇︎
        </ToolbarButton>
        <ToolbarButton onClick={handleDeleteRow} title="행 삭제">
          Row X
        </ToolbarButton>
        <ToolbarButton onClick={handleDeleteTable} title="표 삭제">
          Tbl X
        </ToolbarButton>
      </div>

      {/* Clear / Undo */}
      <div style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
          title="서식 지우기"
        >
          Clear
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          title="되돌리기 (Ctrl+Z)"
        >
          Undo
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          title="다시 실행"
        >
          Redo
        </ToolbarButton>
      </div>
    </div>
  );
}

export function RichTextEditor({
  value,
  onChange,
  readOnly = false,
  className,
  withToolbar = true,
  placeholder = "내용을 입력하세요",
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      Document,
      Paragraph,
      Text,
      HardBreak,

      TextStyle,
      Color.configure({ types: ["textStyle"] }),

      Bold,
      Italic,
      Underline,
      Strike,
      Code,
      Highlight,
      Superscript,
      Subscript,
      Link.configure({
        autolink: true,
        linkOnPaste: true,
        openOnClick: true,
      }),

      BulletList,
      OrderedList,
      ListItem,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),

      Heading.configure({ levels: [1, 2, 3] }),

      Blockquote,
      CodeBlock,
      HorizontalRule,
      Image.configure({
        inline: false,
        allowBase64: false,
      }),

      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),

      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,

      History,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const current = editor.getHTML();
    if (value !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className={className}>
      {withToolbar && !readOnly && <EditorToolbar editor={editor} />}

      <div
        style={{
          border: `1px solid ${theme.colors.primary}`,
          borderRadius: withToolbar && !readOnly ? "0 0 8px 8px" : "8px",
          padding: "8px 12px",
          minHeight: 140,
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          fontSize: 14,
          lineHeight: 1.6,
          overflowY: "auto",
        }}
      >
        <EditorContent editor={editor} className="richTextEditorContent" />
      </div>
    </div>
  );
}