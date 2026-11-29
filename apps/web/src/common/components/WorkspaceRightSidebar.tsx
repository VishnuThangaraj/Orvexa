import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  User,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  Check,
  Trash2,
  Calendar as CalendarIcon,
  Pencil,
  Search,
  Mail,
  MessageSquare,
  Loader2,
  Users,
} from "lucide-react";
import { useCalendarStore } from "@/modules/calendar/store/calendar.store";
import type { CalendarTask, TaskPriority } from "@/modules/calendar/types/calendar.types";
import { chatApi } from "@/modules/chat/api/chat.api";
import { CHAT_QUERY_KEYS } from "@/modules/chat/hooks/use-conversations";
import { useChatStore } from "@/modules/chat/store/chat.store";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  HIGH: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50",
  MEDIUM:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50",
  LOW: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

const AVATAR_PALETTE = [
  "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
];

/**
 * Shared right-hand workspace sidebar (panel + icon rail) used across Calendar and Mail.
 * Provides Tasks management and a Contacts directory (all active users except the current user).
 */
export const WorkspaceRightSidebar: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.user);

  const {
    isRightPanelOpen,
    setRightPanelOpen,
    activeRightPanelTab,
    setActiveRightPanelTab,
    tasks,
    fetchTasks,
    createTask,
    updateTask,
    toggleTaskCompleted,
    deleteTask,
  } = useCalendarStore();

  // Task creation & inline edit state
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDetails, setTaskDetails] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("MEDIUM");
  const [isSavingTask, setIsSavingTask] = useState(false);

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDetails, setEditDetails] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editPriority, setEditPriority] = useState<TaskPriority>("MEDIUM");

  // Contacts search state
  const [contactSearch, setContactSearch] = useState("");

  // Ensure tasks are loaded whenever Tasks panel is opened (e.g. from Mail)
  useEffect(() => {
    if (isAuthenticated && isRightPanelOpen && activeRightPanelTab === "tasks") {
      void fetchTasks();
    }
  }, [isAuthenticated, isRightPanelOpen, activeRightPanelTab, fetchTasks]);

  const {
    data: contacts = [],
    isLoading: isLoadingContacts,
  } = useQuery({
    queryKey: ["workspace", "contacts"],
    queryFn: () => chatApi.searchUsers(),
    enabled: isAuthenticated && isRightPanelOpen && activeRightPanelTab === "contacts",
    staleTime: 60_000,
  });

  const filteredContacts = useMemo(() => {
    const myId = currentUser?.id ? String(currentUser.id) : null;
    const withoutMe = myId
      ? contacts.filter((u) => String(u.id) !== myId)
      : contacts;

    const q = contactSearch.trim().toLowerCase();
    if (!q) return withoutMe;

    return withoutMe.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [contacts, currentUser?.id, contactSearch]);

  const handleIconClick = (tab: "tasks" | "contacts") => {
    if (isRightPanelOpen && activeRightPanelTab === tab) {
      setRightPanelOpen(false);
      setActiveRightPanelTab(null);
    } else {
      setActiveRightPanelTab(tab);
      setRightPanelOpen(true);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || isSavingTask) return;

    setIsSavingTask(true);
    try {
      await createTask({
        title: taskTitle.trim(),
        details: taskDetails.trim() || undefined,
        dueDate: taskDueDate ? new Date(taskDueDate).toISOString() : undefined,
        priority: taskPriority,
      });
      setTaskTitle("");
      setTaskDetails("");
      setTaskDueDate("");
      setTaskPriority("MEDIUM");
      setIsAddingTask(false);
    } catch (err) {
      console.error("Failed to create task:", err);
    } finally {
      setIsSavingTask(false);
    }
  };

  const startEditingTask = (task: CalendarTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDetails(task.details || "");
    setEditDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
    setEditPriority(task.priority || "MEDIUM");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTaskId || !editTitle.trim()) return;

    try {
      await updateTask(editingTaskId, {
        title: editTitle.trim(),
        details: editDetails.trim() || null,
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : null,
        priority: editPriority,
      });
      setEditingTaskId(null);
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = tasks.filter((t) => t.isCompleted);

  return (
    <div className="hidden md:flex h-full shrink-0 ml-2 rounded-2xl overflow-hidden border border-[#e1e3e1]/80 dark:border-[#303134] bg-white dark:bg-[#1e1f20] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {/* Slide-over Panel */}
      {isRightPanelOpen && (
        <div className="w-80 shrink-0 h-full bg-white dark:bg-[#1e1f20] border-r border-[#e1e3e1]/80 dark:border-[#303134] flex flex-col justify-between select-none z-10">
          {/* Panel Header */}
          <div className="h-14 px-4 border-b border-[#eceef2] dark:border-[#303134] flex items-center justify-between shrink-0">
            <h2 className="text-base font-medium text-slate-800 dark:text-slate-100 capitalize">
              {activeRightPanelTab || "Tasks"}
            </h2>
            <button
              type="button"
              onClick={() => setRightPanelOpen(false)}
              className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              title="Close panel"
            >
              <X size={18} />
            </button>
          </div>

          {activeRightPanelTab === "contacts" ? (
            /* Contacts Tab */
            <div className="flex-1 flex flex-col min-h-0">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="relative flex items-center">
                  <Search
                    size={14}
                    className="absolute left-3 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search contacts..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {isLoadingContacts ? (
                  <div className="flex items-center justify-center py-12 text-slate-400">
                    <Loader2 size={20} className="animate-spin" />
                  </div>
                ) : filteredContacts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
                      <Users size={18} />
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {contactSearch ? "No matching contacts" : "No contacts found"}
                    </p>
                  </div>
                ) : (
                  filteredContacts.map((contact, idx) => {
                    const initial =
                      contact.fullName?.charAt(0)?.toUpperCase() ||
                      contact.email?.charAt(0)?.toUpperCase() ||
                      "?";
                    const colorClass = AVATAR_PALETTE[idx % AVATAR_PALETTE.length];

                    return (
                      <div
                        key={contact.id}
                        className="group flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        {contact.profileImage?.secureUrl ? (
                          <img
                            src={contact.profileImage.secureUrl}
                            alt={contact.fullName}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                              colorClass,
                            )}
                          >
                            {initial}
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                            {contact.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {contact.email}
                          </p>
                        </div>

                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const conv = await chatApi.createDirectConversation({
                                  recipientId: String(contact.id),
                                });
                                const convId = String(conv.id);
                                useChatStore.getState().setActiveConversationId(convId);
                                void queryClient.invalidateQueries({
                                  queryKey: CHAT_QUERY_KEYS.conversations,
                                });
                                navigate(`/chat?conversationId=${convId}`);
                              } catch (err) {
                                console.error("Failed to open direct chat:", err);
                                navigate("/chat");
                              }
                            }}
                            title="Open Chat"
                            className="p-1.5 rounded-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                          >
                            <MessageSquare size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/mail?compose=true&to=${encodeURIComponent(contact.email)}`,
                              )
                            }
                            title="Send Email"
                            className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                          >
                            <Mail size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* Tasks Tab */
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isAddingTask ? (
                <form
                  onSubmit={handleCreateTask}
                  className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-blue-200 dark:border-blue-900/50 space-y-2 shadow-2xs"
                >
                  <input
                    type="text"
                    placeholder="Title"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    autoFocus
                    className="w-full text-sm font-medium bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                  <textarea
                    placeholder="Details"
                    value={taskDetails}
                    onChange={(e) => setTaskDetails(e.target.value)}
                    rows={2}
                    className="w-full text-xs bg-transparent border-none outline-none text-slate-600 dark:text-slate-300 placeholder-slate-400 resize-none"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="text-xs text-slate-600 dark:text-slate-300 bg-transparent border border-slate-200 dark:border-slate-700 rounded px-2 py-1 outline-none"
                    />
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                      className="text-xs text-slate-600 dark:text-slate-300 bg-transparent border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 outline-none"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingTask(false)}
                      className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingTask}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-full cursor-pointer shadow-2xs disabled:opacity-60"
                    >
                      Save
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingTask(true)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-full font-medium transition-colors cursor-pointer"
                >
                  <Plus size={18} />
                  <span>Add a task</span>
                </button>
              )}

              {/* Pending Tasks */}
              <div className="space-y-1">
                {pendingTasks.map((task) =>
                  editingTaskId === task.id ? (
                    <form
                      key={task.id}
                      onSubmit={handleSaveEdit}
                      className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-blue-200 dark:border-blue-900/50 space-y-2"
                    >
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className="w-full text-sm font-medium bg-transparent border-none outline-none text-slate-800 dark:text-slate-100"
                      />
                      <textarea
                        placeholder="Details"
                        value={editDetails}
                        onChange={(e) => setEditDetails(e.target.value)}
                        rows={2}
                        className="w-full text-xs bg-transparent border-none outline-none text-slate-600 dark:text-slate-300 resize-none"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="text-xs text-slate-600 dark:text-slate-300 bg-transparent border border-slate-200 dark:border-slate-700 rounded px-2 py-1 outline-none"
                        />
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                          className="text-xs text-slate-600 dark:text-slate-300 bg-transparent border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 outline-none"
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingTaskId(null)}
                          className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-full cursor-pointer"
                        >
                          Update
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div
                      key={task.id}
                      className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskCompleted(task.id, true)}
                        className="w-4 h-4 mt-0.5 rounded-full border-2 border-slate-400 hover:border-blue-600 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm text-slate-800 dark:text-slate-100 font-medium leading-tight truncate">
                            {task.title}
                          </p>
                          {task.priority && task.priority !== "MEDIUM" && (
                            <span
                              className={cn(
                                "text-[10px] font-semibold px-1.5 py-0.2 rounded border shrink-0",
                                PRIORITY_STYLES[task.priority],
                              )}
                            >
                              {task.priority}
                            </span>
                          )}
                        </div>
                        {task.details && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {task.details}
                          </p>
                        )}
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 mt-1">
                            <CalendarIcon size={12} />
                            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingTask(task)}
                          className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
                          title="Edit task"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ),
                )}
              </div>

              {/* Completed Tasks section */}
              {completedTasks.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2 px-1">
                    Completed ({completedTasks.length})
                  </span>
                  <div className="space-y-1">
                    {completedTasks.map((task) => (
                      <div
                        key={task.id}
                        className="group flex items-start gap-3 p-2 rounded-lg opacity-60 hover:opacity-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => toggleTaskCompleted(task.id, false)}
                          className="w-4 h-4 mt-0.5 rounded-full bg-blue-600 border-2 border-blue-600 flex items-center justify-center shrink-0 cursor-pointer text-white"
                        >
                          <Check size={10} strokeWidth={3} />
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm line-through text-slate-500 dark:text-slate-400">
                            {task.title}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Far Right Workspace Rail (Tasks & Contacts only) */}
      <aside className="w-14 shrink-0 h-full bg-white dark:bg-[#1e1f20] flex flex-col items-center justify-between py-3 select-none z-20">
        <div className="flex flex-col items-center gap-3 w-full">
          {/* Tasks */}
          <button
            type="button"
            onClick={() => handleIconClick("tasks")}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer",
              isRightPanelOpen && activeRightPanelTab === "tasks"
                ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600"
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600",
            )}
            title="Tasks"
          >
            <CheckCircle2 size={20} className="stroke-[2.5]" />
          </button>

          {/* Contacts */}
          <button
            type="button"
            onClick={() => handleIconClick("contacts")}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer",
              isRightPanelOpen && activeRightPanelTab === "contacts"
                ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400"
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-emerald-600 dark:text-emerald-400",
            )}
            title="Contacts"
          >
            <User size={20} className="stroke-[2.2]" />
          </button>
        </div>

        {/* Bottom Collapse/Expand Arrow */}
        <button
          type="button"
          onClick={() => {
            if (!isRightPanelOpen && !activeRightPanelTab) {
              setActiveRightPanelTab("tasks");
            }
            setRightPanelOpen((prev) => !prev);
          }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          title={isRightPanelOpen ? "Collapse side panel" : "Expand side panel"}
        >
          {isRightPanelOpen ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>
    </div>
  );
};

export default WorkspaceRightSidebar;
