import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  portfolioActionPriorities,
  portfolioActionTeams,
  portfolioActionTypes,
  type PortfolioActionPriority,
  type PortfolioActionTeam,
  type PortfolioActionType,
} from "@/pages/portfolio/operationsData";

export interface PortfolioActionFormValues {
  actionType: PortfolioActionType;
  site: string;
  unitOrMeter: string;
  priority: PortfolioActionPriority;
  team: PortfolioActionTeam;
  preferredTiming: string;
  notes: string;
}

interface PortfolioActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  initialValues?: Partial<PortfolioActionFormValues>;
  onSubmit: (values: PortfolioActionFormValues) => void;
}

const defaultValues: PortfolioActionFormValues = {
  actionType: "Schedule Inspection",
  site: "",
  unitOrMeter: "",
  priority: "High",
  team: "Field Services",
  preferredTiming: "Within 24 hours",
  notes: "",
};

const buildFormValues = (initialValues?: Partial<PortfolioActionFormValues>): PortfolioActionFormValues => ({
  ...defaultValues,
  ...initialValues,
});

const fieldClassName =
  "border-surface-border bg-surface-overlay/80 text-text-token-primary placeholder:text-text-token-disabled focus-visible:ring-accent-brand/35";

const PortfolioActionModal = ({
  open,
  onOpenChange,
  title,
  description = "Create an action response for the current portfolio issue.",
  initialValues,
  onSubmit,
}: PortfolioActionModalProps) => {
  const [formValues, setFormValues] = useState<PortfolioActionFormValues>(buildFormValues(initialValues));

  useEffect(() => {
    if (open) {
      setFormValues(buildFormValues(initialValues));
    }
  }, [open, initialValues]);

  const updateField = <K extends keyof PortfolioActionFormValues>(key: K, value: PortfolioActionFormValues[K]) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [key]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(formValues);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-surface-border bg-surface-raised text-text-token-primary shadow-[0_28px_80px_rgba(0,0,0,0.46)] sm:max-w-[720px]">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-heading text-text-token-primary">{title}</DialogTitle>
          <DialogDescription className="text-small text-text-token-secondary">
            {description}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="portfolio-action-type" className="text-small text-text-token-secondary">
                Action Type
              </Label>
              <Select
                value={formValues.actionType}
                onValueChange={(value) => updateField("actionType", value as PortfolioActionType)}
              >
                <SelectTrigger id="portfolio-action-type" className={fieldClassName}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                  {portfolioActionTypes.map((actionType) => (
                    <SelectItem key={actionType} value={actionType}>
                      {actionType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio-action-site" className="text-small text-text-token-secondary">
                Site
              </Label>
              <Input
                id="portfolio-action-site"
                value={formValues.site}
                onChange={(event) => updateField("site", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio-action-unit-meter" className="text-small text-text-token-secondary">
                Unit / Meter
              </Label>
              <Input
                id="portfolio-action-unit-meter"
                value={formValues.unitOrMeter}
                onChange={(event) => updateField("unitOrMeter", event.target.value)}
                className={fieldClassName}
                placeholder="Prefilled from the selected issue"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio-action-priority" className="text-small text-text-token-secondary">
                Priority
              </Label>
              <Select
                value={formValues.priority}
                onValueChange={(value) => updateField("priority", value as PortfolioActionPriority)}
              >
                <SelectTrigger id="portfolio-action-priority" className={fieldClassName}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                  {portfolioActionPriorities.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio-action-team" className="text-small text-text-token-secondary">
                Team
              </Label>
              <Select
                value={formValues.team}
                onValueChange={(value) => updateField("team", value as PortfolioActionTeam)}
              >
                <SelectTrigger id="portfolio-action-team" className={fieldClassName}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                  {portfolioActionTeams.map((team) => (
                    <SelectItem key={team} value={team}>
                      {team}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio-action-preferred-timing" className="text-small text-text-token-secondary">
                Preferred Timing
              </Label>
              <Input
                id="portfolio-action-preferred-timing"
                value={formValues.preferredTiming}
                onChange={(event) => updateField("preferredTiming", event.target.value)}
                className={fieldClassName}
                placeholder="Within 24 hours"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="portfolio-action-notes" className="text-small text-text-token-secondary">
              Notes
            </Label>
            <Textarea
              id="portfolio-action-notes"
              value={formValues.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              className={`${fieldClassName} min-h-[120px]`}
              placeholder="Capture the operational context for the assigned team."
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-surface-border bg-surface-overlay text-text-token-secondary hover:bg-surface-raised hover:text-text-token-primary"
            >
              Cancel
            </Button>
            <Button type="submit">Create Action Response</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PortfolioActionModal;
