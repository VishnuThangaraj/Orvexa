import React from "react";
import { X } from "lucide-react";
import type { MailLabelSummary } from "../../types";
import { cn } from "@/lib/utils";

export interface MailLabelBadgeProps {
  label: MailLabelSummary;
  size?: "sm" | "md";
  onClick?: (e: React.MouseEvent, label: MailLabelSummary) => void;
  onRemove?: (e: React.MouseEvent, label: MailLabelSummary) => void;
  className?: string;
}

const isValidHex = (color?: string | null): color is string =>
  Boolean(color && /^#[0-9a-fA-F]{6}$/.test(color));

export const MailLabelBadge: React.FC<MailLabelBadgeProps> = ({
  label,
  size = "sm",
  onClick,
  onRemove,
  className,
}) => {
  const validColor = isValidHex(label.color) ? label.color : null;

  const inlineStyle: React.CSSProperties | undefined = validColor
    ? {
        backgroundColor: `${validColor}1a`,
        borderColor: `${validColor}4d`,
        color: validColor,
      }
    : undefined;

  const isClickable = Boolean(onClick);

  return (
    <span
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick(e, label);
            }
          : undefined
      }
      style={inlineStyle}
      title={label.name}
      className={cn(
        "inline-flex items-center gap-1 rounded border font-medium select-none max-w-[140px] transition-colors",
        size === "sm"
          ? "px-1.5 py-[1px] text-[11px] leading-4"
          : "px-2 py-0.5 text-xs leading-4",
        !validColor &&
          "bg-[#e8eaed] dark:bg-[#303134] border-[#dadce0] dark:border-[#3c4043] text-[#444746] dark:text-[#c4c7c5]",
        isClickable && "cursor-pointer hover:brightness-95 dark:hover:brightness-110",
        className,
      )}
    >
      {validColor && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full shrink-0"
          style={{ backgroundColor: validColor }}
        />
      )}
      <span className="truncate">{label.name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(e, label);
          }}
          title={`Remove label '${label.name}'`}
          aria-label={`Remove label ${label.name}`}
          className="rounded-full p-0.5 -mr-0.5 hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer shrink-0"
        >
          <X className="size-2.5" strokeWidth={2.5} />
        </button>
      )}
    </span>
  );
};

export default MailLabelBadge;
