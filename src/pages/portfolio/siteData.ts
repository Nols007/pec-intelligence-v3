export interface SiteRow {
  name: string;
  status: string;
  activeMeters: number;
  balanceAvg: string;
  consumption: string;
  openAlerts: number;
  lastRead: string;
}

export interface MeterRow {
  meterId: string;
  site: string;
  unit: string;
  type: string;
  stsVersion: string;
  lastRead: string;
  health: string;
}

export const siteData: SiteRow[] = [
  { name: "Sandton Office Park", status: "Active", activeMeters: 12, balanceAvg: "R 86,000", consumption: "4,200 kWh", openAlerts: 4, lastRead: "34 days" },
  { name: "Greenfields Complex", status: "Active", activeMeters: 8, balanceAvg: "R 48,000", consumption: "2,100 kWh", openAlerts: 1, lastRead: "6h ago" },
  { name: "Rosebank Heights", status: "Active", activeMeters: 6, balanceAvg: "R 54,000", consumption: "1,800 kWh", openAlerts: 1, lastRead: "14 days" },
  { name: "Parkview Estate", status: "Active", activeMeters: 4, balanceAvg: "R 26,000", consumption: "980 kWh", openAlerts: 0, lastRead: "3h ago" },
  { name: "Centurion Mall", status: "Active", activeMeters: 10, balanceAvg: "R 162,000", consumption: "6,400 kWh", openAlerts: 2, lastRead: "9 days" },
];

export const allMeters: MeterRow[] = [
  { meterId: "MEL-0042", site: "Sandton Office Park", unit: "Unit 7B", type: "Electricity", stsVersion: "STS-1", lastRead: "34 days", health: "Critical" },
  { meterId: "MEL-0043", site: "Sandton Office Park", unit: "Unit 8A", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MWL-0088", site: "Greenfields Complex", unit: "Unit 23", type: "Water", stsVersion: "—", lastRead: "6h ago", health: "Active" },
  { meterId: "MEL-0101", site: "Rosebank Heights", unit: "Unit 3A", type: "Electricity", stsVersion: "STS-1", lastRead: "14 days", health: "Warning" },
  { meterId: "MEL-0044", site: "Sandton Office Park", unit: "Unit 9C", type: "Electricity", stsVersion: "STS-2", lastRead: "1h ago", health: "Active" },
  { meterId: "MWL-0091", site: "Parkview Estate", unit: "Unit 1A", type: "Water", stsVersion: "—", lastRead: "3h ago", health: "Active" },
  { meterId: "MGA-0003", site: "Parkview Estate", unit: "Unit 2B", type: "Gas", stsVersion: "—", lastRead: "12h ago", health: "Active" },
  { meterId: "MEL-0045", site: "Sandton Office Park", unit: "Unit 11A", type: "Electricity", stsVersion: "STS-1", lastRead: "7 days", health: "Warning" },
  { meterId: "MEL-0102", site: "Centurion Mall", unit: "Store 4", type: "Electricity", stsVersion: "STS-2", lastRead: "9 days", health: "Warning" },
  { meterId: "MWL-0095", site: "Centurion Mall", unit: "Store 8", type: "Water", stsVersion: "—", lastRead: "2h ago", health: "Active" },
];
