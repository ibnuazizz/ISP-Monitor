/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Device {
  id: string;
  name: string;
  ip: string;
  type: 'Router' | 'OLT' | 'Server';
  status: 'Online' | 'High Load' | 'Offline';
  cpuLoad: number | null; // null if offline
  memory: string; // e.g., "12GB / 64GB" or "--" if offline
  uptime: string; // e.g., "142d 12h" or "0s" if offline
  isMikrotik?: boolean;
  port?: number;
  username?: string;
  password?: string;
}

export interface Customer {
  id: string;
  name: string;
  serviceType: string; // e.g. "Static IP (/29)", "PPPoE", "Static IP (/30)"
  servicePlan: string; // e.g. "Business Fiber 1G", "Residential 500M"
  status: 'Active' | 'Suspended' | 'Expired';
  ip: string;
  download: string; // e.g., "845M"
  upload: string; // e.g., "120M"
}

export interface Alarm {
  id: string;
  priority: 'CRITICAL' | 'WARNING' | 'INFO';
  timestamp: string; // UTC or Relative
  source: string; // e.g. "CORE-RTR-NYC-01"
  location: string; // e.g. "192.168.10.1 / Gi0/0/1"
  message: string;
  acknowledged: boolean;
}

export interface BillingInvoice {
  id: string;
  customerName: string;
  customerId: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  paymentMethod?: string;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  priority: 'Low' | 'Medium' | 'High' | 'Emergency';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  assignedTo: string;
}

export interface EventRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  colorClass: string;
}

export interface IntegrationSettings {
  mikrotikIp: string;
  mikrotikPort: number;
  mikrotikUser: string;
  telegramBotToken: string;
  telegramChatId: string;
}
