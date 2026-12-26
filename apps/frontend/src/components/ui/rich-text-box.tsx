"use client";

import { useId, useRef } from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { cn } from "@/lib/utils";

const allowedTags = new Set([
  "A",
  "B",
  "BLOCKQUOTE",
  "BR",
  "DIV",
  "EM",
  "I",
  "LI",
  "OL",
  "P",
  "STRONG",
  "U",
  "UL",
]);

function sanitizeRichText(html: string) {
  const documentFragment = new DOMParser().parseFromString(html, "text/html");
  const removeContentsTags = new Set([
    "IFRAME",
    "OBJECT",
    "SCRIPT",
    "STYLE",
    "SVG",
  ]);

  const cleanNode = (node: Node) => {
    if (node.nodeType === Node.COMMENT_NODE) {
      node.parentNode?.removeChild(node);
      return;
    }
    if (!(node instanceof Element)) return;
    if (removeContentsTags.has(node.tagName)) {
      node.remove();
      return;
    }

    for (const child of Array.from(node.childNodes)) cleanNode(child);

    if (!allowedTags.has(node.tagName)) {
      const parent = node.parentNode;
      if (!parent) return;
      while (node.firstChild) parent.insertBefore(node.firstChild, node);
      parent.removeChild(node);
      return;
    }

    for (const attribute of Array.from(node.attributes)) {
      const safeLink =
        node.tagName === "A" &&
        attribute.name === "href" &&
        /^(https?:\/\/|mailto:)/i.test(attribute.value.trim());
      if (!safeLink) node.removeAttribute(attribute.name);
    }
  };

  for (const child of Array.from(documentFragment.body.childNodes)) {
    cleanNode(child);
  }
  return documentFragment.body.innerHTML;
}

interface RichTextBoxProps {
  label?: string;
  placeholder?: string;
  hint?: string;
  initialValue?: string;
  disabled?: boolean;
  className?: string;
  onChange?: (sanitizedHtml: string) => void;
}

export function RichTextBox({
  label,
  placeholder,
  hint,
  initialValue = "",
  disabled = false,
  className,
  onChange,
}: RichTextBoxProps) {
  const editorId = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const emitChange = () => {
    if (editorRef.current) {
      onChange?.(sanitizeRichText(editorRef.current.innerHTML));
    }
  };

  const applyCommand = (command: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    emitChange();
  };

  const toolbar = [
    { label: "Tebal", command: "bold", icon: <Bold className="h-4 w-4" /> },
    { label: "Miring", command: "italic", icon: <Italic className="h-4 w-4" /> },
    {
      label: "Garis Bawah",
      command: "underline",
      icon: <Underline className="h-4 w-4" />,
    },
    {
      label: "Daftar Berpoin",
      command: "insertUnorderedList",
      icon: <List className="h-4 w-4" />,
    },
    {
      label: "Daftar Bernomor",
      command: "insertOrderedList",
      icon: <ListOrdered className="h-4 w-4" />,
    },
  ];

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={editorId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {t(label)}
        </label>
      )}
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950",
          "focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/30",
          disabled && "opacity-60",
          className
        )}
      >
        <div
          role="toolbar"
          aria-label={t("Pemformatan Teks")}
          className="flex flex-wrap gap-1 border-b border-slate-200 p-1.5 dark:border-slate-800"
        >
          {toolbar.map((item) => (
            <button
              key={item.command}
              type="button"
              title={t(item.label)}
              aria-label={t(item.label)}
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => applyCommand(item.command)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {item.icon}
            </button>
          ))}
        </div>
        <div
          ref={editorRef}
          id={editorId}
          contentEditable={!disabled}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label ? t(label) : t("Editor teks kaya")}
          aria-placeholder={placeholder ? t(placeholder) : undefined}
          data-placeholder={placeholder ? t(placeholder) : undefined}
          spellCheck
          onInput={emitChange}
          onPaste={(event) => {
            event.preventDefault();
            const text = event.clipboardData.getData("text/plain");
            const inserted = document.execCommand(
              "insertText",
              false,
              text
            );
            if (!inserted && text) {
              const selection = window.getSelection();
              const range = selection?.rangeCount
                ? selection.getRangeAt(0)
                : undefined;
              if (range && editorRef.current?.contains(range.commonAncestorContainer)) {
                range.deleteContents();
                const textNode = document.createTextNode(text);
                range.insertNode(textNode);
                range.setStartAfter(textNode);
                range.collapse(true);
                selection?.removeAllRanges();
                selection?.addRange(range);
              }
            }
            emitChange();
          }}
          className="rich-text-editor min-h-32 px-3 py-2.5 text-sm text-slate-900 outline-none dark:text-slate-100 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        >
          {initialValue}
        </div>
      </div>
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{t(hint)}</p>}
    </div>
  );
}
