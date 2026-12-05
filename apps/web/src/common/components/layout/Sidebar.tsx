import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Mail,
  MessageSquare,
  Video,
  Calendar,
  HardDrive,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/modules/auth/hooks/use-auth.hooks";
import { useMailCounts } from "@/modules/mail/hooks/use-mail.counts";
import { useChatUnreadCount } from "@/modules/chat/hooks/use-conversations";
import { cn } from "@/lib/utils";

export interface SidebarProps {
  className?: string;
}

interface NavRailItem {
  id: string;
  label: string;
  to?: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
    strokeWidth?: number;
  }>;
  badge?: number | string;
}

const mainNavItems: NavRailItem[] = [
  { id: "home", label: "Home", to: "/home", icon: Home },
  { id: "mail", label: "Mail", to: "/mail", icon: Mail },
  { id: "drive", label: "Drive", to: "/drive", icon: HardDrive },
  { id: "chat", label: "Chat", to: "/chat", icon: MessageSquare },
  { id: "meet", label: "Meet", to: "/meet", icon: Video },
  { id: "calendar", label: "Calendar", to: "/calendar", icon: Calendar },
];

const adminNavItems: NavRailItem[] = [
  { id: "admin", label: "Admin", to: "/admin", icon: ShieldCheck },
];

const formatBadgeCount = (count: number): number | string | undefined => {
  if (count <= 0) return undefined;
  return count > 99 ? "99+" : count;
};

export const Sidebar: React.FC<SidebarProps> = ({ className = "" }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [selectedNonRouteTab, setSelectedNonRouteTab] = useState<string | null>(null);

  const { data: mailCounts } = useMailCounts();
  const isChatRoute =
    location.pathname === "/chat" || location.pathname.startsWith("/chat/");
  const unreadChatCount = useChatUnreadCount({ syncRealtime: !isChatRoute });
  const unreadMailCount = mailCounts?.inboxUnread ?? 0;

  const unreadCountsById: Record<string, number> = {
    mail: unreadMailCount,
    chat: unreadChatCount,
  };

  const handleItemClick = (item: NavRailItem) => {
    if (item.to) {
      setSelectedNonRouteTab(null);
      navigate(item.to);
    } else {
      setSelectedNonRouteTab(item.id);
    }
  };

  const isItemActive = (item: NavRailItem) => {
    if (item.to) {
      return (
        location.pathname === item.to ||
        (item.to !== "/" && location.pathname.startsWith(`${item.to}/`))
      );
    }
    return selectedNonRouteTab === item.id;
  };

  const renderItem = (item: NavRailItem) => {
    const Icon = item.icon;
    const isActive = isItemActive(item);
    const rawUnreadCount = unreadCountsById[item.id] ?? 0;
    const badge = item.badge ?? formatBadgeCount(rawUnreadCount);
    const accessibleLabel =
      rawUnreadCount > 0 ? `${item.label} (${rawUnreadCount} unread)` : item.label;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleItemClick(item)}
        title={accessibleLabel}
        aria-label={accessibleLabel}
        className="group flex flex-col items-center justify-center w-full py-1 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40 rounded-xl transition-all"
      >
        {/* Pill capsule with icon and optional badge */}
        <div
          className={cn(
            "w-14 h-8 rounded-full flex items-center justify-center relative transition-all duration-150",
            isActive
              ? "bg-[#d3e3fd] text-[#041e49] dark:bg-[#004a77] dark:text-[#c2e7ff]"
              : "bg-transparent text-[#444746] dark:text-slate-400 group-hover:bg-slate-100 dark:group-hover:bg-slate-800",
          )}
        >
          <Icon
            size={20}
            strokeWidth={isActive ? 2.3 : 1.9}
            className="shrink-0 transition-transform group-hover:scale-105"
          />

          {badge !== undefined && (
            <span className="absolute -top-1 -right-0.5 bg-[#ea4335] text-white text-[10px] font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center leading-none shadow-xs pointer-events-none">
              {badge}
            </span>
          )}
        </div>

        {/* Label below capsule */}
        <span
          className={cn(
            "text-[11px] font-medium leading-tight mt-1 tracking-tight select-none",
            isActive
              ? "text-[#041e49] dark:text-[#c2e7ff] font-semibold"
              : "text-[#444746] dark:text-slate-400",
          )}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <aside
      className={cn(
        "h-full w-18 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 select-none flex flex-col justify-between py-3 px-1",
        className,
      )}
    >
      {/* Top navigation rail items: Home, Mail, Chat, Meet, Calendar */}
      <nav className="flex flex-col items-center gap-3 w-full">
        {mainNavItems.map(renderItem)}
      </nav>

      {/* Bottom navigation rail items: Administration (Admin only) */}
      {isAdmin && (
        <div className="flex flex-col items-center gap-3 w-full mt-auto pt-3 border-t border-slate-100 dark:border-slate-800/80">
          {adminNavItems.map(renderItem)}
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
