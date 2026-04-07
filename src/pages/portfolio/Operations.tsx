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
  getPortfolioBillingCycleContextLabel,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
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
  const billingCycle = usePortfolioBillingCycle();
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

  const selectClass = "w-44 border-surface-border bg-surface-raised text-text-token-primary";

  return (
    <div className="space-y-section">
      <div className="space-y-2">
        <PortfolioBillingCycleContext />
        <p className="text-small text-text-token-disabled">Portfolio / Action Response Centre</p>
        <h2 className="text-heading">Action Response Centre</h2>
        <p className="text-small text-text-token-secondary">
          Centralised view of all actions, escalations, and operational responses across the portfolio.
        </p>
        <p className="text-xs text-text-token-disabled">
          Action queue aligned to {getPortfolioBillingCycleContextLabel(billingCycle)}.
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
          subtitle="Active operational follow-up"
        />
        <KPICard
          label="High Priority"
          value={summary.highPriority.toString()}
          trendDirection="flat"
          trendValue={`${summary.criticalCount}`}
          trendPeriod="critical"
          trendLabel={`${summary.criticalCount} critical requiring close review`}
          subtitle="Critical and high-severity actions"
          variant="warning"
        />
        <KPICard
          label="Field Response Needed"
          value={summary.fieldResponseNeeded.toString()}
          trendDirection="flat"
          trendValue={`${summary.fieldResponseNeeded}`}
          trendPeriod="field queue"
          trendLabel="Field Services action queue"
          subtitle="Requires on-site response"
        />
      </div>

      <div className="flex flex-wrap gap-3">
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

      <DataTable
        columns={columns}
        data={filteredOperations}
        emptyMessage="No action responses match the current filters. Create an action from a site alert or meter review to populate this queue."
      />
    </div>
  );
};

export default Operations;
