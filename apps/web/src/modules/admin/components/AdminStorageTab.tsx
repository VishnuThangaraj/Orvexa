import React, { useState } from "react";
import {
  FileText,
  Film,
  HardDrive,
  Image,
  Loader2,
  Search,
} from "lucide-react";
import { useAdminStorage } from "../hooks/use-admin.hooks";
import { formatBytes, formatDateTime } from "../utils/admin.utils";
import { AdminSelect } from "./AdminSelect";
import { DonutChart } from "./AdminCharts";

const TYPE_COLORS: Record<string, string> = {
  IMAGE: "#1a73e8",
  VIDEO: "#8430ce",
  RAW: "#1e8e3e",
};

export const AdminStorageTab: React.FC = () => {
  const [page, setPage] = useState(1);
  const [resourceType, setResourceType] = useState<
    "ALL" | "IMAGE" | "VIDEO" | "RAW"
  >("ALL");
  const [sortBy, setSortBy] = useState<"bytes" | "createdAt">("bytes");
  const [search, setSearch] = useState("");

  const { data, isLoading, isError } = useAdminStorage({
    page,
    limit: 15,
    resourceType,
    sortBy,
    search: search.trim() || undefined,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-[#444746] dark:text-[#c4c7c5] gap-2.5">
        <Loader2
          size={18}
          className="animate-spin text-[#0b57d0] dark:text-[#a8c7fa]"
        />
        <span>Loading storage analytics...</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-8 text-center text-sm text-red-600 dark:text-red-400">
        Failed to load storage overview.
      </div>
    );
  }

  const { summary, topConsumers, assets } = data;
  const pagination = assets.pagination;

  const iconForType = (type: string) => {
    if (type === "IMAGE") return Image;
    if (type === "VIDEO") return Film;
    return FileText;
  };

  const donutSegments = summary.byResourceType.map((bucket) => ({
    label: bucket.resourceType,
    value: bucket.bytes,
    sublabel: formatBytes(bucket.bytes),
    color: TYPE_COLORS[bucket.resourceType] || "#5f6368",
  }));

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-5">
          <div className="flex items-center justify-between text-xs text-[#444746] dark:text-[#c4c7c5]">
            <span>Total Storage Used</span>
            <HardDrive size={16} />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]">
            {formatBytes(summary.totalBytes)}
          </p>
          <p className="mt-1 text-xs text-[#444746] dark:text-[#c4c7c5]">
            {summary.totalAssets.toLocaleString()} active assets
          </p>
        </div>

        {summary.byResourceType.map((bucket) => {
          const Icon = iconForType(bucket.resourceType);
          return (
            <div
              key={bucket.resourceType}
              className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-5"
            >
              <div className="flex items-center justify-between text-xs text-[#444746] dark:text-[#c4c7c5]">
                <span>{bucket.resourceType} Assets</span>
                <Icon size={16} />
              </div>
              <p className="mt-2 text-2xl font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]">
                {formatBytes(bucket.bytes)}
              </p>
              <p className="mt-1 text-xs text-[#444746] dark:text-[#c4c7c5]">
                {bucket.count.toLocaleString()} file(s)
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts & Top Consumers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6 space-y-4">
          <div>
            <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Storage by File Type
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              Share of total workspace storage across media and documents
            </p>
          </div>
          <DonutChart
            segments={donutSegments}
            centerValue={formatBytes(summary.totalBytes)}
            centerLabel="Used"
          />
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6">
          <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3] mb-1">
            Top Storage Consumers
          </h2>
          <p className="text-xs text-[#444746] dark:text-[#c4c7c5] mb-4">
            Members using the most workspace storage
          </p>
          {topConsumers.length === 0 ? (
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              No uploaded assets recorded yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {topConsumers.map((consumer) => {
                const pct =
                  summary.totalBytes > 0
                    ? Math.max(
                        3,
                        Math.round((consumer.bytes / summary.totalBytes) * 100),
                      )
                    : 0;
                return (
                  <div key={consumer.userId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                        {consumer.fullName}{" "}
                        <span className="text-[#444746] dark:text-[#c4c7c5]">
                          (@{consumer.username})
                        </span>
                      </span>
                      <span className="text-[#444746] dark:text-[#c4c7c5]">
                        {formatBytes(consumer.bytes)} · {consumer.assetCount}{" "}
                        asset(s)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#edf2fa] dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Assets Filter Toolbar */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444746] dark:text-[#c4c7c5]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search filename or MIME type..."
            className="w-full rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
          />
        </div>

        <AdminSelect
          ariaLabel="Filter by resource type"
          value={resourceType}
          onChange={(val) => {
            setResourceType(val);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All Types" },
            { value: "IMAGE", label: "Images" },
            { value: "VIDEO", label: "Videos" },
            { value: "RAW", label: "Raw / Documents" },
          ]}
        />

        <AdminSelect
          ariaLabel="Sort assets"
          value={sortBy}
          onChange={(val) => {
            setSortBy(val);
            setPage(1);
          }}
          options={[
            { value: "bytes", label: "Largest First" },
            { value: "createdAt", label: "Newest First" },
          ]}
        />
      </div>

      {/* Assets Table */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] overflow-hidden">
        {assets.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#444746] dark:text-[#c4c7c5]">
            No file assets match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e1e3e1] dark:border-[#333537] text-[11px] uppercase tracking-wider text-[#444746] dark:text-[#c4c7c5] bg-[#f8fafd] dark:bg-[#131314]/50">
                  <th className="py-3.5 px-4 font-medium">File</th>
                  <th className="py-3.5 px-4 font-medium">Type</th>
                  <th className="py-3.5 px-4 font-medium">Backend</th>
                  <th className="py-3.5 px-4 font-medium">Size</th>
                  <th className="py-3.5 px-4 font-medium">Uploader</th>
                  <th className="py-3.5 px-4 font-medium">Uploaded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e1] dark:divide-[#333537] text-sm">
                {assets.items.map((asset) => (
                  <tr
                    key={asset.id}
                    className="hover:bg-[#f8fafd] dark:hover:bg-white/[0.02]"
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3] max-w-xs truncate">
                        {asset.originalFilename}
                      </div>
                      <div className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                        {asset.mimeType}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">
                      {asset.resourceType}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5]">
                      {asset.storageBackend}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                      {formatBytes(asset.bytes)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5]">
                      {asset.uploader ? `@${asset.uploader.username}` : "System"}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5] whitespace-nowrap">
                      {formatDateTime(asset.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e1e3e1] dark:border-[#333537] text-xs text-[#444746] dark:text-[#c4c7c5]">
            <span>
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} assets)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-1.5 rounded-full border border-[#e1e3e1] dark:border-[#3c4043] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-1.5 rounded-full border border-[#e1e3e1] dark:border-[#3c4043] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
