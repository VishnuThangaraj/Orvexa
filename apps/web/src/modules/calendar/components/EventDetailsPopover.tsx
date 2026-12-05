import React, { useState } from "react";
import {
  X,
  Pencil,
  Trash2,
  Clock,
  MapPin,
  AlignLeft,
  Calendar as CalendarIcon,
  Users,
  Repeat,
  Video,
  Copy,
  Check,
  Paperclip,
  HardDrive,
  ExternalLink,
} from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import { parseDateKeyToLocal, toUtcDateKey } from "../utils/date.utils";
import type { InvitationStatus } from "../types/calendar.types";
import RecurringActionModal from "./RecurringActionModal";
import { cn } from "@/lib/utils";

export const EventDetailsPopover: React.FC = () => {
  const {
    selectedEvent,
    setSelectedEvent,
    openCreateModal,
    deleteEvent,
    rsvpEvent,
  } = useCalendarStore();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [meetCopied, setMeetCopied] = useState(false);

  if (!selectedEvent) return null;

  const meetCode =
    selectedEvent.meeting?.meetingCode ||
    (selectedEvent.location && selectedEvent.location.includes("/meet/")
      ? selectedEvent.location.split("/meet/")[1].split("?")[0].trim()
      : null);
  const meetUrl = meetCode
    ? `${window.location.origin}/meet/${meetCode}`
    : selectedEvent.location && selectedEvent.location.includes("/meet/")
      ? selectedEvent.location
      : null;

  const isHoliday =
    selectedEvent.eventType === "HOLIDAY" ||
    selectedEvent.calendar?.systemType === "HOLIDAYS";
  const eventColor = isHoliday
    ? "#0b8043"
    : selectedEvent.color || selectedEvent.calendar?.color || "#039be5";

  const startDate = selectedEvent.isAllDay
    ? parseDateKeyToLocal(toUtcDateKey(selectedEvent.startTime))
    : new Date(selectedEvent.startTime);
  const endDate = selectedEvent.isAllDay
    ? parseDateKeyToLocal(toUtcDateKey(selectedEvent.endTime))
    : new Date(selectedEvent.endTime);

  const dateStr = startDate.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const timeStr = selectedEvent.isAllDay
    ? "All day"
    : `${startDate.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })} – ${endDate.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })}`;

  const isRecurring = Boolean(
    selectedEvent.recurrenceRule || selectedEvent.isRecurringInstance,
  );

  const handleEditClick = () => {
    const eventToEdit = selectedEvent;
    setSelectedEvent(null);
    openCreateModal({
      title: eventToEdit.title,
      description: eventToEdit.description,
      startTime: eventToEdit.startTime,
      endTime: eventToEdit.endTime,
      isAllDay: eventToEdit.isAllDay,
      location: eventToEdit.location,
      color: eventToEdit.color,
      calendarId: eventToEdit.calendarId,
      eventType: eventToEdit.eventType,
      visibility: eventToEdit.visibility,
      recurrenceRule: eventToEdit.recurrenceRule,
      meetingId: eventToEdit.meetingId,
    });
  };

  const handleDeleteConfirm = async (mode: "SINGLE" | "ALL") => {
    setIsDeleteModalOpen(false);
    const idToDelete = selectedEvent.masterEventId || selectedEvent.id;
    await deleteEvent(idToDelete, {
      recurrenceMode: mode,
      targetInstanceDate: selectedEvent.startTime,
    });
  };

  const handleDeleteClick = async () => {
    if (isRecurring) {
      setIsDeleteModalOpen(true);
    } else {
      await deleteEvent(selectedEvent.id);
    }
  };

  const handleRsvp = async (status: InvitationStatus) => {
    await rsvpEvent(selectedEvent.masterEventId || selectedEvent.id, status);
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-40 flex items-center justify-center p-4 backdrop-blur-[1px] select-none"
        onClick={() => setSelectedEvent(null)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.title}
          className="w-full max-w-md bg-white dark:bg-[#1e1f20] rounded-[24px] shadow-2xl border border-[#e1e3e1] dark:border-[#303134] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Action Icons */}
          <div className="flex items-center justify-end gap-1 px-3 py-2 bg-[#f8fafd] dark:bg-[#282a2c] border-b border-[#eceef2] dark:border-[#303134]">
            {!isHoliday && (
              <>
                <button
                  type="button"
                  onClick={handleEditClick}
                  aria-label="Edit event"
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
                  title="Edit event"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  aria-label="Delete event"
                  className="p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/40 text-[#444746] hover:text-[#d93025] dark:text-[#c4c7c5] dark:hover:text-[#f28b82] transition-colors cursor-pointer"
                  title="Delete event"
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close event details"
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Event Content */}
          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* Title with Colored Identifier */}
            <div className="flex items-start gap-3">
              <div
                className="w-4 h-4 rounded-md mt-1 shrink-0"
                style={{ backgroundColor: eventColor }}
              />
              <div>
                <h2 className="text-xl font-normal text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">
                  {selectedEvent.title}
                </h2>
                <div className="flex items-center gap-2 text-xs text-[#5e5e5e] dark:text-[#9aa0a6] mt-1">
                  <Clock size={13} className="shrink-0" />
                  <span>
                    {dateStr} • {timeStr}
                  </span>
                </div>
                {isRecurring && (
                  <div className="flex items-center gap-1.5 text-xs text-[#0b57d0] dark:text-[#a8c7fa] mt-1">
                    <Repeat size={12} />
                    <span>
                      Repeats ({selectedEvent.recurrenceRule || "Series"})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Orvexa Meet Video Conference Card */}
            {meetUrl && (
              <div className="bg-[#f2f6fc] dark:bg-[#004a77]/25 border border-[#d3e3fd] dark:border-[#004a77]/60 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <a
                    href={meetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-4 bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] text-white dark:text-[#041e49] rounded-full text-xs font-medium flex items-center justify-center gap-2 transition-colors shadow-2xs"
                  >
                    <Video size={15} />
                    <span>Join with Orvexa Meet</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(meetUrl);
                      setMeetCopied(true);
                      setTimeout(() => setMeetCopied(false), 2000);
                    }}
                    className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#0b57d0] dark:text-[#a8c7fa] transition-colors cursor-pointer"
                    title="Copy joining info"
                    aria-label="Copy joining info"
                  >
                    {meetCopied ? (
                      <Check
                        size={16}
                        className="text-[#137333] dark:text-[#81c995]"
                      />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-[#0b57d0] dark:text-[#a8c7fa] text-center truncate">
                  {meetUrl}
                </p>
              </div>
            )}

            {/* Location */}
            {selectedEvent.location && (
              <div className="flex items-start gap-3 text-sm text-[#444746] dark:text-[#c4c7c5]">
                <MapPin
                  size={18}
                  className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0 mt-0.5"
                />
                <span>{selectedEvent.location}</span>
              </div>
            )}

            {/* Description */}
            {selectedEvent.description && (
              <div className="flex items-start gap-3 text-sm text-[#444746] dark:text-[#c4c7c5]">
                <AlignLeft
                  size={18}
                  className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0 mt-0.5"
                />
                <p className="whitespace-pre-line leading-relaxed">
                  {selectedEvent.description}
                </p>
              </div>
            )}

            {/* Drive Attachments */}
            {selectedEvent.attachments &&
              selectedEvent.attachments.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#eceef2] dark:border-[#303134]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5e5e5e] dark:text-[#9aa0a6] uppercase tracking-wider">
                    <Paperclip size={14} />
                    <span>
                      Attachments ({selectedEvent.attachments.length})
                    </span>
                  </div>
                  <div className="space-y-1.5 pl-6">
                    {selectedEvent.attachments.map((att) => {
                      const targetUrl = att.fileId
                        ? `/drive?preview=${att.fileId}`
                        : att.fileUrl || "#";
                      return (
                        <div
                          key={att.id}
                          className="flex items-center justify-between gap-2 p-2 bg-[#f8fafd] dark:bg-[#282a2c] rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <HardDrive
                              size={15}
                              className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
                            />
                            <span
                              className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate"
                              title={att.title}
                            >
                              {att.title}
                            </span>
                          </div>
                          <a
                            href={targetUrl}
                            target={att.fileId ? "_self" : "_blank"}
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] font-medium transition-colors cursor-pointer shrink-0"
                          >
                            <span>Open</span>
                            <ExternalLink size={11} />
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* Calendar */}
            <div className="flex items-center gap-3 text-sm text-[#444746] dark:text-[#c4c7c5]">
              <CalendarIcon
                size={18}
                className="text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0"
              />
              <span>{selectedEvent.calendar?.name || "Calendar"}</span>
            </div>

            {/* Guests / Participants */}
            {selectedEvent.participants &&
              selectedEvent.participants.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#eceef2] dark:border-[#303134]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5e5e5e] dark:text-[#9aa0a6] uppercase tracking-wider">
                    <Users size={14} />
                    <span>Guests ({selectedEvent.participants.length})</span>
                  </div>
                  <div className="space-y-1.5 pl-6">
                    {selectedEvent.participants.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs text-[#1f1f1f] dark:text-[#e3e3e3]"
                      >
                        <span className="truncate">
                          {p.user.fullName || p.user.email}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-medium px-2 py-0.5 rounded-full",
                            p.responseStatus === "ACCEPTED"
                              ? "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                              : p.responseStatus === "DECLINED"
                                ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                                : "bg-[#f2f6fc] text-[#444746] dark:bg-[#282a2c] dark:text-[#c4c7c5]",
                          )}
                        >
                          {p.responseStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {/* RSVP Response Bar */}
          {!isHoliday && (
            <div className="px-5 py-3 bg-[#f8fafd] dark:bg-[#282a2c] border-t border-[#eceef2] dark:border-[#303134] flex items-center justify-between">
              <span className="text-xs font-medium text-[#5e5e5e] dark:text-[#9aa0a6]">
                Going?
              </span>
              <div className="flex items-center gap-1.5">
                {(
                  ["ACCEPTED", "DECLINED", "TENTATIVE"] as InvitationStatus[]
                ).map((status) => {
                  const isCurrent = selectedEvent.myResponseStatus === status;
                  const label =
                    status === "ACCEPTED"
                      ? "Yes"
                      : status === "DECLINED"
                        ? "No"
                        : "Maybe";

                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleRsvp(status)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer",
                        isCurrent
                          ? "bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs font-semibold"
                          : "bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#f2f6fc] dark:hover:bg-[#333639]",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recurring Event Delete Confirmation Modal */}
      <RecurringActionModal
        isOpen={isDeleteModalOpen}
        actionType="delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};

export default EventDetailsPopover;
