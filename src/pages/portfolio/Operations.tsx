import { useMemo, useState } from "react";

import DataTable, { type DataTableColumn } from "@/components/DataTable";
import KPICard from "@/components/KPICard";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatOperationCreatedAt,
  getPortfolioOperationSourceLabel,
  portfolioActionPriorities,
  portfolioActionTeams,
  portfolioOperationStatuses,
  usePortfolioOperations,
  type PortfolioActionPriority,
  type PortfolioActionTeam,
  type PortfolioOperation,
  type PortfolioOperationStatus,
} from "@/pages/portfolio/operationsData";

const statusBadgeClassNames: Record<PortfolioOperationStatus, string> = {
  Pending: "bg-status-warning/15 text-status-warning border-status-warning/30",
  "In Progress": "bg-status-info/15 text-status-info border-status-info/30",
  Completed: "bg-status-success/15 text-status-success border-status-success/30",
};

const priorityBadgeClassNames: Record<PortfolioActionPriority, string> = {
  Critical: "bg-status-critical/15 text-status-critical border-status-critical/30",
  High: "bg-status-warning/15 text-status-warning border-status-warning/30",
  Normal: "bg-surface-overlay text-text-token-secondary border-surface-border",
};

const Operations = () => {
  const operations = usePortfolioOperations();
  const [statusFilter, setStatusFilter] = useState<"all" | PortfolioOperationStatus>("all");
  const [teamFilter, setTeamFilter] = useState<"all" | PortfolioActionTeam>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | PortfolioActionPriority>("all");

  const summary = useMemo(() => {
    const openActions = operations.filter((operation) => operation.status !== "Completed");
    const highPriority = openActions.filter((operation) => operation.priority === "Critical" || operation.priority === "High");
    const fieldResponseNeeded = openActions.filter((operation) => operation.team === "Field Services");

    return {
      openActions: openActions.length,
      pendingCount: openActions.filter((operation) => operation.status === "Pending").length,
      inProgressCount: openActions.filter((operation) => operation.status === "In Progress").length,
      highPriority: highPriority.length,
      criticalCount: highPriority.filter((operation) => operation.priority === "Critical").length,
      fieldResponseNeeded: fieldResponseNeeded.length,
    };
  }, [operations]);

  const filteredOperations = useMemo(
    () =>
      operations
        .filter((operation) => (statusFilter === "all" ? true : operation.status === statusFilter))
        .filter((operation) => (teamFilter === "all" ? true : operation.team === teamFilter))
        .filter((operation) => (priorityFilter === "all" ? true : operation.priority === priorityFilter))
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [operations, priorityFilter, statusFilter, teamFilter],
  );

  const columns: DataTableColumn<PortfolioOperation>[] = [
    {
      key: "status",
      header: "STATUS",
      align: "center",
      render: (row) => (
        <Badge className={`${statusBadgeClassNames[row.status]} text-[0.65rem]`}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: "siteName",
      header: "SITE",
      render: (row) => <p className="font-medium text-text-token-primary">{row.siteName}</p>,
    },
    {
      key: "unitOrMeter",
      header: "UNIT / METER",
      render: (row) => <span className="text-text-token-secondary">{row.unitOrMeter || "Portfolio-level"}</span>,
    },
    {
      key: "actionType",
      header: "ACTION TYPE",
      render: (row) => <p className="text-text-token-primary">{row.actionType}</p>,
    },
    { key: "team", header: "TEAM", align: "center" },
    {
      key: "priority",
      header: "PRIORITY",
      align: "center",
      render: (row) => (
        <Badge className={`${priorityBadgeClassNames[row.priority]} text-[0.65rem]`}>
          {row.priority}
        </Badge>
      ),
    },
    { key: "preferredTiming", header: "PREFERRED TIMING", align: "center" },
    {
      key: "createdAt",
      header: "CREATED",
      align: "center",
      render: (row) => <span className="text-text-token-secondary">{formatOperationCreatedAt(row.createdAt)}</span>,
    },
    {
      key: "sourceContext",
      header: "SOURCE / ISSUE",
      align: "center",
      render: (row) => <span className="text-text-token-secondary">{getPortfolioOperationSourceLabel(row.sourceContext)}</span>,
    },
  ];

  const selectClass = "w-full sm:w-44 border-surface-border bg-surface-raised text-text-token-primary";

  return (
    <div className="space-y-section pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-0">
      <div className="space-y-2.5">
        <PortfolioBillingCycleContext />
        <p className="text-small text-text-token-disabled">Portfolio / Action Response Centre</p>
        <h2 className="text-heading">Action Response Centre</h2>
        <p className="text-small leading-6 text-text-token-secondary">
          Centralised view of portfolio actions, escalations, and operational responses.
        </p>
        <p className="text-xs text-text-token-disabled">
          Action queue aligned to the selected billing scope.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-component md:grid-cols-3">
        <KPICard
          label="Open Actions"
          value={summary.openActions.toString()}
          trendDirection="flat"
          trendValue={`${summary.pendingCount}`}
          trendPeriod="current queue"
          trendLabel={`${summary.pendingCount} pending · ${summary.inProgressCount} in progress`}
          subtitle="Active follow-up in queue"
        />
        <KPICard
          label="Open High / Critical"
          value={summary.highPriority.toString()}
          trendDirection="flat"
          trendValue={`${summary.criticalCount}`}
          trendPeriod="critical"
          trendLabel={`${summary.criticalCount} critical requiring close review`}
          subtitle="High-severity follow-up"
          variant="warning"
        />
        <KPICard
          label="Field Response Needed"
          value={summary.fieldResponseNeeded.toString()}
          trendDirection="flat"
          trendValue={`${summary.fieldResponseNeeded}`}
          trendPeriod="field queue"
          trendLabel="Field Services action queue"
          subtitle="On-site response required"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as "all" | PortfolioOperationStatus)}>
          <SelectTrigger className={selectClass}>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
            <SelectItem value="all">All Statuses</SelectItem>
            {portfolioOperationStatuses.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={teamFilter} onValueChange={(value) => setTeamFilter(value as "all" | PortfolioActionTeam)}>
          <SelectTrigger className={selectClass}>
            <SelectValue placeholder="All Teams" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
            <SelectItem value="all">All Teams</SelectItem>
            {portfolioActionTeams.map((team) => (
              <SelectItem key={team} value={team}>
                {team}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priorityFilter}
          onValueChange={(value) => setPriorityFilter(value as "all" | PortfolioActionPriority)}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
            <SelectItem value="all">All Priorities</SelectItem>
            {portfolioActionPriorities.map((priority) => (
              <SelectItem key={priority} value={priority}>
                {priority}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2.5 md:hidden">
        {filteredOperations.length === 0 ? (
          <div className="rounded-lg border border-surface-border bg-surface-raised p-section text-center">
            <p className="text-body text-text-token-secondary">
              No action responses match the current filters. Create an action from a site alert or meter review to populate this queue.
            </p>
          </div>
        ) : (
          filteredOperations.map((operation) => (
            <div
              key={operation.id}
              className="rounded-xl border border-surface-border bg-surface-raised p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[0.62rem] uppercase tracking-[0.13em] text-text-token-disabled">
                    {operation.siteName}
                  </p>
                  <p className="text-sm font-medium text-text-token-primary">{operation.actionType}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Badge className={`${statusBadgeClassNames[operation.status]} text-[0.64rem]`}>
                    {operation.status}
                  </Badge>
                  <Badge className={`${priorityBadgeClassNames[operation.priority]} text-[0.64rem]`}>
                    {operation.priority}
                  </Badge>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Unit / Meter</p>
                  <p className="mt-0.5 text-xs text-text-token-primary">{operation.unitOrMeter || "Portfolio-level"}</p>
                </div>
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Team</p>
                  <p className="mt-0.5 text-xs text-text-token-primary">{operation.team}</p>
                </div>
              </div>

              <div className="mt-2.5 rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Preferred Timing</p>
                <p className="mt-0.5 text-xs text-text-token-primary">{operation.preferredTiming}</p>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Created</p>
                  <p className="mt-0.5 text-xs text-text-token-secondary">
                    {formatOperationCreatedAt(operation.createdAt)}
                  </p>
                </div>
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Source / Issue</p>
                  <p className="mt-0.5 text-xs text-text-token-secondary">
                    {getPortfolioOperationSourceLabel(operation.sourceContext)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <DataTable
        className="hidden md:block"
        columns={columns}
        data={filteredOperations}
        emptyMessage="No action responses match the current filters. Create an action from a site alert or meter review to populate this queue."
      />
    </div>
  );
};

export default Operations;
