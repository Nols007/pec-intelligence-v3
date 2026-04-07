import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Clock, Mail, Phone, Waves, Zap, Flame, MessageCircle, ReceiptText, Info } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useSelectedUnit,
  type ResidentialSelectedUnit,
  type ResidentialSupportTicket,
} from "@/lib/residential/selectedUnit";
import { getResidentialCrossPageIntelligence } from "@/lib/residential/intelligence";

type SupportNavigationState = {
  openNewQuery?: boolean;
  category?: string;
  description?: string;
  issueType?: string;
  unitContext?: string;
};

type UtilityIntelligence = ResidentialSelectedUnit["usage"]["utilityIntelligence"][number];
type UtilityType = UtilityIntelligence["utilityType"];
type LoggedTicket = ResidentialSupportTicket & {
  descriptionText: string;
  timestamp: string;
};

const issueTypeOptions = [
  "No power",
  "No water",
  "Meter issue",
  "Billing query",
  "Gas issue",
  "Other",
] as const;

const sectionLabelClassName = "text-micro text-text-token-disabled";
const secondaryTextClassName = "text-small text-text-token-secondary";
const interactiveCardClassName = "transition-all duration-200 ease-out hover:-translate-y-[2px] hover:shadow-lg";
const interactiveActionClassName = "transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]";
const supportGlowClassName = "shadow-[0_0_20px_rgba(59,130,246,0.08)]";
const alertGlowClassName = "shadow-[0_0_20px_rgba(245,158,11,0.08)]";
const premiumFieldClassName =
  "rounded-xl border border-white/10 bg-surface-base transition-colors focus-visible:border-blue-400/25 focus-visible:ring-1 focus-visible:ring-blue-400/20";

const issueCategoryMap: Record<(typeof issueTypeOptions)[number], ResidentialSupportTicket["category"]> = {
  "No power": "Technical",
  "No water": "Technical",
  "Meter issue": "Meter",
  "Billing query": "Billing",
  "Gas issue": "Technical",
  "Other": "Other",
};

const utilityIconMap: Record<string, JSX.Element> = {
  electricity: <Zap className="h-3.5 w-3.5 text-amber-400" />,
  water: <Waves className="h-3.5 w-3.5 text-sky-400" />,
  gas: <Flame className="h-3.5 w-3.5 text-slate-300" />,
  support: <MessageCircle className="h-3.5 w-3.5 text-blue-300" />,
  billing: <ReceiptText className="h-3.5 w-3.5 text-emerald-300" />,
};

const formatTimestamp = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value instanceof Date ? new Date().toLocaleString("en-GB", { hour12: false }) : value;
  }

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
};

const buildSeedDescription = (ticket: ResidentialSupportTicket) => {
  if (ticket.lastUpdate.includes("Payment reconciliation in progress")) {
    return "Billing review is in progress and the current balance context is already being checked.";
  }

  if (ticket.lastUpdate.includes("Under review by accounts")) {
    return "Accounts review is underway for the current billing query.";
  }

  if (ticket.lastUpdate.includes("Awaiting technician feedback")) {
    return "A meter-related review is open and awaiting technician confirmation.";
  }

  if (ticket.lastUpdate.includes("Visit scheduled with field team")) {
    return "A technician follow-up is already scheduled for this issue.";
  }

  return "This issue is logged and currently being monitored by the response team.";
};

const buildInitialTickets = (tickets: ResidentialSupportTicket[]): LoggedTicket[] =>
  tickets.map((ticket) => ({
    ...ticket,
    descriptionText: buildSeedDescription(ticket),
    timestamp: formatTimestamp(ticket.opened),
  }));

const resolveInitialIssue = (navigationState: SupportNavigationState | null) => {
  if (!navigationState) return "";
  if (navigationState.issueType && issueTypeOptions.includes(navigationState.issueType as (typeof issueTypeOptions)[number])) {
    return navigationState.issueType;
  }

  if (navigationState.category === "Billing") return "Billing query";
  if (navigationState.category === "Meter") return "Meter issue";
  if (navigationState.category === "Technical" && navigationState.description?.toLowerCase().includes("water")) {
    return "No water";
  }
  if (navigationState.category === "Technical" && navigationState.description?.toLowerCase().includes("power")) {
    return "No power";
  }

  return "";
};

const getMicroInsight = (utilities: UtilityIntelligence[]) => {
  const waterUtility = utilities.find((utility) => utility.utilityType === "water");
  const electricityUtility = utilities.find((utility) => utility.utilityType === "electricity");

  if (waterUtility?.riskLevel === "Leak Risk") {
    return "Water flow patterns suggest possible continuous usage this billing cycle.";
  }

  if (electricityUtility && (electricityUtility.riskLevel === "Elevated" || electricityUtility.riskLevel === "Risk")) {
    return "Electricity usage is trending above normal this cycle.";
  }

  return "Utilities are currently tracking within expected household patterns.";
};

const getRecommendedStep = (utilities: UtilityIntelligence[]) => {
  const waterUtility = utilities.find((utility) => utility.utilityType === "water");
  const electricityUtility = utilities.find((utility) => utility.utilityType === "electricity");

  if (waterUtility?.riskLevel === "Leak Risk") {
    return {
      text: "Check for continuous water flow before submitting another ticket.",
      linkLabel: "View usage ->",
      href: "/residential/usage" as const,
      state: { focusUtility: "water" as UtilityType },
    };
  }

  if (electricityUtility && (electricityUtility.riskLevel === "Elevated" || electricityUtility.riskLevel === "Risk")) {
    return {
      text: "Review overnight usage patterns before escalating further.",
      linkLabel: "View usage ->",
      href: "/residential/usage" as const,
      state: { focusUtility: "electricity" as UtilityType },
    };
  }

  return {
    text: "Review the related bill if you need more detail before logging another ticket.",
    linkLabel: "View related bill ->",
    href: "/residential/bills" as const,
    state: undefined,
  };
};

const getTimelineEvents = (unitId: ResidentialSelectedUnit["id"]) => {
  const intelligence = getResidentialCrossPageIntelligence(unitId);
  return intelligence.events.slice(0, 4);
};

const getTicketLink = (ticket: LoggedTicket) => {
  if (ticket.category === "Billing" || ticket.category === "Payment") {
    return {
      label: "View related bill",
      href: "/residential/bills" as const,
      state: undefined,
    };
  }

  if (ticket.title.toLowerCase().includes("water")) {
    return {
      label: "View usage ->",
      href: "/residential/usage" as const,
      state: { focusUtility: "water" as UtilityType },
    };
  }

  if (ticket.title.toLowerCase().includes("power") || ticket.title.toLowerCase().includes("meter")) {
    return {
      label: "View usage ->",
      href: "/residential/usage" as const,
      state: { focusUtility: "electricity" as UtilityType },
    };
  }

  return null;
};

const getTicketAccentClassName = (ticket: LoggedTicket) => {
  const isBillingPriority =
    ticket.category === "Billing" ||
    ticket.category === "Payment" ||
    ticket.title.toLowerCase().includes("billing");

  if (isBillingPriority || ticket.status === "Open") {
    return "border-l-2 border-l-amber-400/35 bg-gradient-to-r from-amber-500/[0.045] to-transparent";
  }

  return "border-l-2 border-l-blue-400/30 bg-gradient-to-r from-blue-500/[0.04] to-transparent";
};

const ResidentialSupport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedUnit = useSelectedUnit();
  const utilities = selectedUnit.usage.utilityIntelligence;
  const microInsight = useMemo(() => getMicroInsight(utilities), [utilities]);
  const recommendedStep = useMemo(() => getRecommendedStep(utilities), [utilities]);
  const timelineEvents = useMemo(() => getTimelineEvents(selectedUnit.id), [selectedUnit.id]);
  const [tickets, setTickets] = useState<LoggedTicket[]>(buildInitialTickets(selectedUnit.support.initialTickets));
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const supportPhoneHref = `tel:${selectedUnit.support.phone.replace(/\s+/g, "")}`;
  const navigationState = (location.state ?? null) as SupportNavigationState | null;
  const hasAlertContext = utilities.some(
    (utility) =>
      utility.riskLevel === "Leak Risk" ||
      (utility.utilityType === "electricity" &&
        (utility.riskLevel === "Elevated" || utility.riskLevel === "Risk")),
  );
  const hasSupportActiveContext = timelineEvents.some(
    (event) => event.utility === "support" || event.status === "open" || event.status === "in_progress",
  );
  const intelligenceStripToneClassName =
    utilities.find((utility) => utility.utilityType === "water")?.riskLevel === "Leak Risk"
      ? "border-sky-400/20 bg-gradient-to-r from-sky-500/[0.10] via-sky-500/[0.03] to-transparent"
      : hasAlertContext
        ? "border-amber-400/20 bg-gradient-to-r from-amber-500/[0.10] via-amber-500/[0.03] to-transparent"
        : "border-blue-400/20 bg-gradient-to-r from-blue-500/[0.08] via-blue-500/[0.03] to-transparent";
  const intelligenceStripIcon =
    utilities.find((utility) => utility.utilityType === "water")?.riskLevel === "Leak Risk"
      ? utilityIconMap.water
      : hasAlertContext
        ? utilityIconMap.electricity
        : utilityIconMap.support;

  useEffect(() => {
    setTickets(buildInitialTickets(selectedUnit.support.initialTickets));
    setIssue("");
    setDescription("");
  }, [selectedUnit]);

  useEffect(() => {
    if (!navigationState?.openNewQuery) return;

    setIssue(resolveInitialIssue(navigationState));
    setDescription(navigationState.description ?? "");
  }, [navigationState]);

  const handleSubmit = () => {
    if (!issue || !description.trim()) {
      toast.error("Please complete the issue and description");
      return;
    }

    const now = new Date();
    const newTicket: LoggedTicket = {
      id: `TKT-${String(tickets.length + 1).padStart(3, "0")}`,
      title: issue,
      category: issueCategoryMap[issue as (typeof issueTypeOptions)[number]] ?? "Other",
      opened: now.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }),
      status: "Open",
      lastUpdate: "Just now — Submitted",
      descriptionText: description.trim(),
      timestamp: formatTimestamp(now),
    };

    setTickets([newTicket, ...tickets]);
    setIssue("");
    setDescription("");
    toast.success("Action response created");
  };

  const handleClearTickets = () => {
    setTickets([]);
    toast.success("Action response log cleared");
  };

  const handleNavigate = (href: "/residential/usage" | "/residential/bills", state?: { focusUtility: UtilityType }) => {
    navigate(href, { state });
  };

  return (
    <div className="space-y-7">
      <div className="space-y-1">
        <h1 className="text-heading">Action Response Centre</h1>
        <p className="text-small text-text-token-secondary">
          Track and manage all actions, service requests, and responses for your account.
        </p>
      </div>

      <Card
        className={`border bg-surface-raised p-card-pad ${interactiveCardClassName} ${intelligenceStripToneClassName} ${
          hasAlertContext ? alertGlowClassName : supportGlowClassName
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full border border-white/10 bg-white/5 p-1.5">
            {intelligenceStripIcon}
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">Live monitoring signal</p>
            <p className="text-sm leading-relaxed text-white/72">{microInsight}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <p className={sectionLabelClassName}>ACTION REQUEST</p>
        <Card className={`border-surface-border bg-surface-raised p-card-pad ${interactiveCardClassName}`}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-small text-text-token-secondary">Issue</Label>
              <Select value={issue} onValueChange={setIssue}>
                <SelectTrigger className={premiumFieldClassName}>
                  <SelectValue placeholder="Select issue" />
                </SelectTrigger>
                <SelectContent className="bg-surface-overlay border-surface-border">
                  {issueTypeOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-small text-text-token-secondary">Short description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue briefly..."
                className={`${premiumFieldClassName} min-h-[96px] text-text-token-primary placeholder:text-text-token-disabled shadow-inner shadow-black/10`}
              />
            </div>

            <div className="flex gap-2">
              <Button
                className={`flex-1 shadow-sm shadow-blue-500/10 ${interactiveActionClassName}`}
                onClick={handleSubmit}
              >
                Create Action
              </Button>
              <Button
                variant="outline"
                className={`flex-1 border-white/10 bg-white/[0.02] shadow-sm shadow-black/10 ${interactiveActionClassName}`}
                onClick={handleClearTickets}
              >
                Clear log
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {tickets.length > 0 && (
        <div className="space-y-3">
          <p className={sectionLabelClassName}>ACTION RESPONSE LOG</p>
          <div className="space-y-3">
            {tickets.map((ticket) => {
              const ticketLink = getTicketLink(ticket);
              const ticketGlowClassName = ticket.status === "In Progress" ? supportGlowClassName : "";

              return (
                <Card
                  key={ticket.id}
                  className={`border-surface-border bg-surface-raised p-card-pad ${getTicketAccentClassName(ticket)} ${interactiveCardClassName} ${ticketGlowClassName}`}
                >
                  <div className="space-y-2">
                    <p className="text-body font-medium text-text-token-primary">{ticket.title}</p>
                    <p className={secondaryTextClassName}>{ticket.descriptionText}</p>
                    <div className="flex items-center gap-2 text-small text-text-token-secondary">
                      <Clock className="h-3 w-3" />
                      <span>{ticket.timestamp}</span>
                      <span className="text-white/20">•</span>
                      <span>Source: Residential</span>
                    </div>
                    {ticketLink ? (
                      <button
                        type="button"
                        className={`text-xs font-medium text-accent-brand/80 transition-colors hover:text-white ${interactiveActionClassName}`}
                        onClick={() => handleNavigate(ticketLink.href, ticketLink.state)}
                      >
                        {ticketLink.label}
                      </button>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-3 opacity-90">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
          <p className={sectionLabelClassName}>PLATFORM TIMELINE</p>
        </div>
        <Card
          className={`border-surface-border bg-surface-raised p-card-pad ${interactiveCardClassName} ${
            hasSupportActiveContext ? supportGlowClassName : ""
          }`}
        >
          <div className="space-y-3">
            {timelineEvents.map((event, index) => (
              <div
                key={event.id}
                className="flex items-start gap-3"
              >
                <div className="relative flex w-4 shrink-0 justify-center">
                  <span
                    className={`mt-1 rounded-full ${index === 0 ? "h-2 w-2 bg-blue-300 shadow-[0_0_12px_rgba(147,197,253,0.25)]" : "h-1.5 w-1.5 bg-white/30"}`}
                  />
                  {index < timelineEvents.length - 1 ? (
                    <span className="absolute left-1/2 top-4 h-[calc(100%-0.25rem)] w-px -translate-x-1/2 bg-white/8" />
                  ) : null}
                </div>
                <div className={`grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 ${index < timelineEvents.length - 1 ? "pb-3" : ""}`}>
                  <div className="flex min-w-0 items-start gap-2">
                    <span className={`mt-0.5 shrink-0 ${index === 0 ? "opacity-100" : "opacity-80"}`}>
                      {utilityIconMap[event.utility] ?? <Info className="h-3.5 w-3.5 text-white/50" />}
                    </span>
                    <p
                      className={`min-w-0 whitespace-normal break-words text-sm leading-snug ${
                        index === 0 ? "text-white/82" : "text-white/70"
                      }`}
                    >
                      {event.title}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap pt-0.5 text-right text-[11px] leading-tight ${
                      index === 0 ? "text-white/45" : "text-white/35"
                    }`}
                  >
                    {event.timeLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-3 opacity-90">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
          <p className={sectionLabelClassName}>RECOMMENDED NEXT STEP</p>
        </div>
        <Card
          className={`border bg-surface-raised p-card-pad ${interactiveCardClassName} ${
            recommendedStep.href === "/residential/usage"
              ? "border-amber-400/18 bg-gradient-to-r from-amber-500/[0.08] to-transparent"
              : "border-blue-400/18 bg-gradient-to-r from-blue-500/[0.08] to-transparent"
          } ${
            recommendedStep.href === "/residential/usage" ? alertGlowClassName : supportGlowClassName
          }`}
        >
          <div className="space-y-2">
            <p className="text-sm text-white/70">{recommendedStep.text}</p>
            <button
              type="button"
              className={`text-xs font-medium text-accent-brand/95 transition-colors hover:text-white ${interactiveActionClassName}`}
              onClick={() => handleNavigate(recommendedStep.href, recommendedStep.state)}
            >
              {recommendedStep.linkLabel}
            </button>
          </div>
        </Card>
      </div>

      <div className="space-y-3 opacity-90">
        <p className={sectionLabelClassName}>CONTACT OPTIONS</p>
        <div className="space-y-2">
          <a
            href={supportPhoneHref}
            className={`flex items-center gap-3 rounded-lg border border-surface-border bg-surface-raised p-3 transition-all duration-200 ease-out hover:-translate-y-[2px] hover:bg-surface-overlay hover:shadow-lg ${interactiveActionClassName}`}
          >
            <Phone className="h-4 w-4 text-accent-brand" />
            <div>
              <p className="text-body text-text-token-primary">Phone</p>
              <p className={secondaryTextClassName}>Speak directly to a utility specialist</p>
            </div>
          </a>
          <a
            href={`mailto:${selectedUnit.support.email}`}
            className={`flex items-center gap-3 rounded-lg border border-surface-border bg-surface-raised p-3 transition-all duration-200 ease-out hover:-translate-y-[2px] hover:bg-surface-overlay hover:shadow-lg ${interactiveActionClassName}`}
          >
            <Mail className="h-4 w-4 text-accent-brand" />
            <div>
              <p className="text-body text-text-token-primary">Email</p>
              <p className={secondaryTextClassName}>Send a detailed query to our action response team</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResidentialSupport;
