import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

interface AdminSelectProps<T extends string = string> {
  value: T;
  options: Array<AdminSelectOption<T>>;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  menuAlign?: "left" | "right";
  fullWidth?: boolean;
  ariaLabel?: string;
}

export function AdminSelect<T extends string = string>({
  value,
  options,
  onChange,
  placeholder = "Select...",
  disabled = false,
  className,
  menuAlign = "left",
  fullWidth = false,
  ariaLabel,
}: AdminSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative inline-block",
        fullWidth && "w-full",
        className,
      )}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-sm transition-all cursor-pointer select-none",
          "bg-[#f8fafd] dark:bg-[#282a2c] border-[#e1e3e1] dark:border-[#3c4043]",
          "text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#edf2fa] dark:hover:bg-[#333537]",
          open &&
            "border-[#0b57d0] dark:border-[#a8c7fa] ring-2 ring-[#0b57d0]/15 dark:ring-[#a8c7fa]/15",
          disabled && "opacity-55 cursor-not-allowed pointer-events-none",
          fullWidth ? "w-full" : "min-w-[140px]",
        )}
      >
        <span className="truncate font-normal">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={cn(
            "shrink-0 text-[#444746] dark:text-[#c4c7c5] transition-transform duration-200",
            open && "rotate-180 text-[#0b57d0] dark:text-[#a8c7fa]",
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={cn(
            "absolute z-50 mt-1.5 min-w-full w-max max-w-xs rounded-2xl border p-1.5 shadow-xl",
            "bg-white dark:bg-[#282a2c] border-[#e1e3e1] dark:border-[#3c4043]",
            "animate-in fade-in zoom-in-95 duration-150",
            menuAlign === "right" ? "right-0" : "left-0",
          )}
        >
          <div className="max-h-64 overflow-y-auto space-y-0.5">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#e8f0fe] dark:bg-[#004a77]/70 text-[#0b57d0] dark:text-[#c2e7ff] font-medium"
                      : "text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#f0f4f9] dark:hover:bg-white/5",
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate">{option.label}</div>
                    {option.description && (
                      <div className="text-[11px] text-[#444746] dark:text-[#c4c7c5] truncate">
                        {option.description}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <Check
                      size={15}
                      className="shrink-0 text-[#0b57d0] dark:text-[#a8c7fa]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
