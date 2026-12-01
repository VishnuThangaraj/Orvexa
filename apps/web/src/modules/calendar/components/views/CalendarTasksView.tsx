import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Check,
  ClipboardCheck,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useCalendarStore } from "../../store/calendar.store";
import type { CalendarTask, TaskPriority } from "../../types/calendar.types";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  HIGH: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50",
  MEDIUM:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50",
  LOW: "bg-[#f2f6fc] text-[#444746] border-[#dadce0] dark:bg-[#282a2c] dark:text-[#c4c7c5] dark:border-[#3c4043]",
};

export const CalendarTasksView: React.FC = () => {
  const {
    tasks,
    settings,
    createTask,
    updateTask,
    toggleTaskCompleted,
    deleteTask,
  } = useCalendarStore();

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

  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = settings.showCompletedTasks
    ? tasks.filter((t) => t.isCompleted)
    : [];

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

  return (
    <div className="flex-1 w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8 bg-white dark:bg-[#1e1f20] select-none">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header Summary & Add Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#eceef2] dark:border-[#303134]">
          <div>
            <h2 className="text-lg font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              My Tasks
            </h2>
            <p className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] mt-0.5">
              {pendingTasks.length}{" "}
              {pendingTasks.length === 1 ? "task" : "tasks"} pending
              {settings.showCompletedTasks && completedTasks.length > 0
                ? ` • ${completedTasks.length} completed`
                : ""}
            </p>
          </div>

          {!isAddingTask && (
            <button
              type="button"
              onClick={() => setIsAddingTask(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#c2e7ff] hover:bg-[#b5dffc] text-[#001d35] dark:bg-[#004a77] dark:hover:bg-[#005a90] dark:text-[#c2e7ff] text-xs sm:text-sm font-medium transition-colors cursor-pointer shadow-2xs"
            >
              <Plus size={16} />
              <span>Add a task</span>
            </button>
          )}
        </div>

        {/* Create Task Form */}
        {isAddingTask && (
          <form
            onSubmit={handleCreateTask}
            className="p-4 bg-[#f8fafd] dark:bg-[#282a2c] rounded-2xl border border-[#dadce0] dark:border-[#3c4043] space-y-3 shadow-xs"
          >
            <input
              type="text"
              placeholder="Task title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              autoFocus
              className="w-full text-sm font-medium bg-transparent border-none outline-none text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6]"
            />
            <textarea
              placeholder="Details (optional)"
              value={taskDetails}
              onChange={(e) => setTaskDetails(e.target.value)}
              rows={2}
              className="w-full text-xs bg-transparent border-none outline-none text-[#444746] dark:text-[#c4c7c5] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6] resize-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#eceef2] dark:border-[#3c4043]">
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="text-xs text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl px-2.5 py-1.5 outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
                />
                <select
                  value={taskPriority}
                  onChange={(e) =>
                    setTaskPriority(e.target.value as TaskPriority)
                  }
                  className="text-xs text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl px-2.5 py-1.5 outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa] cursor-pointer"
                >
                  <option value="LOW">Low priority</option>
                  <option value="MEDIUM">Medium priority</option>
                  <option value="HIGH">High priority</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 rounded-full cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingTask || !taskTitle.trim()}
                  className="px-4 py-1.5 bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] text-white dark:text-[#041e49] text-xs font-medium rounded-full cursor-pointer shadow-2xs disabled:opacity-50 transition-colors"
                >
                  {isSavingTask ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Pending Tasks */}
        {pendingTasks.length === 0 && !isAddingTask ? (
          <div className="py-12 px-6 text-center rounded-2xl bg-[#f8fafd] dark:bg-[#282a2c]/40 border border-dashed border-[#dadce0] dark:border-[#3c4043] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#edf2fc] dark:bg-[#004a77]/40 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center mx-auto">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                All caught up on tasks!
              </p>
              <p className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] mt-1 max-w-sm mx-auto">
                Add a new task to track deadlines and see scheduled items directly on your calendar.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {pendingTasks.map((task) =>
              editingTaskId === task.id ? (
                <form
                  key={task.id}
                  onSubmit={handleSaveEdit}
                  className="p-4 bg-[#f8fafd] dark:bg-[#282a2c] rounded-2xl border border-[#dadce0] dark:border-[#3c4043] space-y-3"
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                    className="w-full text-sm font-medium bg-transparent border-none outline-none text-[#1f1f1f] dark:text-[#e3e3e3]"
                  />
                  <textarea
                    placeholder="Details"
                    value={editDetails}
                    onChange={(e) => setEditDetails(e.target.value)}
                    rows={2}
                    className="w-full text-xs bg-transparent border-none outline-none text-[#444746] dark:text-[#c4c7c5] resize-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#eceef2] dark:border-[#3c4043]">
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="text-xs text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl px-2.5 py-1.5 outline-none"
                      />
                      <select
                        value={editPriority}
                        onChange={(e) =>
                          setEditPriority(e.target.value as TaskPriority)
                        }
                        className="text-xs text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl px-2.5 py-1.5 outline-none cursor-pointer"
                      >
                        <option value="LOW">Low priority</option>
                        <option value="MEDIUM">Medium priority</option>
                        <option value="HIGH">High priority</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTaskId(null)}
                        className="px-3.5 py-1.5 text-xs font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 rounded-full cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!editTitle.trim()}
                        className="px-4 py-1.5 bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] text-white dark:text-[#041e49] text-xs font-medium rounded-full cursor-pointer disabled:opacity-50"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div
                  key={task.id}
                  className="group flex items-start gap-3 p-3.5 rounded-2xl border border-[#eceef2] dark:border-[#303134] hover:bg-[#f8fafd] dark:hover:bg-[#282a2c]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskCompleted(task.id, true)}
                    aria-label={`Mark "${task.title}" complete`}
                    className="w-4.5 h-4.5 mt-0.5 rounded-full border-2 border-[#747775] dark:border-[#8e918f] hover:border-[#0b57d0] dark:hover:border-[#a8c7fa] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">
                        {task.title}
                      </p>
                      {task.priority && task.priority !== "MEDIUM" && (
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                            PRIORITY_STYLES[task.priority],
                          )}
                        >
                          {task.priority}
                        </span>
                      )}
                    </div>

                    {task.details && (
                      <p className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] mt-1 leading-relaxed">
                        {task.details}
                      </p>
                    )}

                    {task.dueDate && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0b57d0] dark:text-[#a8c7fa] bg-[#edf2fc] dark:bg-[#004a77]/40 px-2.5 py-0.5 rounded-full mt-2">
                        <CalendarIcon size={11} />
                        <span>
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditingTask(task)}
                      className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                      title="Edit task"
                      aria-label={`Edit "${task.title}"`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#d93025] dark:hover:text-[#f28b82] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                      title="Delete task"
                      aria-label={`Delete "${task.title}"`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ),
            )}
          </div>
        )}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="pt-4 border-t border-[#eceef2] dark:border-[#303134] space-y-2">
            <span className="text-xs font-medium text-[#5e5e5e] dark:text-[#9aa0a6] uppercase tracking-wider block px-1">
              Completed ({completedTasks.length})
            </span>

            <div className="space-y-1.5">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center gap-3 p-3 rounded-2xl opacity-70 hover:opacity-100 hover:bg-[#f8fafd] dark:hover:bg-[#282a2c]/60 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskCompleted(task.id, false)}
                    aria-label={`Mark "${task.title}" incomplete`}
                    className="w-4.5 h-4.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] border-2 border-[#0b57d0] dark:border-[#a8c7fa] flex items-center justify-center shrink-0 cursor-pointer text-white dark:text-[#041e49]"
                  >
                    <Check size={11} strokeWidth={3} />
                  </button>
                  <p className="flex-1 min-w-0 text-sm line-through text-[#5e5e5e] dark:text-[#9aa0a6] truncate">
                    {task.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#d93025] dark:hover:text-[#f28b82] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarTasksView;
