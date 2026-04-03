import type { ResidentialUnitId } from "@/lib/residential/selectedUnit";

export type ResidentialIntelligenceUtility =
  | "electricity"
  | "water"
  | "gas"
  | "support"
  | "billing";

export type ResidentialIntelligenceEventType =
  | "signal"
  | "cost"
  | "ticket"
  | "meter"
  | "action";

export type ResidentialIntelligenceEventStatus =
  | "elevated"
  | "stable"
  | "open"
  | "in_progress"
  | "resolved"
  | "info";

export interface ResidentialIntelligenceEvent {
  id: string;
  utility: ResidentialIntelligenceUtility;
  type: ResidentialIntelligenceEventType;
  title: string;
  detail: string;
  status: ResidentialIntelligenceEventStatus;
  timeLabel: string;
  pageLink?: "/residential/usage" | "/residential/bills" | "/residential/support";
  sectionKey?: "electricity" | "water" | "gas" | "billing" | "support";
}

export interface ResidentialNarrative {
  whatChanged: string;
  whyItMatters: string;
  bestNextStep: string;
}

interface ResidentialCrossPageIntelligence {
  events: ResidentialIntelligenceEvent[];
  narratives: {
    usage: ResidentialNarrative;
    bills: ResidentialNarrative;
    support: ResidentialNarrative;
  };
}

const residentialIntelligence: Record<ResidentialUnitId, ResidentialCrossPageIntelligence> = {
  "unit-23-greenfields": {
    events: [
      {
        id: "marais-electricity-signal",
        utility: "electricity",
        type: "signal",
        title: "Overnight electricity demand remained elevated",
        detail: "Recent interval reads show after-hours demand staying above the usual household pattern.",
        status: "elevated",
        timeLabel: "2 days ago",
        pageLink: "/residential/usage",
        sectionKey: "electricity",
      },
      {
        id: "marais-billing-cost",
        utility: "billing",
        type: "cost",
        title: "Projected billing moved above the prior cycle",
        detail: "Current billing is tracking above February because electricity remains the main cost driver.",
        status: "elevated",
        timeLabel: "This cycle",
        pageLink: "/residential/bills",
        sectionKey: "billing",
      },
      {
        id: "marais-support-ticket",
        utility: "support",
        type: "ticket",
        title: "Billing review is already in progress",
        detail: "A support review is active while the balance and billing pressure are being checked.",
        status: "in_progress",
        timeLabel: "25 Mar",
        pageLink: "/residential/support",
        sectionKey: "support",
      },
      {
        id: "marais-water-stable",
        utility: "water",
        type: "meter",
        title: "Water remains within expected range",
        detail: "No continuous flow or leak signal is active for this billing cycle.",
        status: "stable",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "water",
      },
      {
        id: "marais-gas-info",
        utility: "gas",
        type: "meter",
        title: "Gas is excluded from monitoring",
        detail: "No active gas connection or billing activity applies to this home.",
        status: "info",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "gas",
      },
    ],
    narratives: {
      usage: {
        whatChanged: "Overnight electricity demand has remained elevated across recent reads.",
        whyItMatters: "That pattern is lifting current usage and feeding directly into projected billing.",
        bestNextStep: "Review overnight consumption, then check the bill impact if the pattern holds.",
      },
      bills: {
        whatChanged: "Projected billing is now tracking above the prior cycle.",
        whyItMatters: "Electricity remains the main driver of the increase, while water is stable and gas is inactive.",
        bestNextStep: "Review the electricity contribution first, then use Support if the increase needs review.",
      },
      support: {
        whatChanged: "Support is surfacing this because elevated electricity demand and billing pressure are now linked.",
        whyItMatters: "A review already in progress can confirm whether the increase is behavioural or needs account follow-up.",
        bestNextStep: "Review usage patterns first, then keep support engaged if the pressure continues.",
      },
    },
  },
  "unit-12-greenfields": {
    events: [
      {
        id: "tokkie-electricity-signal",
        utility: "electricity",
        type: "signal",
        title: "Night-time electricity demand is still above normal",
        detail: "Recent reads show a mild overnight uplift rather than a broad household increase.",
        status: "elevated",
        timeLabel: "4 nights",
        pageLink: "/residential/usage",
        sectionKey: "electricity",
      },
      {
        id: "tokkie-billing-cost",
        utility: "billing",
        type: "cost",
        title: "Projected billing is drifting above the prior cycle",
        detail: "The electricity uplift is small, but it is now visible in the current billing projection.",
        status: "elevated",
        timeLabel: "This cycle",
        pageLink: "/residential/bills",
        sectionKey: "billing",
      },
      {
        id: "tokkie-support-ticket",
        utility: "support",
        type: "ticket",
        title: "Meter follow-up remains open",
        detail: "A technician review is being tracked while the recent water meter query is checked.",
        status: "open",
        timeLabel: "18 Mar",
        pageLink: "/residential/support",
        sectionKey: "support",
      },
      {
        id: "tokkie-water-stable",
        utility: "water",
        type: "meter",
        title: "Water is tracking normally",
        detail: "Water usage remains calm and aligned with the household profile.",
        status: "stable",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "water",
      },
      {
        id: "tokkie-gas-info",
        utility: "gas",
        type: "meter",
        title: "Gas remains excluded from this home",
        detail: "No active gas connection or billing activity applies to this unit.",
        status: "info",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "gas",
      },
    ],
    narratives: {
      usage: {
        whatChanged: "Night-time electricity demand is still running slightly above the usual pattern.",
        whyItMatters: "The signal is manageable, but it is now strong enough to influence projected billing.",
        bestNextStep: "Optimise the overnight load first, then keep watching the bill trend through the cycle.",
      },
      bills: {
        whatChanged: "Projected billing is edging above the prior cycle.",
        whyItMatters: "The increase remains concentrated in electricity, while water is stable and gas is inactive.",
        bestNextStep: "Use the bill view to confirm the electricity uplift, then review usage if the pattern repeats.",
      },
      support: {
        whatChanged: "Support is surfacing this because mild demand drift and an open meter query are now part of the same operating picture.",
        whyItMatters: "Early review helps confirm whether the rise stays behavioural or needs a technical follow-up.",
        bestNextStep: "Review usage patterns first, then use support only if the overnight signal continues.",
      },
    },
  },
  "unit-45-rivergate": {
    events: [
      {
        id: "nico-water-signal",
        utility: "water",
        type: "signal",
        title: "Water flow moved outside expected household behaviour",
        detail: "Continuous overnight flow is consistent with a possible leak pattern.",
        status: "elevated",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "water",
      },
      {
        id: "nico-billing-cost",
        utility: "billing",
        type: "cost",
        title: "Projected billing is being lifted by water cost exposure",
        detail: "Water is now the dominant cost driver and the current projection is above the prior cycle.",
        status: "elevated",
        timeLabel: "This cycle",
        pageLink: "/residential/bills",
        sectionKey: "billing",
      },
      {
        id: "nico-support-ticket",
        utility: "support",
        type: "ticket",
        title: "Leak-related follow-up is active",
        detail: "Support activity is already underway while water and balance alerts are reviewed together.",
        status: "in_progress",
        timeLabel: "24 Mar",
        pageLink: "/residential/support",
        sectionKey: "support",
      },
      {
        id: "nico-electricity-signal",
        utility: "electricity",
        type: "signal",
        title: "Electricity demand remains elevated after hours",
        detail: "After-hours electricity usage continues to add secondary cost pressure.",
        status: "elevated",
        timeLabel: "27 Mar",
        pageLink: "/residential/usage",
        sectionKey: "electricity",
      },
      {
        id: "nico-gas-stable",
        utility: "gas",
        type: "meter",
        title: "Gas remains stable across current reads",
        detail: "Connected gas usage is active, but no abnormal signal is present.",
        status: "stable",
        timeLabel: "This cycle",
        pageLink: "/residential/usage",
        sectionKey: "gas",
      },
    ],
    narratives: {
      usage: {
        whatChanged: "Water flow has moved outside expected household behaviour.",
        whyItMatters: "That anomaly is lifting water cost exposure and now feeds into overall billing.",
        bestNextStep: "Inspect for leaks or running fixtures, then review the bill impact on water costs.",
      },
      bills: {
        whatChanged: "Projected billing is now tracking above the prior cycle due to water cost exposure.",
        whyItMatters: "The leak-risk signal is pushing water costs higher while electricity remains a secondary pressure.",
        bestNextStep: "Review the water cost breakdown first, then keep Support engaged while the issue is investigated.",
      },
      support: {
        whatChanged: "Support is surfacing this because water anomaly signals and rising billing impact are already connected.",
        whyItMatters: "The platform has enough signal to justify follow-up before the cycle closes materially higher.",
        bestNextStep: "Check usage patterns for the water signal, then track the active support issue for the next update.",
      },
    },
  },
};

export const getResidentialCrossPageIntelligence = (unitId: ResidentialUnitId) =>
  residentialIntelligence[unitId];
