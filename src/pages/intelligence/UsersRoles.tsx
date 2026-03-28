import { useState } from "react";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, X, UserPlus } from "lucide-react";

interface UserRow {
  name: string;
  email: string;
  role: string;
  tenant: string;
  ssoSource: string;
  lastActive: string;
  active: boolean;
}

const userData: UserRow[] = [
  { name: "James Dlamini", email: "j.dlamini@pec.co.za", role: "Admin", tenant: "PEC Internal", ssoSource: "Azure AD", lastActive: "2 min ago", active: true },
  { name: "Sarah Nkosi", email: "s.nkosi@pec.co.za", role: "Operator", tenant: "PEC Internal", ssoSource: "Azure AD", lastActive: "1h ago", active: true },
  { name: "Michael van der Merwe", email: "m.vdmerwe@coj.gov.za", role: "Portfolio Manager", tenant: "City of Johannesburg", ssoSource: "SAML", lastActive: "3h ago", active: true },
  { name: "Nomsa Mthembu", email: "n.mthembu@eskom.co.za", role: "Viewer", tenant: "Eskom Holdings", ssoSource: "SAML", lastActive: "1 day ago", active: true },
  { name: "David Botha", email: "d.botha@tshwane.gov.za", role: "Portfolio Manager", tenant: "Tshwane Metro", ssoSource: "Azure AD", lastActive: "5h ago", active: true },
  { name: "Fatima Patel", email: "f.patel@capetown.gov.za", role: "Viewer", tenant: "Cape Town CBD", ssoSource: "Google", lastActive: "2 days ago", active: false },
  { name: "Thabo Molefe", email: "t.molefe@pec.co.za", role: "Operator", tenant: "PEC Internal", ssoSource: "Azure AD", lastActive: "30 min ago", active: true },
];

interface AuditRow {
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  ip: string;
}

const auditData: AuditRow[] = [
  { timestamp: "2026-03-28 14:32:01", user: "j.dlamini@pec.co.za", action: "Role Changed", resource: "f.patel → Viewer", ip: "196.21.45.12" },
  { timestamp: "2026-03-28 14:28:44", user: "j.dlamini@pec.co.za", action: "User Deactivated", resource: "f.patel@capetown.gov.za", ip: "196.21.45.12" },
  { timestamp: "2026-03-28 13:15:22", user: "s.nkosi@pec.co.za", action: "Login", resource: "Intelligence Console", ip: "196.21.45.18" },
  { timestamp: "2026-03-28 11:02:10", user: "m.vdmerwe@coj.gov.za", action: "Report Exported", resource: "Portfolio — Mar 2026", ip: "41.13.220.5" },
  { timestamp: "2026-03-27 16:45:33", user: "j.dlamini@pec.co.za", action: "User Created", resource: "t.molefe@pec.co.za", ip: "196.21.45.12" },
  { timestamp: "2026-03-27 09:12:08", user: "d.botha@tshwane.gov.za", action: "Login", resource: "Portfolio Console", ip: "41.13.44.102" },
];

const roleBadge = (r: string) => {
  const map: Record<string, string> = {
    Admin: "bg-status-critical/15 text-status-critical border-status-critical/30",
    Operator: "bg-status-info/15 text-status-info border-status-info/30",
    "Portfolio Manager": "bg-status-success/15 text-status-success border-status-success/30",
    Viewer: "bg-surface-overlay text-text-token-secondary border-surface-border",
  };
  return map[r] || map.Viewer;
};

const UsersRoles = () => {
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [editRole, setEditRole] = useState("");
  const [editActive, setEditActive] = useState(true);

  const selectUser = (user: UserRow) => {
    setSelectedUser(user);
    setEditRole(user.role);
    setEditActive(user.active);
  };

  const userColumns: DataTableColumn<UserRow>[] = [
    { key: "name", header: "NAME", sortable: true },
    { key: "email", header: "EMAIL" },
    {
      key: "role", header: "ROLE", align: "center", render: (row) => (
        <Badge className={`${roleBadge(row.role)} text-[0.6rem]`}>{row.role}</Badge>
      ),
    },
    { key: "tenant", header: "TENANT" },
    { key: "ssoSource", header: "SSO", align: "center" },
    { key: "lastActive", header: "LAST ACTIVE", align: "center" },
  ];

  const auditColumns: DataTableColumn<AuditRow>[] = [
    { key: "timestamp", header: "TIMESTAMP", sortable: true },
    { key: "user", header: "USER" },
    { key: "action", header: "ACTION", align: "center" },
    { key: "resource", header: "RESOURCE" },
    { key: "ip", header: "IP ADDRESS", align: "center" },
  ];

  return (
    <div className="space-y-section">
      <div className="flex items-center justify-between">
        <h2 className="text-heading">Users & Roles</h2>
        <Button size="sm" onClick={() => toast.info("Invite user — mock")}>
          <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Invite User
        </Button>
      </div>

      <Tabs defaultValue="users">
        <TabsList className="bg-surface-raised border border-surface-border">
          <TabsTrigger value="users" className="data-[state=active]:bg-surface-overlay">Users</TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-surface-overlay">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-component">
            {/* User list */}
            <DataTable
              columns={userColumns}
              data={userData}
              rowActions={[
                { label: "Edit User", onClick: selectUser },
                { label: "Deactivate", onClick: (row) => toast.info(`${row.name} deactivated — mock`) },
              ]}
            />

            {/* Edit pane */}
            <div className="bg-surface-raised border border-surface-border rounded-lg p-card-pad">
              {selectedUser ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-subhead">{selectedUser.name}</h3>
                    <button onClick={() => setSelectedUser(null)} className="text-text-token-disabled hover:text-text-token-primary">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-small text-text-token-secondary">{selectedUser.email}</p>

                  <div className="space-y-2">
                    <Label className="text-micro text-text-token-disabled">ROLE</Label>
                    <Select value={editRole} onValueChange={setEditRole}>
                      <SelectTrigger className="bg-surface-overlay border-surface-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-surface-overlay border-surface-border">
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Operator">Operator</SelectItem>
                        <SelectItem value="Portfolio Manager">Portfolio Manager</SelectItem>
                        <SelectItem value="Viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-micro text-text-token-disabled">TENANT</Label>
                    <p className="text-body">{selectedUser.tenant}</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-micro text-text-token-disabled">SSO SOURCE</Label>
                    <p className="text-body">{selectedUser.ssoSource}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-micro text-text-token-disabled">ACCOUNT ACTIVE</Label>
                    <Switch checked={editActive} onCheckedChange={setEditActive} />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button size="sm" onClick={() => { toast.success(`${selectedUser.name} updated`); setSelectedUser(null); }}>
                      <Save className="w-3.5 h-3.5 mr-1.5" /> Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full min-h-[200px]">
                  <p className="text-body text-text-token-disabled">Select a user to edit</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <DataTable columns={auditColumns} data={auditData} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UsersRoles;
