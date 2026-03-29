import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Plus, Phone, Mail, Clock } from "lucide-react";
import { toast } from "sonner";
import { useSelectedUnit, type ResidentialSupportTicket } from "@/lib/residential/selectedUnit";
import { useLocation } from "react-router-dom";

type SupportNavigationState = {
  openNewQuery?: boolean;
  category?: string;
  description?: string;
  issueType?: string;
  unitContext?: string;
};

const issueTypeOptions = [
  "No power",
  "No water",
  "Meter issue",
  "Billing query",
  "Gas issue",
  "Other",
] as const;

const ResidentialSupport = () => {
  const location = useLocation();
  const selectedUnit = useSelectedUnit();
  const [tickets, setTickets] = useState<ResidentialSupportTicket[]>(selectedUnit.support.initialTickets);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [issueType, setIssueType] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const supportPhoneHref = `tel:${selectedUnit.support.phone.replace(/\s+/g, "")}`;
  const unitContext = `${selectedUnit.unitNumber} - ${selectedUnit.propertyName}`;
  const navigationState = (location.state ?? null) as SupportNavigationState | null;

  useEffect(() => {
    setTickets(selectedUnit.support.initialTickets);
    setCategory("");
    setDescription("");
    setIssueType("");
    setSheetOpen(false);
  }, [selectedUnit]);

  useEffect(() => {
    if (!navigationState?.openNewQuery) return;

    setCategory(navigationState.category ?? "");
    setDescription(navigationState.description ?? "");
    setIssueType(navigationState.issueType ?? "");
    setSheetOpen(true);
  }, [navigationState]);

  const handleSubmit = () => {
    if (category === "Report Issue" && !issueType) {
      toast.error("Please select an issue type");
      return;
    }

    if (!category || !description.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    const ticketTitle = category === "Report Issue" && issueType
      ? `Report Issue — ${issueType}`
      : `${category} query`;

    const newTicket: ResidentialSupportTicket = {
      id: `TKT-${String(tickets.length + 1).padStart(3, "0")}`,
      title: ticketTitle,
      category,
      opened: new Date().toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }),
      status: "Open",
      lastUpdate: "Just now — Submitted",
    };
    setTickets([newTicket, ...tickets]);
    setCategory("");
    setDescription("");
    setIssueType("");
    setSheetOpen(false);
    toast.success("Query submitted successfully");
  };

  const statusColor = (s: ResidentialSupportTicket["status"]) => {
    if (s === "Resolved") return "bg-status-success/15 text-status-success border-status-success/30";
    if (s === "In Progress") return "bg-status-info/15 text-status-info border-status-info/30";
    return "bg-status-warning/15 text-status-warning border-status-warning/30";
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-heading">Support</h1>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Log a New Query
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="bg-surface-raised border-surface-border rounded-t-2xl">
            <SheetHeader>
              <SheetTitle className="text-heading text-text-token-primary">New Support Query</SheetTitle>
            </SheetHeader>
            <div className="space-y-4 mt-4">
              <div className="rounded-xl border border-surface-border bg-surface-base p-3">
                <p className="text-micro text-text-token-disabled">CONTEXT</p>
                <p className="mt-1 text-small text-text-token-primary">{navigationState?.unitContext ?? unitContext}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-small text-text-token-secondary">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="bg-surface-base border-surface-border">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-overlay border-surface-border">
                    <SelectItem value="Billing">Billing</SelectItem>
                    <SelectItem value="Meter">Meter</SelectItem>
                    <SelectItem value="Payment">Payment</SelectItem>
                    <SelectItem value="Technical">Technical</SelectItem>
                    <SelectItem value="Inspection Request">Inspection Request</SelectItem>
                    <SelectItem value="Report Issue">Report Issue</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {category === "Report Issue" && (
                <div className="space-y-2">
                  <Label className="text-small text-text-token-secondary">Issue type</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {issueTypeOptions.map((option) => (
                      <Button
                        key={option}
                        type="button"
                        variant={issueType === option ? "default" : "outline"}
                        className="justify-start"
                        onClick={() => setIssueType(option)}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-small text-text-token-secondary">Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your issue..."
                  className="bg-surface-base border-surface-border text-text-token-primary placeholder:text-text-token-disabled min-h-[100px]"
                />
              </div>
              <Button className="w-full" onClick={handleSubmit}>Submit Query</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Open tickets */}
      {tickets.length > 0 && (
        <div>
          <p className="text-micro text-text-token-disabled mb-3">OPEN TICKETS</p>
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <Card key={ticket.id} className="p-card-pad bg-surface-raised border-surface-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-body text-text-token-primary font-medium">{ticket.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-text-token-disabled" />
                      <p className="text-small text-text-token-secondary">Opened: {ticket.opened}</p>
                    </div>
                    <p className="text-small text-text-token-secondary mt-1">Last update: {ticket.lastUpdate}</p>
                  </div>
                  <Badge className={`${statusColor(ticket.status)} text-[0.6rem] shrink-0`}>{ticket.status}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Contact options */}
      <div>
        <p className="text-micro text-text-token-disabled mb-3">CONTACT OPTIONS</p>
        <div className="space-y-2">
          <a href={supportPhoneHref} className="flex items-center gap-3 p-3 rounded-lg bg-surface-raised border border-surface-border hover:bg-surface-overlay transition-colors">
            <Phone className="w-4 h-4 text-accent-brand" />
            <div>
              <p className="text-body text-text-token-primary">National: {selectedUnit.support.phone}</p>
              <p className="text-small text-text-token-secondary">Tap to call</p>
            </div>
          </a>
          <a href={`mailto:${selectedUnit.support.email}`} className="flex items-center gap-3 p-3 rounded-lg bg-surface-raised border border-surface-border hover:bg-surface-overlay transition-colors">
            <Mail className="w-4 h-4 text-accent-brand" />
            <div>
              <p className="text-body text-text-token-primary">Email support</p>
              <p className="text-small text-text-token-secondary">Tap to compose</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResidentialSupport;
