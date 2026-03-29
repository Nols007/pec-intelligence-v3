import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Download, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";
import { toast } from "sonner";

const ResidentialBills = () => {
  const navigate = useNavigate();
  const [historyOpen, setHistoryOpen] = useState(false);
  const selectedUnit = useSelectedUnit();
  const unitContext = `${selectedUnit.unitNumber} - ${selectedUnit.propertyName}`;

  const handleDownloadPdf = () => {
    toast.success(`Statement ready for ${selectedUnit.bills.currentPeriodLabel}.`);
  };

  const handleBillingSupport = () => {
    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext,
        category: "Billing",
        description: `Please review my ${selectedUnit.bills.currentPeriodLabel} bill. I need help checking the utility charges for ${unitContext}.`,
      },
    });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-heading">Bills</h1>

      {/* Current period hero card */}
      <Card className="bg-surface-raised border-surface-border overflow-hidden">
        <div className="p-card-pad border-b border-surface-border">
          <p className="text-micro text-text-token-disabled">CURRENT PERIOD</p>
          <div className="flex items-baseline justify-between mt-2">
            <h2 className="text-display tabular-nums">{selectedUnit.bills.currentAmount}</h2>
          </div>
          <p className="text-small text-text-token-secondary mt-1">
            {selectedUnit.bills.currentPeriodLabel} · {selectedUnit.bills.dueLabel}
          </p>
        </div>

        {/* Line items */}
        <div className="p-card-pad space-y-2">
          {selectedUnit.bills.lineItems.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div>
                <p className="text-body text-text-token-primary">{item.label}</p>
                {item.detail && <p className="text-small text-text-token-disabled">{item.detail}</p>}
              </div>
              <p className="text-body tabular-nums text-text-token-primary">{item.amount}</p>
            </div>
          ))}

          <div className="border-t border-surface-border pt-2 mt-2 flex justify-between">
            <p className="text-subhead text-text-token-primary">Total</p>
            <p className="text-subhead tabular-nums text-text-token-primary">{selectedUnit.bills.currentAmount}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-card-pad pt-0 flex gap-3">
          <Button size="sm" variant="outline" className="flex-1" onClick={handleDownloadPdf}>
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download PDF
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={handleBillingSupport}
          >
            <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
            Something wrong?
          </Button>
        </div>
      </Card>

      {/* Billing history */}
      <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
          <p className="text-micro text-text-token-disabled">BILLING HISTORY</p>
          <ChevronDown className={`w-4 h-4 text-text-token-disabled transition-transform ${historyOpen ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="space-y-2 mt-2">
            {selectedUnit.bills.history.map((bill) => (
              <div key={bill.month} className="flex items-center justify-between py-2 border-b border-surface-border last:border-0">
                <p className="text-body text-text-token-primary">{bill.month}</p>
                <div className="flex items-center gap-3">
                  <p className="text-body tabular-nums text-text-token-primary">{bill.amount}</p>
                  <Badge className={
                    bill.status === "Paid"
                      ? "bg-status-success/15 text-status-success border-status-success/30 text-[0.6rem]"
                      : "bg-status-warning/15 text-status-warning border-status-warning/30 text-[0.6rem]"
                  }>
                    {bill.status === "Paid" ? "✓ Paid" : "Due"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default ResidentialBills;
