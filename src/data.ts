/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Device, Customer, Alarm, BillingInvoice, SupportTicket, EventRule, IntegrationSettings } from './types';

export const initialDevices: Device[] = [
  {
    id: 'MIKROTIK-CORE-01',
    name: 'MIKROTIK-CORE-01',
    ip: '192.168.88.1',
    type: 'Router',
    status: 'Online',
    cpuLoad: 18,
    memory: '1GB / 2GB',
    uptime: '12d 06h',
    isMikrotik: true,
    port: 8291,
    username: 'admin',
    password: 'password123'
  },
  {
    id: 'CORE-RTR-NY01',
    name: 'CORE-RTR-NY01',
    ip: '10.0.1.1',
    type: 'Router',
    status: 'Online',
    cpuLoad: 24,
    memory: '12GB / 64GB',
    uptime: '142d 12h'
  },
  {
    id: 'DB-CLUSTER-04',
    name: 'DB-CLUSTER-04',
    ip: '10.0.5.44',
    type: 'Server',
    status: 'High Load',
    cpuLoad: 92,
    memory: '118GB / 128GB',
    uptime: '45d 08h'
  },
  {
    id: 'OLT-ZONE-B',
    name: 'OLT-ZONE-B',
    ip: '10.0.12.2',
    type: 'OLT',
    status: 'Offline',
    cpuLoad: null,
    memory: '--',
    uptime: '0s'
  },
  {
    id: 'EDGE-RTR-CA02',
    name: 'EDGE-RTR-CA02',
    ip: '10.0.2.5',
    type: 'Router',
    status: 'Online',
    cpuLoad: 45,
    memory: '22GB / 64GB',
    uptime: '210d 04h'
  },
  {
    id: 'APP-SRV-01',
    name: 'APP-SRV-01',
    ip: '10.0.4.12',
    type: 'Server',
    status: 'Online',
    cpuLoad: 12,
    memory: '8GB / 32GB',
    uptime: '88d 21h'
  },
  {
    id: 'CORE-RTR-SG01',
    name: 'CORE-RTR-SG01',
    ip: '10.0.1.10',
    type: 'Router',
    status: 'Online',
    cpuLoad: 31,
    memory: '16GB / 64GB',
    uptime: '94d 18h'
  },
  {
    id: 'OLT-ZONE-A',
    name: 'OLT-ZONE-A',
    ip: '10.0.12.1',
    type: 'OLT',
    status: 'Online',
    cpuLoad: 18,
    memory: '4GB / 8GB',
    uptime: '320d 01h'
  },
  {
    id: 'OLT-ZONE-C',
    name: 'OLT-ZONE-C',
    ip: '10.0.12.3',
    type: 'OLT',
    status: 'Online',
    cpuLoad: 22,
    memory: '5GB / 8GB',
    uptime: '12d 04h'
  },
  {
    id: 'RADIUS-SRV-01',
    name: 'RADIUS-SRV-01',
    ip: '10.0.4.30',
    type: 'Server',
    status: 'Online',
    cpuLoad: 15,
    memory: '16GB / 32GB',
    uptime: '412d 11h'
  },
  {
    id: 'DNS-SRV-01',
    name: 'DNS-SRV-01',
    ip: '10.0.4.40',
    type: 'Server',
    status: 'Online',
    cpuLoad: 8,
    memory: '4GB / 16GB',
    uptime: '56d 02h'
  },
  {
    id: 'CORE-RTR-LON01',
    name: 'CORE-RTR-LON01',
    ip: '10.0.1.5',
    type: 'Router',
    status: 'Online',
    cpuLoad: 41,
    memory: '14GB / 64GB',
    uptime: '11d 08h'
  },
  {
    id: 'MGMT-SWITCH-01',
    name: 'MGMT-SWITCH-01',
    ip: '10.0.10.1',
    type: 'Router',
    status: 'Online',
    cpuLoad: 19,
    memory: '2GB / 4GB',
    uptime: '84d 14h'
  }
];

export const initialCustomers: Customer[] = [
  {
    id: 'CUST-8492-A',
    name: 'Acme Corporation',
    serviceType: 'Static IP (/29)',
    servicePlan: 'Business Fiber 1G',
    status: 'Active',
    ip: '203.0.113.10',
    download: '845M',
    upload: '120M'
  },
  {
    id: 'CUST-3910-B',
    name: 'John Doe',
    serviceType: 'PPPoE',
    servicePlan: 'Residential 500M',
    status: 'Active',
    ip: '198.51.100.45',
    download: '12M',
    upload: '1M'
  },
  {
    id: 'CUST-9921-X',
    name: 'Global Logistics LLC',
    serviceType: 'Static IP (/30)',
    servicePlan: 'Business Fiber 500M',
    status: 'Suspended',
    ip: 'No Active Session',
    download: '--',
    upload: '--'
  },
  {
    id: 'CUST-1102-C',
    name: 'Jane Smith',
    serviceType: 'PPPoE',
    servicePlan: 'Residential 1G',
    status: 'Expired',
    ip: 'Session Terminated 2h ago',
    download: '--',
    upload: '--'
  },
  {
    id: 'CUST-4412-K',
    name: 'Bina Nusantara High School',
    serviceType: 'Static IP (/28)',
    servicePlan: 'Edu Connect 200M',
    status: 'Active',
    ip: '203.0.114.15',
    download: '185M',
    upload: '45M'
  },
  {
    id: 'CUST-5219-H',
    name: 'Indo Tech Solutions',
    serviceType: 'Static IP (/29)',
    servicePlan: 'Business Fiber 100M',
    status: 'Active',
    ip: '203.0.113.88',
    download: '94M',
    upload: '30M'
  },
  {
    id: 'CUST-2041-M',
    name: 'Michael Peterson',
    serviceType: 'PPPoE',
    servicePlan: 'Residential 100M',
    status: 'Active',
    ip: '198.51.102.12',
    download: '88M',
    upload: '15M'
  },
  {
    id: 'CUST-7312-W',
    name: 'Wahana Swalayan',
    serviceType: 'PPPoE',
    servicePlan: 'Residential 200M',
    status: 'Active',
    ip: '198.51.102.49',
    download: '141M',
    upload: '22M'
  },
  {
    id: 'CUST-1033-F',
    name: 'Ahmad Fauzi',
    serviceType: 'PPPoE',
    servicePlan: 'Residential 100M',
    status: 'Suspended',
    ip: 'No Active Session',
    download: '--',
    upload: '--'
  },
  {
    id: 'CUST-9011-P',
    name: 'Prima Jaya Abadi',
    serviceType: 'Static IP (/30)',
    servicePlan: 'Business Fiber 1G',
    status: 'Active',
    ip: '203.0.115.4',
    download: '780M',
    upload: '350M'
  }
];

export const initialAlarms: Alarm[] = [
  {
    id: 'ALARM-101',
    priority: 'CRITICAL',
    timestamp: '14:02:45.122 UTC',
    source: 'CORE-RTR-NYC-01',
    location: '192.168.10.1 / Gi0/0/1',
    message: 'BGP Session Down: Neighbor 10.0.0.5 (AS 65001) state changed to IDLE',
    acknowledged: false
  },
  {
    id: 'ALARM-102',
    priority: 'CRITICAL',
    timestamp: '14:01:12.004 UTC',
    source: 'DB-CLUSTER-MAIN',
    location: 'SRV-DB-02',
    message: 'Storage Volume /data at 98% capacity. Immediate action required.',
    acknowledged: false
  },
  {
    id: 'ALARM-103',
    priority: 'WARNING',
    timestamp: '13:58:22.910 UTC',
    source: 'EDGE-SW-LDN-04',
    location: '10.44.2.100 / CPU',
    message: 'High CPU Load: Sustained 85% utilization over 5 minutes.',
    acknowledged: false
  },
  {
    id: 'ALARM-104',
    priority: 'INFO',
    timestamp: '13:45:00.000 UTC',
    source: 'SYS-AUTH-NODE',
    location: 'daemon.log',
    message: 'Scheduled backup completed successfully. Archive size: 4.2GB.',
    acknowledged: true
  },
  {
    id: 'ALARM-105',
    priority: 'WARNING',
    timestamp: '13:30:15.442 UTC',
    source: 'FW-EXT-01',
    location: 'Interface eth1',
    message: 'Interface packet drop rate exceeding 500 pps threshold. Possible minor DDoS vector.',
    acknowledged: false
  },
  {
    id: 'ALARM-106',
    priority: 'CRITICAL',
    timestamp: '12:15:32.110 UTC',
    source: 'OLT-ZONE-B',
    location: '10.0.12.2 / Port GPON1/2',
    message: 'LOS (Loss of Signal) Alarm. Hardware error reported.',
    acknowledged: false
  }
];

export const initialInvoices: BillingInvoice[] = [
  {
    id: 'INV-2026-001',
    customerName: 'Acme Corporation',
    customerId: 'CUST-8492-A',
    amount: 1250.00,
    dueDate: '2026-06-15',
    status: 'Unpaid'
  },
  {
    id: 'INV-2026-002',
    customerName: 'John Doe',
    customerId: 'CUST-3910-B',
    amount: 45.00,
    dueDate: '2026-06-10',
    status: 'Paid',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'INV-2026-003',
    customerName: 'Global Logistics LLC',
    customerId: 'CUST-9921-X',
    amount: 650.00,
    dueDate: '2026-05-25',
    status: 'Overdue'
  },
  {
    id: 'INV-2026-004',
    customerName: 'Jane Smith',
    customerId: 'CUST-1102-C',
    amount: 85.00,
    dueDate: '2026-05-30',
    status: 'Overdue'
  },
  {
    id: 'INV-2026-005',
    customerName: 'Bina Nusantara High School',
    customerId: 'CUST-4412-K',
    amount: 250.00,
    dueDate: '2026-06-12',
    status: 'Paid',
    paymentMethod: 'Bank Transfer'
  },
  {
    id: 'INV-2026-006',
    customerName: 'Indo Tech Solutions',
    customerId: 'CUST-5219-H',
    amount: 150.00,
    dueDate: '2026-06-14',
    status: 'Unpaid'
  }
];

export const initialTickets: SupportTicket[] = [
  {
    id: 'TCK-5521',
    customerId: 'CUST-8492-A',
    customerName: 'Acme Corporation',
    subject: 'Request port status upgrade to full duplex 10G',
    priority: 'High',
    status: 'In Progress',
    createdAt: '2026-05-31 08:20',
    assignedTo: 'NOC Engineer Alpha'
  },
  {
    id: 'TCK-5519',
    customerId: 'CUST-9921-X',
    customerName: 'Global Logistics LLC',
    subject: 'Connection completely offline after power outage',
    priority: 'Emergency',
    status: 'Open',
    createdAt: '2026-05-31 09:12',
    assignedTo: 'Field Technician Lead'
  },
  {
    id: 'TCK-5502',
    customerId: 'CUST-3910-B',
    customerName: 'John Doe',
    subject: 'Billing discrepancy regarding fiber installation fee',
    priority: 'Medium',
    status: 'Resolved',
    createdAt: '2026-05-29 14:15',
    assignedTo: 'Finance Ops Center'
  },
  {
    id: 'TCK-5491',
    customerId: 'CUST-1102-C',
    customerName: 'Jane Smith',
    subject: 'Intermittent signal drop between 18:00 and 21:00 daily',
    priority: 'High',
    status: 'Closed',
    createdAt: '2026-05-28 10:04',
    assignedTo: 'Support L2 Agent'
  }
];

export const initialRules: EventRule[] = [
  { id: 'rule-1', name: 'Customer Up', description: 'PPPoE / DHCP bind event registered successfully', enabled: true, colorClass: 'bg-secondary' },
  { id: 'rule-2', name: 'Customer Down', description: 'Session disconnect timeout or heartbeat lost', enabled: true, colorClass: 'bg-error' },
  { id: 'rule-3', name: 'BGP State Change', description: 'Peer status transition from established or active', enabled: true, colorClass: 'bg-tertiary' },
  { id: 'rule-4', name: 'Device Offline', description: 'Netwatch / ICMP ping failure detection', enabled: true, colorClass: 'bg-error font-bold' }
];

export const initialIntegration: IntegrationSettings = {
  mikrotikIp: '192.168.88.1',
  mikrotikPort: 8728,
  mikrotikUser: 'api_admin',
  telegramBotToken: '123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ',
  telegramChatId: '-1001234567890'
};
