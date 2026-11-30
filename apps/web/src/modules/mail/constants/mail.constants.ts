import React from "react";
import {
  Inbox,
  Star,
  Archive,
  SendHorizontal,
  File,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { InboxFilledIcon } from "../components/MailIcons";

export type IconComponent =
  | LucideIcon
  | React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;

export interface MailMenuItem {
  id: string;
  name: string;
  icon: IconComponent;
  activeIcon?: IconComponent;
  badge?: number | string;
  badgeBold?: boolean;
}

export const MAIL_MENU: MailMenuItem[] = [
  {
    id: "inbox",
    name: "Inbox",
    icon: Inbox,
    activeIcon: InboxFilledIcon,
  },
  {
    id: "starred",
    name: "Starred",
    icon: Star,
  },
  {
    id: "snoozed",
    name: "Archive",
    icon: Archive,
  },
  {
    id: "sent",
    name: "Sent",
    icon: SendHorizontal,
  },
  {
    id: "drafts",
    name: "Drafts",
    icon: File,
    badgeBold: true,
  },
  {
    id: "trash",
    name: "Trash",
    icon: Trash2,
  },
];

export const MAIL_SYSTEM_VIEWS = [
  "inbox",
  "starred",
  "snoozed",
  "sent",
  "drafts",
  "trash",
] as const;

export type MailSystemView = (typeof MAIL_SYSTEM_VIEWS)[number];

export const LABEL_CATEGORY_PREFIX = "label:";

export const isLabelCategory = (id: string): boolean =>
  id.startsWith(LABEL_CATEGORY_PREFIX);

export const getLabelIdFromCategory = (id: string): string | null =>
  isLabelCategory(id) ? id.slice(LABEL_CATEGORY_PREFIX.length) || null : null;

export const makeLabelCategory = (labelId: string): string =>
  `${LABEL_CATEGORY_PREFIX}${labelId}`;

export const isMailSystemView = (value: string): value is MailSystemView =>
  (MAIL_SYSTEM_VIEWS as readonly string[]).includes(value);

export interface LabelColorSwatch {
  name: string;
  hex: string;
}

export const GMAIL_LABEL_COLORS: LabelColorSwatch[] = [
  { name: "Berry", hex: "#D93025" },
  { name: "Crimson", hex: "#DC2626" },
  { name: "Tangerine", hex: "#E37400" },
  { name: "Amber", hex: "#D97706" },
  { name: "Marigold", hex: "#F29900" },
  { name: "Emerald", hex: "#188038" },
  { name: "Forest", hex: "#16A34A" },
  { name: "Teal", hex: "#00796B" },
  { name: "Cyan", hex: "#0097A7" },
  { name: "Cobalt", hex: "#1A73E8" },
  { name: "Royal Blue", hex: "#2563EB" },
  { name: "Indigo", hex: "#3F51B5" },
  { name: "Purple", hex: "#9333EA" },
  { name: "Plum", hex: "#8E24AA" },
  { name: "Rose", hex: "#D81B60" },
  { name: "Slate", hex: "#5F6368" },
];

export const getApiErrorMessage = (
  err: unknown,
  fallback: string = "Something went wrong",
): string => {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: string } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
};
