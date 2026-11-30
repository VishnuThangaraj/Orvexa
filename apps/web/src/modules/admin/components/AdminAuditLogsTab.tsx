import React, { useState } from "react";
import { ChevronDown, ChevronRight, Loader2, Search } from "lucide-react";
import { useAdminAuditLogs } from "../hooks/use-admin.hooks";
import { formatDateTime } from "../utils/admin.utils";
import { AdminSelect } from "./AdminSelect";

export const AdminAuditLogsTab: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [statusCode, setStatusCode] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const parsedStatus =
    statusCode && /^\d{3}$/.test(statusCode) ? Number(statusCode) : undefined;

  const { data, isLoading, isError } = useAdminAuditLogs({
    page,
    limit: 25,
    search: search.trim() || undefined,
    action: action || undefined,
    statusCode: parsedStatus,
  });

  const logs = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      {/* Filters */}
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
            placeholder="Search user, entity, or IP..."
            className="w-full rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
          />
        </div>

        <AdminSelect
          ariaLabel="Filter by HTTP method"
          value={action}
          onChange={(val) => {
            setAction(val);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Methods" },
            { value: "GET", label: "GET" },
            { value: "POST", label: "POST" },
            { value: "PATCH", label: "PATCH" },
            { value: "PUT", label: "PUT" },
            { value: "DELETE", label: "DELETE" },
          ]}
        />

        <input
          type="text"
          value={statusCode}
          maxLength={3}
          onChange={(e) => {
            setStatusCode(e.target.value.replace(/\D/g, ""));
            setPage(1);
          }}
          placeholder="Status (e.g. 200)"
          className="w-36 rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-14 text-sm text-[#444746] dark:text-[#c4c7c5] gap-2.5">
            <Loader2
              size={18}
              className="animate-spin text-[#0b57d0] dark:text-[#a8c7fa]"
            />
            <span>Loading audit logs...</span>
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-red-600 dark:text-red-400">
            Failed to load audit logs.
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#444746] dark:text-[#c4c7c5]">
            No audit logs match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e0e3e7] dark:border-[#3c4043] text-[11px] uppercase tracking-wider text-[#444746] dark:text-[#c4c7c5] bg-[#f8fafd] dark:bg-[#131314]/50">
                  <th className="py-3 px-4 font-medium w-8" />
                  <th className="py-3 px-4 font-medium">Timestamp</th>
                  <th className="py-3 px-4 font-medium">Actor</th>
                  <th className="py-3 px-4 font-medium">Action</th>
                  <th className="py-3 px-4 font-medium">Endpoint / Entity</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e3e7] dark:divide-[#3c4043] text-sm">
                {logs.map((log) => {
                  const isExpanded = expandedId === log.id;
                  const details = log.details as
                    | { endpoint?: string; statusCode?: number }
                    | null;
                  const code = details?.statusCode;
                  const endpoint = details?.endpoint || log.entityType;

                  return (
                    <React.Fragment key={log.id}>
                      <tr
                        onClick={() =>
                          setExpandedId(isExpanded ? null : log.id)
                        }
                        className="cursor-pointer hover:bg-[#f8fafd] dark:hover:bg-white/[0.02]"
                      >
                        <td className="py-3 px-4 text-[#444746] dark:text-[#c4c7c5]">
                          {isExpanded ? (
                            <ChevronDown size={15} />
                          ) : (
                            <ChevronRight size={15} />
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5] whitespace-nowrap">
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          {log.user ? (
                            <div>
                              <div className="text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                                {log.user.fullName}
                              </div>
                              <div className="text-[11px] text-[#444746] dark:text-[#c4c7c5]">
                                @{log.user.username}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                              Anonymous
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-white/10 text-[#1f1f1f] dark:text-[#e3e3e3]">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-[#1f1f1f] dark:text-[#e3e3e3] max-w-xs truncate">
                          {endpoint}
                        </td>
                        <td className="py-3 px-4">
                          {code !== undefined ? (
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                code >= 500
                                  ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                                  : code >= 400
                                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                              }`}
                            >
                              {code}
                            </span>
                          ) : (
                            <span className="text-xs text-[#444746]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-[#444746] dark:text-[#c4c7c5]">
                          {log.ipAddress || "—"}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-[#f8fafd] dark:bg-[#131314]/60">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="space-y-2 text-xs">
                              <div className="text-[#444746] dark:text-[#c4c7c5]">
                                <span className="font-medium">User-Agent:</span>{" "}
                                {log.userAgent || "N/A"}
                              </div>
                              <pre className="p-3 rounded-xl bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#3c4043] overflow-x-auto text-[11px] font-mono text-[#1f1f1f] dark:text-[#e3e3e3]">
                                {JSON.stringify(log.details, null, 2)}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e0e3e7] dark:border-[#3c4043] text-xs text-[#444746] dark:text-[#c4c7c5]">
            <span>
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} entries)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-[#c4c7c5] dark:border-[#444746] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-[#c4c7c5] dark:border-[#444746] disabled:opacity-40"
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
