import React, { useState } from "react";
import {
  X,
  Clock,
  MapPin,
  AlignLeft,
  Calendar as CalendarIcon,
  Bell,
  Repeat,
  Video,
  Copy,
  Check,
  Paperclip,
  HardDrive,
} from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import { toLocalDateKey, toUtcDateKey } from "../utils/date.utils";
import { meetApi } from "@/modules/meet/api/meet.api";
import { DrivePickerModal, type DriveFileItem } from "@/modules/drive";
import { cn } from "@/lib/utils";

const COLOR_PALETTE = [
  { name: "Peacock", value: "#039be5" },
  { name: "Basil", value: "#0b8043" },
  { name: "Lavender", value: "#7986cb" },
  { name: "Grape", value: "#8e24aa" },
  { name: "Flamingo", value: "#e67c73" },
  { name: "Tangerine", value: "#f4511e" },
  { name: "Banana", value: "#f6bf26" },
  { name: "Sage", value: "#33b679" },
  { name: "Blueberry", value: "#3f51b5" },
  { name: "Graphite", value: "#616161" },
];

export const CreateEventModal: React.FC = () => {
  const isCreateModalOpen = useCalendarStore(
    (state) => state.isCreateModalOpen,
  );
  if (!isCreateModalOpen) return null;
  return <CreateEventModalContent />;
};

const CreateEventModalContent: React.FC = () => {
  const {
    closeCreateModal,
    createModalInitialData,
    calendars,
    createEvent,
    selectedDate,
  } = useCalendarStore();

  const initialD = selectedDate || new Date();
  const initialDateStr = toLocalDateKey(initialD);

  const [title, setTitle] = useState(createModalInitialData?.title || "");
  const [description, setDescription] = useState(
    createModalInitialData?.description || "",
  );
  const [location, setLocation] = useState(
    createModalInitialData?.location || "",
  );
  const [isAllDay, setIsAllDay] = useState(
    Boolean(createModalInitialData?.isAllDay),
  );
  const [startDate, setStartDate] = useState(() => {
    if (createModalInitialData?.startTime) {
      return createModalInitialData.isAllDay
        ? toUtcDateKey(createModalInitialData.startTime)
        : toLocalDateKey(createModalInitialData.startTime);
    }
    return initialDateStr;
  });
  const [startTime, setStartTime] = useState(() => {
    if (createModalInitialData?.startTime && !createModalInitialData?.isAllDay) {
      return new Date(createModalInitialData.startTime)
        .toTimeString()
        .slice(0, 5);
    }
    return "09:00";
  });
  const [endDate, setEndDate] = useState(() => {
    if (createModalInitialData?.endTime) {
      return createModalInitialData.isAllDay
        ? toUtcDateKey(createModalInitialData.endTime)
        : toLocalDateKey(createModalInitialData.endTime);
    }
    return initialDateStr;
  });
  const [endTime, setEndTime] = useState(() => {
    if (createModalInitialData?.endTime && !createModalInitialData?.isAllDay) {
      return new Date(createModalInitialData.endTime)
        .toTimeString()
        .slice(0, 5);
    }
    return "10:00";
  });
  const [recurrenceRule, setRecurrenceRule] = useState(
    createModalInitialData?.recurrenceRule || "",
  );
  const [selectedCalendarId, setSelectedCalendarId] = useState(() => {
    if (createModalInitialData?.calendarId) {
      return createModalInitialData.calendarId;
    }
    const primary = calendars.find((c) => c.isPrimary) || calendars[0];
    return primary?.id || "";
  });
  const [color, setColor] = useState(
    createModalInitialData?.color || "#039be5",
  );
  const [reminders, setReminders] = useState<number[]>([15]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(
    createModalInitialData?.meetingId || null,
  );
  const [meetingCode, setMeetCode] = useState<string | null>(() => {
    const loc = createModalInitialData?.location || "";
    if (loc.includes("/meet/")) {
      return loc.split("/meet/")[1].split("?")[0].trim();
    }
    return null;
  });
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);
  const [meetCopied, setMeetCopied] = useState(false);
  const [selectedDriveFiles, setSelectedDriveFiles] = useState<DriveFileItem[]>(
    [],
  );
  const [isDrivePickerOpen, setIsDrivePickerOpen] = useState(false);

  const handleDrivePickerSelect = (files: DriveFileItem[]) => {
    setSelectedDriveFiles((prev) => {
      const existingIds = new Set(prev.map((f) => f.id));
      const newFiles = files.filter((f) => !existingIds.has(f.id));
      return [...prev, ...newFiles];
    });
  };

  const handleRemoveDriveFile = (fileId: string) => {
    setSelectedDriveFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleAddMeet = async () => {
    setIsCreatingMeet(true);
    try {
      const meeting = await meetApi.createMeeting({
        title: title.trim() || "Orvexa Meet Video Call",
        requireApproval: true,
      });
      setMeetingId(meeting.id);
      setMeetCode(meeting.meetingCode);
    } catch (err) {
      console.error("Failed to create Orvexa Meet call:", err);
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleRemoveMeet = () => {
    setMeetingId(null);
    setMeetCode(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      const startDateTime = isAllDay
        ? new Date(`${startDate}T00:00:00.000Z`)
        : new Date(`${startDate}T${startTime}:00`);

      const endDateTime = isAllDay
        ? new Date(`${endDate}T23:59:59.999Z`)
        : new Date(`${endDate}T${endTime}:00`);

      const finalLocation = meetingCode
        ? location.trim() || `${window.location.origin}/meet/${meetingCode}`
        : location.trim() || undefined;

      const attachmentsPayload = selectedDriveFiles.map((f) => ({
        fileId: f.id,
        assetId: f.asset.id,
        title: f.name,
        mimeType: f.asset.mimeType,
        sizeBytes: f.asset.bytes,
      }));

      await createEvent({
        title: title.trim(),
        description: description.trim() || undefined,
        location: finalLocation,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        isAllDay,
        calendarId: selectedCalendarId || undefined,
        color,
        recurrenceRule: recurrenceRule || null,
        meetingId: meetingId || undefined,
        reminders: reminders.map((m) => ({ minutesBefore: m })),
        attachments:
          attachmentsPayload.length > 0 ? attachmentsPayload : undefined,
      });

      closeCreateModal();
    } catch (err) {
      console.error("Failed to create event:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass =
    "px-3 py-1.5 rounded-xl border border-[#dadce0] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6] text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa] transition-colors";

  return (
    <div
      className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] select-none"
      onClick={closeCreateModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Event"
        className="w-full max-w-lg bg-white dark:bg-[#1e1f20] rounded-[28px] shadow-2xl border border-[#e1e3e1] dark:border-[#303134] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eceef2] dark:border-[#303134]">
          <span className="text-xs font-semibold text-[#5e5e5e] dark:text-[#9aa0a6] uppercase tracking-wider">
            Create Event
          </span>
          <button
            type="button"
            onClick={closeCreateModal}
            aria-label="Close modal"
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[75vh] overflow-y-auto"
        >
          {/* Title Input */}
          <input
            type="text"
            placeholder="Add title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            className="w-full text-2xl font-normal text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6] bg-transparent border-b border-[#dadce0] dark:border-[#3c4043] pb-2 focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa] transition-colors"
          />

          {/* Date, Time & All Day */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
              <Clock
                size={18}
                className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
              />
              <div className="flex flex-wrap items-center gap-2 text-sm flex-1">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate < e.target.value) setEndDate(e.target.value);
                  }}
                  className={fieldClass}
                />

                {!isAllDay && (
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className={fieldClass}
                  />
                )}

                <span className="text-[#5e5e5e] dark:text-[#9aa0a6]">–</span>

                {!isAllDay && (
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className={fieldClass}
                  />
                )}

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>

            {/* All Day Checkbox */}
            <div className="pl-7">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#444746] dark:text-[#c4c7c5] select-none">
                <input
                  type="checkbox"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0b57d0] dark:accent-[#a8c7fa] cursor-pointer"
                />
                <span>All day</span>
              </label>
            </div>
          </div>

          {/* Recurrence Selector */}
          <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
            <Repeat
              size={18}
              className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
            />
            <select
              value={recurrenceRule}
              onChange={(e) => setRecurrenceRule(e.target.value)}
              className={cn(fieldClass, "flex-1 cursor-pointer")}
            >
              <option value="">Does not repeat</option>
              <option value="FREQ=DAILY;INTERVAL=1">Daily</option>
              <option value="FREQ=WEEKLY;INTERVAL=1">Weekly</option>
              <option value="FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR">
                Every weekday (Monday to Friday)
              </option>
              <option value="FREQ=MONTHLY;INTERVAL=1">Monthly</option>
              <option value="FREQ=YEARLY;INTERVAL=1">Annually</option>
            </select>
          </div>

          {/* Orvexa Meet Video Conferencing */}
          {!meetingCode ? (
            <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
              <Video
                size={18}
                className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
              />
              <button
                type="button"
                onClick={handleAddMeet}
                disabled={isCreatingMeet}
                className="px-4 py-2 bg-[#edf2fc] hover:bg-[#d3e3fd] dark:bg-[#004a77]/40 dark:hover:bg-[#004a77]/60 text-[#0b57d0] dark:text-[#c2e7ff] rounded-full text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer border border-[#d3e3fd] dark:border-[#004a77] disabled:opacity-60"
              >
                <Video size={15} />
                <span>
                  {isCreatingMeet
                    ? "Adding Orvexa Meet..."
                    : "Add Orvexa Meet video conferencing"}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
              <Video
                size={18}
                className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
              />
              <div className="flex-1 flex items-center justify-between px-3.5 py-2.5 bg-[#f2f6fc] dark:bg-[#004a77]/25 rounded-2xl border border-[#d3e3fd] dark:border-[#004a77]/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0">
                    <Video size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] flex items-center gap-2">
                      <span>Join with Orvexa Meet</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#0b57d0] dark:text-[#a8c7fa] truncate">
                      {window.location.origin}/meet/{meetingCode}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/meet/${meetingCode}`,
                      );
                      setMeetCopied(true);
                      setTimeout(() => setMeetCopied(false), 2000);
                    }}
                    title="Copy meeting link"
                    aria-label="Copy meeting link"
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#0b57d0] dark:text-[#a8c7fa] transition-colors cursor-pointer"
                  >
                    {meetCopied ? (
                      <Check size={14} className="text-[#137333] dark:text-[#81c995]" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveMeet}
                    title="Remove Orvexa Meet"
                    aria-label="Remove Orvexa Meet"
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#5e5e5e] hover:text-[#1f1f1f] dark:text-[#9aa0a6] dark:hover:text-[#e3e3e3] transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Location Input */}
          <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
            <MapPin
              size={18}
              className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
            />
            <input
              type="text"
              placeholder="Add location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={cn(fieldClass, "flex-1")}
            />
          </div>

          {/* Description Textarea */}
          <div className="flex items-start gap-3 text-[#444746] dark:text-[#c4c7c5]">
            <AlignLeft
              size={18}
              className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0 mt-2"
            />
            <textarea
              placeholder="Add description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={cn(fieldClass, "flex-1 py-2 resize-none")}
            />
          </div>

          {/* Drive Attachments Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[#444746] dark:text-[#c4c7c5]">
              <div className="flex items-center gap-3">
                <Paperclip
                  size={18}
                  className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
                />
                <span className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                  Attachments
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsDrivePickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:bg-[#edf2fc] dark:hover:bg-[#004a77]/30 border border-[#dadce0] dark:border-[#3c4043] transition-colors cursor-pointer"
              >
                <HardDrive size={14} />
                <span>Add from Drive</span>
              </button>
            </div>

            {selectedDriveFiles.length > 0 && (
              <div className="pl-7 flex flex-wrap gap-2">
                {selectedDriveFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 bg-[#f2f6fc] dark:bg-[#282a2c] rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] text-xs text-[#1f1f1f] dark:text-[#e3e3e3] shadow-2xs"
                  >
                    <HardDrive
                      size={13}
                      className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
                    />
                    <span
                      className="font-medium truncate max-w-44"
                      title={f.name}
                    >
                      {f.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDriveFile(f.id)}
                      aria-label={`Remove ${f.name}`}
                      className="text-[#5e5e5e] hover:text-[#d93025] dark:text-[#9aa0a6] dark:hover:text-[#f28b82] cursor-pointer ml-1"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Target Calendar Selector */}
          <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
            <CalendarIcon
              size={18}
              className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
            />
            <select
              value={selectedCalendarId}
              onChange={(e) => setSelectedCalendarId(e.target.value)}
              className={cn(fieldClass, "flex-1 cursor-pointer")}
            >
              {calendars
                .filter((c) => c.systemType !== "HOLIDAYS")
                .map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Color Picker Palette */}
          <div className="pl-7 space-y-2">
            <span className="text-xs font-medium text-[#5e5e5e] dark:text-[#9aa0a6]">
              Event Color
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_PALETTE.map((pal) => (
                <button
                  key={pal.value}
                  type="button"
                  onClick={() => setColor(pal.value)}
                  style={{ backgroundColor: pal.value }}
                  aria-label={`Select color ${pal.name}`}
                  className={cn(
                    "w-6 h-6 rounded-full transition-transform cursor-pointer",
                    color === pal.value
                      ? "ring-2 ring-offset-2 ring-[#0b57d0] dark:ring-[#a8c7fa] dark:ring-offset-[#1e1f20] scale-110"
                      : "hover:scale-105",
                  )}
                  title={pal.name}
                />
              ))}
            </div>
          </div>

          {/* Reminder */}
          <div className="flex items-center gap-3 text-[#444746] dark:text-[#c4c7c5]">
            <Bell
              size={18}
              className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
            />
            <select
              value={reminders[0] || 15}
              onChange={(e) => setReminders([parseInt(e.target.value, 10)])}
              className={cn(fieldClass, "flex-1 cursor-pointer")}
            >
              <option value={10}>10 minutes before</option>
              <option value={15}>15 minutes before</option>
              <option value={30}>30 minutes before</option>
              <option value={60}>1 hour before</option>
              <option value={1440}>1 day before</option>
            </select>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#eceef2] dark:border-[#303134]">
            <button
              type="button"
              onClick={closeCreateModal}
              className="px-4 py-2 text-sm font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 rounded-full cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="px-6 py-2 text-sm font-medium text-white dark:text-[#041e49] bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] disabled:opacity-50 disabled:cursor-not-allowed rounded-full cursor-pointer shadow-xs transition-all"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      {/* Drive File Picker Modal */}
      <DrivePickerModal
        isOpen={isDrivePickerOpen}
        onClose={() => setIsDrivePickerOpen(false)}
        onSelect={(files) => handleDrivePickerSelect(files)}
        allowMultiple={true}
        title="Attach from Drive"
      />
    </div>
  );
};

export default CreateEventModal;
