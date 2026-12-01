import React, { useEffect, useRef, useState } from "react";
import {
  Participant,
  LocalParticipant,
  RemoteParticipant,
  Track,
} from "livekit-client";
import { ParticipantTile } from "./ParticipantTile";
import {
  computeMeetGridLayout,
  chunkTilesIntoRows,
} from "../utils/meetGridLayout";
import type { ReactionItem, HandRaiseItem } from "../hooks/useMeetingRoom";
import type { FallbackParticipantTileData } from "../types/meet.types";

export type MeetLayoutMode = "tiled" | "spotlight" | "sidebar";

interface MeetingRoomCanvasProps {
  layoutMode: MeetLayoutMode;
  localParticipant: LocalParticipant | null;
  remoteParticipants: RemoteParticipant[];
  activeSpeakers: Participant[];
  pinnedParticipantId: string | null;
  onTogglePin: (id: string) => void;
  raisedHands: HandRaiseItem[];
  reactions: ReactionItem[];
  fallbackStream?: MediaStream | null;
  fallbackUser?: { fullName?: string; email?: string } | null;
  localFallbackTile?: FallbackParticipantTileData | null;
  remoteFallbackPeers?: FallbackParticipantTileData[];
}

interface CanvasParticipantItem {
  participant: Participant | null;
  fallbackPeer: FallbackParticipantTileData | null;
  isLocal: boolean;
  identity: string;
}

export const MeetingRoomCanvas: React.FC<MeetingRoomCanvasProps> = ({
  layoutMode,
  localParticipant,
  remoteParticipants,
  activeSpeakers,
  pinnedParticipantId,
  onTogglePin,
  raisedHands,
  reactions,
  fallbackStream,
  fallbackUser,
  localFallbackTile,
  remoteFallbackPeers = [],
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateSize = (width: number, height: number) => {
      const nextW = Math.floor(width);
      const nextH = Math.floor(height);
      setStageSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH },
      );
    };

    updateSize(el.clientWidth, el.clientHeight);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        updateSize(entry.contentRect.width, entry.contentRect.height);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Combine all participants: local + remotes (LiveKit or WebRTC P2P fallback)
  const allParticipants: CanvasParticipantItem[] = [];

  if (localParticipant) {
    allParticipants.push({
      participant: localParticipant,
      fallbackPeer: null,
      isLocal: true,
      identity: localParticipant.identity,
    });
  } else {
    allParticipants.push({
      participant: null,
      fallbackPeer: localFallbackTile || null,
      isLocal: true,
      identity: localFallbackTile?.id || "local-user",
    });
  }

  if (remoteParticipants.length > 0) {
    remoteParticipants.forEach((p) => {
      allParticipants.push({
        participant: p,
        fallbackPeer: null,
        isLocal: false,
        identity: p.identity,
      });
    });
  } else {
    remoteFallbackPeers.forEach((fp) => {
      allParticipants.push({
        participant: null,
        fallbackPeer: fp,
        isLocal: false,
        identity: fp.id,
      });
    });
  }

  const totalCount = allParticipants.length;

  const isItemScreenSharing = (item: CanvasParticipantItem) =>
    Boolean(item.participant?.getTrackPublication?.(Track.Source.ScreenShare)?.track) ||
    Boolean(item.fallbackPeer?.isScreenSharing);

  // Determine spotlight target (pinned, active screen share, primary speaker, first remote, or local)
  const spotlightTarget =
    allParticipants.find((p) => p.identity === pinnedParticipantId) ||
    allParticipants.find((p) => isItemScreenSharing(p)) ||
    allParticipants.find((p) =>
      activeSpeakers.some((s) => s.identity === p.identity),
    ) ||
    allParticipants.find((p) => !p.isLocal) ||
    allParticipants[0];

  const sidebarOthers = allParticipants.filter(
    (p) => p.identity !== spotlightTarget?.identity,
  );

  const isHandRaised = (identity: string) =>
    raisedHands.some((h) => h.participantId === identity);

  const renderTile = (item: CanvasParticipantItem) => (
    <ParticipantTile
      participant={item.participant}
      fallbackPeer={item.fallbackPeer}
      isLocal={item.isLocal}
      isPinned={pinnedParticipantId === item.identity}
      onTogglePin={onTogglePin}
      isHandRaised={isHandRaised(item.identity)}
      fallbackStream={item.isLocal ? fallbackStream : null}
      fallbackUser={item.isLocal ? fallbackUser : null}
    />
  );

  const hasMeasuredStage = stageSize.width > 0 && stageSize.height > 0;
  const gridGap = stageSize.width > 0 && stageSize.width < 640 ? 8 : 12;

  const tiledLayout = computeMeetGridLayout({
    width: stageSize.width,
    height: stageSize.height,
    count: totalCount,
    gap: gridGap,
  });
  const tiledRows = chunkTilesIntoRows(allParticipants, tiledLayout.cols);

  const spotlightLayout = computeMeetGridLayout({
    width: stageSize.width,
    height: stageSize.height,
    count: 1,
    gap: 0,
  });

  const isSidebarDesktop = stageSize.width >= 768;
  const sidebarStripWidth = 240;
  const sidebarStripHeight = 112;
  const sidebarMainLayout = computeMeetGridLayout({
    width:
      sidebarOthers.length > 0 && isSidebarDesktop
        ? Math.max(0, stageSize.width - sidebarStripWidth - 16)
        : stageSize.width,
    height:
      sidebarOthers.length > 0 && !isSidebarDesktop
        ? Math.max(0, stageSize.height - sidebarStripHeight - 12)
        : stageSize.height,
    count: 1,
    gap: 0,
  });

  return (
    <div className="relative flex-1 min-w-0 h-full p-3 sm:p-4 md:p-5 overflow-hidden flex items-center justify-center bg-[#202124]">
      {/* Floating Reactions Overlay (Bottom-Left) */}
      <div className="absolute bottom-4 left-6 z-30 pointer-events-none flex flex-col gap-2 max-w-xs">
        {reactions.map((r) => (
          <div
            key={r.id}
            className="flex items-center gap-2 bg-neutral-900/90 backdrop-blur-md px-3.5 py-2 rounded-full border border-neutral-700/80 shadow-2xl animate-in slide-in-from-bottom-4 duration-300"
          >
            <span className="text-2xl animate-bounce">{r.emoji}</span>
            <span className="text-xs text-neutral-200 font-medium truncate">
              {r.senderName}
            </span>
          </div>
        ))}
      </div>

      {/* Measured Stage Container */}
      <div
        ref={stageRef}
        className="w-full h-full flex items-center justify-center overflow-hidden"
      >
        {/* Mode 1: Spotlight */}
        {layoutMode === "spotlight" && spotlightTarget && (
          <div className="w-full h-full flex items-center justify-center">
            <div
              style={
                hasMeasuredStage && spotlightLayout.tileWidth > 0
                  ? {
                      width: `${spotlightLayout.tileWidth}px`,
                      height: `${spotlightLayout.tileHeight}px`,
                    }
                  : undefined
              }
              className={
                hasMeasuredStage && spotlightLayout.tileWidth > 0
                  ? "shrink-0"
                  : "w-full max-w-5xl aspect-video"
              }
            >
              {renderTile(spotlightTarget)}
            </div>
          </div>
        )}

        {/* Mode 2: Sidebar */}
        {layoutMode === "sidebar" && spotlightTarget && (
          <div className="w-full h-full flex flex-col md:flex-row gap-3 md:gap-4 items-center justify-center">
            {/* Main Stage */}
            <div className="flex-1 min-w-0 min-h-0 w-full h-full flex items-center justify-center">
              <div
                style={
                  hasMeasuredStage && sidebarMainLayout.tileWidth > 0
                    ? {
                        width: `${sidebarMainLayout.tileWidth}px`,
                        height: `${sidebarMainLayout.tileHeight}px`,
                      }
                    : undefined
                }
                className={
                  hasMeasuredStage && sidebarMainLayout.tileWidth > 0
                    ? "shrink-0"
                    : "w-full max-w-5xl aspect-video"
                }
              >
                {renderTile(spotlightTarget)}
              </div>
            </div>

            {/* Right / Bottom Thumbnail Strip */}
            {sidebarOthers.length > 0 && (
              <div className="w-full md:w-60 h-28 md:h-full overflow-x-auto md:overflow-x-hidden md:overflow-y-auto flex flex-row md:flex-col gap-2.5 md:gap-3 shrink-0 items-center md:items-stretch justify-start">
                {sidebarOthers.map((item) => (
                  <div
                    key={item.identity}
                    className="aspect-video h-full md:h-auto md:w-full shrink-0"
                  >
                    {renderTile(item)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mode 3: Tiled Grid (Stage-Aware Centered Rows) */}
        {layoutMode === "tiled" && (
          <div
            className={`w-full h-full flex flex-col items-center ${
              tiledLayout.isScrollable
                ? "justify-start overflow-y-auto py-1"
                : "justify-center overflow-hidden"
            }`}
            style={{ gap: `${gridGap}px` }}
          >
            {hasMeasuredStage && tiledLayout.tileWidth > 0 ? (
              tiledRows.map((row, rowIndex) => (
                <div
                  key={`row-${rowIndex}`}
                  className="flex items-center justify-center shrink-0"
                  style={{ gap: `${gridGap}px` }}
                >
                  {row.map((item) => (
                    <div
                      key={item.identity}
                      style={{
                        width: `${tiledLayout.tileWidth}px`,
                        height: `${tiledLayout.tileHeight}px`,
                      }}
                      className="shrink-0"
                    >
                      {renderTile(item)}
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <div className="w-full max-w-4xl aspect-video">
                {allParticipants[0] && renderTile(allParticipants[0])}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingRoomCanvas;
