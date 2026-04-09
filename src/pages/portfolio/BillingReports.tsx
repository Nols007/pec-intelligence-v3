import { Fragment, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

import InsightCard from "@/components/InsightCard";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import PortfolioActionModal, {
  type PortfolioActionFormValues,
} from "@/components/portfolio/PortfolioActionModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  getPortfolioBillingCycleContextLabel,
  getPortfolioBillingCycleDisplayLabel,
  getPortfolioBillingPeriodDisplayLabel,
  getPortfolioBillingCyclePeriods,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import { createPortfolioOperation } from "@/pages/portfolio/operationsData";
import {
  getSiteUtilitySplitLabel,
  portfolioBillingRows,
  type BillingStatus,
  type PortfolioBillingRow,
} from "@/pages/portfolio/siteData";

type BillingRow = PortfolioBillingRow;
type GroupStatus = BillingStatus | "Mixed";

interface BillingTableRow extends BillingRow {
  varianceValue: number;
  variancePercent: number;
}

interface SiteBillingGroup {
  site: string;
  rows: BillingTableRow[];
  totalAmount: number;
  previousTotalAmount: number;
  totalVarianceValue: number;
  totalVariancePercent: number;
  status: GroupStatus;
  outstandingCount: number;
  disputedCount: number;
}

interface ActionModalState {
  title: string;
  description: string;
  initialValues: Partial<PortfolioActionFormValues>;
}

interface BillingInsightSummary {
  subtitle: string;
  whatChanged: string;
  whatMattersNow: string;
  suggestedAction: string;
}

const utilityOrder: Record<BillingRow["type"], number> = {
  Electricity: 0,
  Water: 1,
  Gas: 2,
};

const billingPeriodOrder: Record<string, number> = {
  "Mar 2026": 0,
  "Feb 2026": 1,
  "Jan 2026": 2,
};

const statusBadgeClassNames: Record<GroupStatus, string> = {
  Paid: "bg-status-success/15 text-status-success border-status-success/30",
  Outstanding: "bg-status-warning/15 text-status-warning border-status-warning/30",
  Disputed: "bg-status-critical/15 text-status-critical border-status-critical/30",
  Mixed: "bg-surface-overlay text-text-token-secondary border-surface-border",
};

const varianceTone = (variancePercent: number) => {
  if (variancePercent > 1) return "text-status-critical";
  if (variancePercent < -1) return "text-status-success";
  return "text-text-token-secondary";
};

const varianceLabel = (variancePercent: number) => {
  const sign = variancePercent > 0 ? "+" : "";
  return `${sign}${variancePercent.toFixed(1)}%`;
};

const formatCurrency = (value: number) => `R ${value.toLocaleString("en-US")}`;

const formatDeltaCurrency = (value: number) => {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${formatCurrency(Math.abs(value))}`;
};

const getGroupStatus = (rows: BillingTableRow[]): GroupStatus => {
  const statuses = Array.from(new Set(rows.map((row) => row.status)));
  if (statuses.length === 0) return "Paid";
  if (statuses.length === 1) return statuses[0];
  return "Mixed";
};

const sortBillingRows = (rows: BillingTableRow[]) =>
  [...rows].sort((a, b) => {
    const periodOrder = (billingPeriodOrder[a.period] ?? 99) - (billingPeriodOrder[b.period] ?? 99);
    if (periodOrder !== 0) return periodOrder;
    return utilityOrder[a.type] - utilityOrder[b.type];
  });

const getHighestRowBy = (
  rows: BillingTableRow[],
  selector: (row: BillingTableRow) => number,
) =>
  rows.reduce<BillingTableRow | undefined>(
    (highest, row) => (!highest || selector(row) > selector(highest) ? row : highest),
    undefined,
  );

const getScopeLabel = (visiblePeriodCount: number) =>
  visiblePeriodCount === 1 ? "this cycle" : "in the selected billing scope";

const buildBillingSummary = ({
  rows,
  totalVariancePercent,
  highestVarianceRow,
  highestCostSite,
  highestRiskSite,
  outstandingCount,
  disputedCount,
  billingCycleContext,
}: {
  rows: BillingTableRow[];
  totalVariancePercent: number;
  highestVarianceRow: BillingTableRow | undefined;
  highestCostSite: SiteBillingGroup | undefined;
  highestRiskSite: SiteBillingGroup | undefined;
  outstandingCount: number;
  disputedCount: number;
  billingCycleContext: string;
}): BillingInsightSummary => {
  if (!rows.length) {
    return {
      subtitle: `Commercial billing view for ${billingCycleContext}. No rows match the current scope.`,
      whatChanged: "No billing lines match the selected filter scope.",
      whatMattersNow: "Reset one or more filters to restore the commercial billing view.",
      suggestedAction: "Reopen the billing scope before creating an action response.",
    };
  }

  const changeDirection = totalVariancePercent >= 0 ? "increased" : "reduced";
  const primaryVarianceChange = highestVarianceRow
    ? `${highestVarianceRow.site} ${highestVarianceRow.type.toLowerCase()} ${highestVarianceRow.varianceValue >= 0 ? "rose" : "eased"} by ${formatCurrency(Math.abs(highestVarianceRow.varianceValue))}.`
    : "No single billing line is driving material variance.";

  const mattersNowParts: string[] = [];

  if (highestCostSite) {
    mattersNowParts.push(
      `${highestCostSite.site} is the highest total-cost site at ${formatCurrency(highestCostSite.totalAmount)}.`,
    );
  }

  if (highestRiskSite && highestRiskSite.outstandingCount + highestRiskSite.disputedCount > 0) {
    mattersNowParts.push(
      `${highestRiskSite.site} carries the highest unresolved billing risk with ${highestRiskSite.outstandingCount} outstanding and ${highestRiskSite.disputedCount} disputed line item${highestRiskSite.outstandingCount + highestRiskSite.disputedCount === 1 ? "" : "s"}.`,
    );
  } else {
    mattersNowParts.push("No unresolved billing lines currently require escalation.");
  }

  const actionTargetSite = highestRiskSite && highestRiskSite.outstandingCount + highestRiskSite.disputedCount > 0
    ? highestRiskSite.site
    : highestCostSite?.site;
  const actionTargetUtility = highestVarianceRow?.type?.toLowerCase();

  return {
    subtitle: `Commercial billing view for portfolio exposure, variance, and financial follow-up in ${billingCycleContext}.`,
    whatChanged: `Portfolio billing ${changeDirection} ${varianceLabel(totalVariancePercent)} ${getScopeLabel(new Set(rows.map((row) => row.period)).size)}. ${primaryVarianceChange}`,
    whatMattersNow: mattersNowParts.join(" "),
    suggestedAction: actionTargetSite && actionTargetUtility
      ? `Validate ${actionTargetSite} ${actionTargetUtility} billing movement before cycle close, then clear unresolved line items requiring follow-up.`
      : "Validate the highest-variance billing lines before cycle close and clear unresolved line items requiring follow-up.",
  };
};

const BillingReports = () => {
  const billingCycle = usePortfolioBillingCycle();
  const [searchParams] = useSearchParams();
  const [siteFilter, setSiteFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionModalState, setActionModalState] = useState<ActionModalState | null>(null);

  const visiblePeriods = useMemo(
    () => getPortfolioBillingCyclePeriods(billingCycle),
    [billingCycle],
  );
  const billingCycleContext = getPortfolioBillingCycleContextLabel(billingCycle);
  const billingCycleDisplay = getPortfolioBillingCycleDisplayLabel(billingCycle);

  const sites = useMemo(
    () => [...new Set(portfolioBillingRows.map((row) => row.site))],
    [],
  );

  useEffect(() => {
    const siteParam = searchParams.get("site");
    if (!siteParam) {
      setSiteFilter("all");
      return;
    }

    setSiteFilter(sites.includes(siteParam) ? siteParam : "all");
  }, [searchParams, sites]);

  const filteredLineItems = useMemo(
    () =>
      portfolioBillingRows
        .filter((row) => visiblePeriods.includes(row.period))
        .filter((row) => (siteFilter !== "all" ? row.site === siteFilter : true))
        .filter((row) => (typeFilter !== "all" ? row.type === typeFilter : true))
        .filter((row) => (statusFilter !== "all" ? row.status === statusFilter : true))
        .map((row) => ({
          ...row,
          varianceValue: row.amountValue - row.previousCycleAmountValue,
          variancePercent:
            row.previousCycleAmountValue > 0
              ? ((row.amountValue - row.previousCycleAmountValue) / row.previousCycleAmountValue) * 100
              : 0,
        })),
    [siteFilter, statusFilter, typeFilter, visiblePeriods],
  );

  const groupedRows = useMemo(() => {
    const grouped = sites
      .map((site) => {
        const rows = sortBillingRows(filteredLineItems.filter((row) => row.site === site));

        if (!rows.length) return null;

        const totalAmount = rows.reduce((sum, row) => sum + row.amountValue, 0);
        const previousTotalAmount = rows.reduce((sum, row) => sum + row.previousCycleAmountValue, 0);
        const totalVarianceValue = totalAmount - previousTotalAmount;
        const totalVariancePercent =
          previousTotalAmount > 0 ? (totalVarianceValue / previousTotalAmount) * 100 : 0;
        const outstandingCount = rows.filter((row) => row.status === "Outstanding").length;
        const disputedCount = rows.filter((row) => row.status === "Disputed").length;

        return {
          site,
          rows,
          totalAmount,
          previousTotalAmount,
          totalVarianceValue,
          totalVariancePercent,
          status: getGroupStatus(rows),
          outstandingCount,
          disputedCount,
        } satisfies SiteBillingGroup;
      })
      .filter((group): group is SiteBillingGroup => Boolean(group))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    return grouped;
  }, [filteredLineItems, sites]);

  const totalPortfolioSpend = filteredLineItems.reduce((sum, row) => sum + row.amountValue, 0);
  const previousCycleSpend = filteredLineItems.reduce((sum, row) => sum + row.previousCycleAmountValue, 0);
  const totalVarianceValue = totalPortfolioSpend - previousCycleSpend;
  const totalVariancePercent =
    previousCycleSpend > 0 ? (totalVarianceValue / previousCycleSpend) * 100 : 0;

  const highestCostSite = groupedRows[0];
  const highestVarianceRow = getHighestRowBy(filteredLineItems, (row) => Math.abs(row.varianceValue));
  const outstandingCount = filteredLineItems.filter((row) => row.status === "Outstanding").length;
  const disputedCount = filteredLineItems.filter((row) => row.status === "Disputed").length;
  const highestRiskSite = [...groupedRows].sort((a, b) => {
    const issueDelta =
      b.outstandingCount + b.disputedCount - (a.outstandingCount + a.disputedCount);
    if (issueDelta !== 0) return issueDelta;
    return b.totalAmount - a.totalAmount;
  })[0];

  const billingSummary = buildBillingSummary({
    rows: filteredLineItems,
    totalVariancePercent,
    highestVarianceRow,
    highestCostSite,
    highestRiskSite,
    outstandingCount,
    disputedCount,
    billingCycleContext,
  });

  const openActionResponseModal = () => {
    const targetSite =
      (highestRiskSite && highestRiskSite.outstandingCount + highestRiskSite.disputedCount > 0
        ? highestRiskSite.site
        : highestCostSite?.site) ?? "Centurion Mall";
    const targetUtility = highestVarianceRow?.type ?? "Electricity";

    setActionModalState({
      title: "Create Action Response",
      description: `Log a billing response for ${billingCycleDisplay} at ${targetSite}.`,
      initialValues: {
        actionType: "Escalate to PEC Operations",
        site: targetSite,
        unitOrMeter: `${targetUtility} billing · ${billingCycleDisplay}`,
        priority: disputedCount > 0 || outstandingCount > 1 ? "High" : "Normal",
        team: "Internal Operations",
        preferredTiming: disputedCount > 0 ? "Immediate response" : "Within 24 hours",
        notes: `${billingSummary.suggestedAction} ${billingSummary.whatChanged}`,
      },
    });
  };

  const handleCreateActionResponse = (values: PortfolioActionFormValues) => {
    createPortfolioOperation({
      siteName: values.site,
      unitOrMeter: values.unitOrMeter,
      actionType: values.actionType,
      priority: values.priority,
      team: values.team,
      preferredTiming: values.preferredTiming,
      notes: values.notes,
      sourceContext: "Billing Review",
    });

    toast.success(`Action response created for ${values.site} billing review.`);
  };

  const selectClass = "bg-surface-raised border-surface-border text-sm h-9";

  return (
    <div className="space-y-section pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2.5">
          <p className="text-micro text-text-token-disabled">COMMERCIAL CONTROL</p>
          <h2 className="text-heading">Billing</h2>
          <p className="max-w-3xl text-small leading-6 text-text-token-secondary">
            {billingSummary.subtitle}
          </p>
          <PortfolioBillingCycleContext />
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-center sm:w-auto"
            onClick={() => toast.info("CSV download — mock")}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Download CSV
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-center sm:w-auto"
            onClick={() => toast.info("PDF download — mock")}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Download PDF
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                className="w-full justify-center sm:w-auto"
                onClick={() => toast.info("IFRS S2 export — mock")}
              >
                <FileText className="mr-1.5 h-3.5 w-3.5" /> IFRS S2 Export
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              IFRS S2 Scope 2 export requires electricity consumption to be mapped to grid emission factors. Downstream dependency of the Reporting Semantic Layer.
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-component md:grid-cols-2 xl:grid-cols-4">
        <Card className="h-full border-surface-border bg-surface-raised p-card-pad shadow-none">
          <div className="flex h-full flex-col">
            <p className="text-xs uppercase tracking-[0.18em] text-text-token-disabled">
              Total Portfolio Spend
            </p>
            <p className="mt-3 text-[1.85rem] font-medium leading-tight text-text-token-primary">
              {formatCurrency(totalPortfolioSpend)}
            </p>
            <p className="mt-auto pt-2 text-small text-text-token-secondary">
              Across {groupedRows.length || 0} visible site{groupedRows.length === 1 ? "" : "s"} in {billingCycleDisplay}
            </p>
          </div>
        </Card>

        <Card className="h-full border-surface-border bg-surface-raised p-card-pad shadow-none">
          <div className="flex h-full flex-col">
            <p className="text-xs uppercase tracking-[0.18em] text-text-token-disabled">
              Variance vs Previous Cycle
            </p>
            <p className={`mt-3 text-[1.85rem] font-medium leading-tight ${varianceTone(totalVariancePercent)}`}>
              {varianceLabel(totalVariancePercent)}
            </p>
            <p className="mt-auto pt-2 text-small text-text-token-secondary">
              {formatDeltaCurrency(totalVarianceValue)} vs prior cycle comparison
            </p>
          </div>
        </Card>

        <Card className="h-full border-surface-border bg-surface-raised p-card-pad shadow-none">
          <div className="flex h-full flex-col">
            <p className="text-xs uppercase tracking-[0.18em] text-text-token-disabled">
              Highest Cost Site
            </p>
            <p className="mt-3 text-[1.85rem] font-medium leading-tight text-text-token-primary">
              {highestCostSite?.site ?? "No visible site"}
            </p>
            <p className="mt-auto pt-2 text-small text-text-token-secondary">
              {highestCostSite
                ? `${formatCurrency(highestCostSite.totalAmount)} in ${billingCycleDisplay}`
                : "Adjust filters to restore billing visibility"}
            </p>
          </div>
        </Card>

        <Card className="h-full border-surface-border bg-surface-raised p-card-pad shadow-none">
          <div className="flex h-full flex-col">
            <p className="text-xs uppercase tracking-[0.18em] text-text-token-disabled">
              Billing Risk Indicator
            </p>
            <p className="mt-3 text-[1.85rem] font-medium leading-tight text-text-token-primary">
              {outstandingCount} Outstanding / {disputedCount} Disputed
            </p>
            <p className="mt-auto pt-2 text-small text-text-token-secondary">
              {outstandingCount > 0 || disputedCount > 0
                ? "Requires financial follow-up"
                : "No immediate billing escalation in the visible scope"}
            </p>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <Select value={siteFilter} onValueChange={setSiteFilter}>
          <SelectTrigger className={`w-full sm:w-48 ${selectClass}`}>
            <SelectValue placeholder="All Sites" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay">
            <SelectItem value="all">All Sites</SelectItem>
            {sites.map((site) => (
              <SelectItem key={site} value={site}>
                {site}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className={`w-full sm:w-40 ${selectClass}`}>
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Electricity">Electricity</SelectItem>
            <SelectItem value="Water">Water</SelectItem>
            <SelectItem value="Gas">Gas</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className={`w-full sm:w-36 ${selectClass}`}>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Paid">Paid</SelectItem>
            <SelectItem value="Outstanding">Outstanding</SelectItem>
            <SelectItem value="Disputed">Disputed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-component xl:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden border-surface-border bg-surface-raised shadow-none">
          {groupedRows.length === 0 ? (
            <div className="p-section text-center">
              <p className="text-body text-text-token-secondary">
                No billing rows match the current filters.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4 p-4 md:hidden">
                {groupedRows.map((group) => (
                  <div
                    key={group.site}
                    className="space-y-3 rounded-xl border border-surface-border/80 bg-surface-overlay/20 p-3.5"
                  >
                    <div className="rounded-lg border border-surface-border/80 bg-gradient-to-r from-surface-overlay/44 via-surface-raised/84 to-surface-overlay/40 px-3.5 py-3 shadow-[0_8px_20px_rgba(0,0,0,0.16)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-text-token-primary">{group.site}</p>
                          <p className="text-[0.7rem] text-text-token-secondary">
                            {getSiteUtilitySplitLabel(group.site)}
                          </p>
                        </div>
                        <div className="inline-flex flex-col items-end gap-1">
                          <p className="text-[0.58rem] uppercase tracking-[0.13em] text-text-token-disabled">
                            Site Issue Summary
                          </p>
                          <Badge className={`${statusBadgeClassNames[group.status]} text-[0.64rem]`}>
                            {group.status === "Mixed"
                              ? `${group.outstandingCount} Outstanding / ${group.disputedCount} Disputed`
                              : group.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {group.rows.map((row) => (
                        <div
                          key={`${group.site}-${row.period}-${row.type}`}
                          className="rounded-lg border border-surface-border/75 bg-surface-raised/68 px-3 py-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-text-token-primary">{row.type}</p>
                              <p className="text-[0.7rem] text-text-token-secondary">
                                {getPortfolioBillingPeriodDisplayLabel(row.period)}
                              </p>
                            </div>
                            <Badge className={`${statusBadgeClassNames[row.status]} text-[0.64rem]`}>
                              {row.status}
                            </Badge>
                          </div>
                          <div className="mt-2.5 grid grid-cols-2 gap-2">
                            <div className="rounded-md border border-surface-border/70 bg-surface-overlay/34 px-2.5 py-2">
                              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">
                                Amount
                              </p>
                              <p className="mt-0.5 text-sm font-medium text-text-token-primary">
                                {formatCurrency(row.amountValue)}
                              </p>
                            </div>
                            <div className="rounded-md border border-surface-border/70 bg-surface-overlay/34 px-2.5 py-2">
                              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">
                                Variance
                              </p>
                              <p className={`mt-0.5 text-sm font-medium ${varianceTone(row.variancePercent)}`}>
                                {varianceLabel(row.variancePercent)}
                              </p>
                              <p className="text-[0.62rem] text-text-token-disabled">
                                {formatDeltaCurrency(row.varianceValue)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-surface-border bg-surface-overlay/28 px-3 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-[0.62rem] uppercase tracking-[0.14em] text-text-token-disabled">
                            Site Total
                          </p>
                          <p className="text-sm font-semibold text-text-token-primary">{group.site}</p>
                          <p className="text-[0.68rem] text-text-token-secondary">
                            {visiblePeriods.length === 1
                              ? getPortfolioBillingPeriodDisplayLabel(visiblePeriods[0])
                              : billingCycleContext}
                          </p>
                        </div>
                        <Badge className={`${statusBadgeClassNames[group.status]} text-[0.64rem]`}>
                          {group.status}
                        </Badge>
                      </div>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <div className="rounded-md border border-surface-border/70 bg-surface-overlay/34 px-2.5 py-2">
                          <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">
                            Amount
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-text-token-primary">
                            {formatCurrency(group.totalAmount)}
                          </p>
                        </div>
                        <div className="rounded-md border border-surface-border/70 bg-surface-overlay/34 px-2.5 py-2">
                          <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">
                            Variance
                          </p>
                          <p className={`mt-0.5 text-sm font-semibold ${varianceTone(group.totalVariancePercent)}`}>
                            {varianceLabel(group.totalVariancePercent)}
                          </p>
                          <p className="text-[0.62rem] text-text-token-disabled">
                            {formatDeltaCurrency(group.totalVarianceValue)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-surface-raised">
                    <TableRow className="border-surface-border hover:bg-transparent">
                      <TableHead className="px-4 text-micro text-text-token-secondary">SITE</TableHead>
                      <TableHead className="px-4 text-micro text-text-token-secondary">UTILITY</TableHead>
                      <TableHead className="px-4 text-center text-micro text-text-token-secondary">BILLING CYCLE</TableHead>
                      <TableHead className="px-4 text-right text-micro text-text-token-secondary">AMOUNT</TableHead>
                      <TableHead className="px-4 text-center text-micro text-text-token-secondary">VARIANCE</TableHead>
                      <TableHead className="px-4 text-center text-micro text-text-token-secondary">STATUS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groupedRows.map((group) => (
                      <Fragment key={group.site}>
                        <TableRow className="border-surface-border/70 bg-transparent hover:bg-transparent">
                          <TableCell colSpan={6} className="px-4 py-3.5">
                            <div className="rounded-xl border border-surface-border/80 bg-gradient-to-r from-surface-overlay/44 via-surface-raised/84 to-surface-overlay/40 px-4 py-4 shadow-[0_12px_24px_rgba(0,0,0,0.14)]">
                              <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
                                <div className="space-y-1">
                                  <p className="font-medium text-text-token-primary">{group.site}</p>
                                  <p className="text-xs text-text-token-secondary">
                                    {getSiteUtilitySplitLabel(group.site)}
                                  </p>
                                </div>
                                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-surface-border/75 bg-surface-overlay/68 px-2.5 py-1.5">
                                  <p className="text-[0.62rem] uppercase tracking-[0.14em] text-text-token-disabled">
                                    Site Issue Summary
                                  </p>
                                  <Badge className={`${statusBadgeClassNames[group.status]} text-[0.65rem]`}>
                                    {group.status === "Mixed"
                                      ? `${group.outstandingCount} Outstanding / ${group.disputedCount} Disputed`
                                      : group.status}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>

                        {group.rows.map((row) => (
                          <TableRow
                            key={`${group.site}-${row.period}-${row.type}`}
                            className="border-surface-border/70 hover:bg-surface-overlay/28"
                          >
                            <TableCell className="px-4 py-3.5 text-text-token-disabled/60"> </TableCell>
                            <TableCell className="px-4 py-3.5 pl-8 text-text-token-primary">{row.type}</TableCell>
                            <TableCell className="px-4 py-3.5 text-center text-text-token-secondary">
                              {getPortfolioBillingPeriodDisplayLabel(row.period)}
                            </TableCell>
                            <TableCell className="px-4 py-3.5 text-right font-medium text-text-token-primary">
                              {formatCurrency(row.amountValue)}
                            </TableCell>
                            <TableCell className="px-4 py-3.5 text-center">
                              <div className="space-y-0.5">
                                <p className={`font-medium ${varianceTone(row.variancePercent)}`}>
                                  {varianceLabel(row.variancePercent)}
                                </p>
                                <p className="text-[0.7rem] text-text-token-disabled">
                                  {formatDeltaCurrency(row.varianceValue)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3.5 text-center">
                              <Badge className={`${statusBadgeClassNames[row.status]} text-[0.65rem]`}>
                                {row.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}

                        <TableRow
                          className="border-surface-border bg-surface-overlay/22 hover:bg-surface-overlay/26"
                        >
                          <TableCell className="px-4 py-3.5 text-text-token-secondary">{group.site}</TableCell>
                          <TableCell className="px-4 py-3.5 font-semibold text-text-token-primary">Site Total</TableCell>
                          <TableCell className="px-4 py-3.5 text-center text-text-token-secondary">
                            {visiblePeriods.length === 1
                              ? getPortfolioBillingPeriodDisplayLabel(visiblePeriods[0])
                              : billingCycleContext}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 text-right font-semibold text-text-token-primary">
                            {formatCurrency(group.totalAmount)}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 text-center">
                            <div className="space-y-0.5">
                              <p className={`font-medium ${varianceTone(group.totalVariancePercent)}`}>
                                {varianceLabel(group.totalVariancePercent)}
                              </p>
                              <p className="text-[0.7rem] text-text-token-disabled">
                                {formatDeltaCurrency(group.totalVarianceValue)}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3.5 text-center">
                            <Badge className={`${statusBadgeClassNames[group.status]} text-[0.65rem]`}>
                              {group.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      </Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </Card>

        <div className="space-y-5">
          <InsightCard
            title="Billing Insight"
            narratives={[]}
            showRegenerate={false}
            sections={[
              {
                title: "WHAT CHANGED",
                detail: billingSummary.whatChanged,
              },
              {
                title: "WHAT MATTERS NOW",
                detail: billingSummary.whatMattersNow,
              },
              {
                title: "SUGGESTED ACTION",
                detail: billingSummary.suggestedAction,
              },
          ]}
          suggestedActions={[
              {
                label: "Create Action Response",
                onClick: openActionResponseModal,
              },
          ]}
          actionsLabel="NEXT ACTION"
          className="border border-surface-border/80 bg-surface-raised shadow-none"
          paddingClassName="px-5 py-4"
          sectionsClassName="space-y-5"
          sectionClassName="space-y-1.5"
          sectionTitleClassName="text-[0.68rem] uppercase tracking-[0.16em] text-text-token-disabled"
          sectionDetailClassName="mt-0 text-sm leading-6 text-text-token-secondary"
          actionButtonClassName="w-full justify-between border-accent-brand/30 bg-transparent text-accent-brand shadow-none hover:bg-accent-brand/10 hover:text-white"
        />

          {highestVarianceRow ? (
            <div className="rounded-xl border border-surface-border/80 bg-surface-overlay/44 p-card-pad">
              <p className="text-micro text-text-token-disabled">HIGHEST VARIANCE LINE</p>
              <p className="mt-2.5 text-sm font-medium text-text-token-primary">
                {highestVarianceRow.site} · {highestVarianceRow.type}
              </p>
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-surface-border px-3 py-1 text-xs text-text-token-secondary">
                <span className={varianceTone(highestVarianceRow.variancePercent)}>
                  {varianceLabel(highestVarianceRow.variancePercent)}
                </span>
                <span>•</span>
                <span>{formatDeltaCurrency(highestVarianceRow.varianceValue)}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <PortfolioActionModal
        open={Boolean(actionModalState)}
        onOpenChange={(open) => {
          if (!open) {
            setActionModalState(null);
          }
        }}
        title={actionModalState?.title ?? "Create Action Response"}
        description={
          actionModalState?.description ??
          `Log a billing response for ${billingCycleDisplay}.`
        }
        initialValues={
          actionModalState?.initialValues ?? {
            actionType: "Escalate to PEC Operations",
            site: highestRiskSite?.site ?? highestCostSite?.site ?? "Centurion Mall",
            unitOrMeter: `${highestVarianceRow?.type ?? "Electricity"} billing · ${billingCycleDisplay}`,
            priority: "High",
            team: "Internal Operations",
            preferredTiming: "Within 24 hours",
            notes: billingSummary.suggestedAction,
          }
        }
        onSubmit={handleCreateActionResponse}
      />
    </div>
  );
};

export default BillingReports;
