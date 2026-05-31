/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import NetworkMonitoringView from './components/NetworkMonitoringView';
import CustomerManagementView from './components/CustomerManagementView';
import BillingView from './components/BillingView';
import TicketsView from './components/TicketsView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';

import { Device, Customer, Alarm, BillingInvoice, SupportTicket, EventRule, IntegrationSettings } from './types';
import {
  initialDevices,
  initialCustomers,
  initialAlarms,
  initialInvoices,
  initialTickets,
  initialRules,
  initialIntegration
} from './data';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'warn';
}

export default function App() {
  // Tabs Selection
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Core Simulation database elements
  const [devices, setDevices] = useState<Device[]>(() => {
    const cached = localStorage.getItem('noc_devices');
    return cached ? JSON.parse(cached) : initialDevices;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const cached = localStorage.getItem('noc_customers');
    return cached ? JSON.parse(cached) : initialCustomers;
  });

  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const cached = localStorage.getItem('noc_alarms');
    return cached ? JSON.parse(cached) : initialAlarms;
  });

  const [invoices, setInvoices] = useState<BillingInvoice[]>(() => {
    const cached = localStorage.getItem('noc_invoices');
    return cached ? JSON.parse(cached) : initialInvoices;
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const cached = localStorage.getItem('noc_tickets');
    return cached ? JSON.parse(cached) : initialTickets;
  });

  const [rules, setRules] = useState<EventRule[]>(() => {
    const cached = localStorage.getItem('noc_rules');
    return cached ? JSON.parse(cached) : initialRules;
  });

  const [settings, setSettings] = useState<IntegrationSettings>(() => {
    const cached = localStorage.getItem('noc_settings');
    return cached ? JSON.parse(cached) : initialIntegration;
  });

  // Global search input query
  const [searchQuery, setSearchQuery] = useState('');

  // Toast Alerts system state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Cache changes to localStorage to mimic persistent full-stack experience
  useEffect(() => {
    localStorage.setItem('noc_devices', JSON.stringify(devices));
    localStorage.setItem('noc_customers', JSON.stringify(customers));
    localStorage.setItem('noc_alarms', JSON.stringify(alarms));
    localStorage.setItem('noc_invoices', JSON.stringify(invoices));
    localStorage.setItem('noc_tickets', JSON.stringify(tickets));
    localStorage.setItem('noc_rules', JSON.stringify(rules));
    localStorage.setItem('noc_settings', JSON.stringify(settings));
  }, [devices, customers, alarms, invoices, tickets, rules, settings]);

  // Toast dynamic trigger helper (automatically disappears in 5 seconds)
  const addToast = (message: string, type: 'success' | 'warn' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Compute unacknowledged alarm counts
  const unacknowledgedAlarmsCount = alarms.filter((a) => !a.acknowledged).length;

  // Compute collective System healthy rating
  const getSimulatedSystemStatus = (): 'Healthy' | 'Degraded' | 'Critical' => {
    const criticalUnack = alarms.filter((a) => a.priority === 'CRITICAL' && !a.acknowledged).length;
    const warningUnack = alarms.filter((a) => a.priority === 'WARNING' && !a.acknowledged).length;

    if (criticalUnack > 0) return 'Critical';
    if (warningUnack > 0) return 'Degraded';
    return 'Healthy';
  };

  const systemStatus = getSimulatedSystemStatus();

  // DEVICING MODIFIERS
  const handleAddDevice = (newDev: Omit<Device, 'uptime'>) => {
    const node: Device = {
      ...newDev,
      uptime: 'Just provisioned'
    };
    setDevices((prev) => [node, ...prev]);
    addToast(`Successfully deplored secondary operational node ${node.name} on IP ${node.ip}.`, 'success');
  };

  const handleUpdateDeviceStatus = (deviceId: string, newStatus: Device['status']) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id === deviceId) {
          const cpu = newStatus === 'Online' ? 22 : newStatus === 'High Load' ? 92 : null;
          const mem = newStatus === 'Online' ? '16GB / 64GB' : newStatus === 'High Load' ? '120GB / 128GB' : '--';
          const up = newStatus === 'Offline' ? '0s' : d.uptime;

          return { ...d, status: newStatus, cpuLoad: cpu, memory: mem, uptime: up };
        }
        return d;
      })
    );

    const matchedDev = devices.find((d) => d.id === deviceId);
    const nName = matchedDev ? matchedDev.name : deviceId;
    const nIP = matchedDev ? matchedDev.ip : '10.0.0.x';

    // TRIGGER REACTIVE ALARM ON CRITICAL EVENT!
    if (newStatus === 'Offline') {
      const isOutageRuleEnabled = rules.find((r) => r.id === 'rule-4')?.enabled ?? true;

      const newAlarm: Alarm = {
        id: `ALARM-${Date.now()}`,
        priority: 'CRITICAL',
        timestamp: 'Just now',
        source: nName,
        location: `${nIP} / API Error`,
        message: `Node Outage: Host ${nName} is unreachable via ICMP echo checks. Link reported down.`,
        acknowledged: false
      };

      setAlarms((prev) => [newAlarm, ...prev]);
      addToast(`CRITICAL: Operational node ${nName} reported offline! Diagnostic alarm created.`, 'warn');

      // Optional Simulated Telegram alerting notification routing
      if (isOutageRuleEnabled && settings.telegramBotToken) {
        addToast(`Telegram bot logged: Alert dispatched successfully to target chat.`, 'success');
      }
    } else if (newStatus === 'High Load') {
      const newAlarm: Alarm = {
        id: `ALARM-${Date.now()}`,
        priority: 'WARNING',
        timestamp: 'Just now',
        source: nName,
        location: `${nIP} / Telemetry`,
        message: `Resource Alert: Host ${nName} experiences high CPU utilization peaking above 90%.`,
        acknowledged: false
      };

      setAlarms((prev) => [newAlarm, ...prev]);
      addToast(`Resource alert reported for node ${nName}. Warning alarm generated.`, 'warn');
    } else {
      addToast(`Carrier node ${nName} successfully returned to standard online operation.`, 'success');
    }
  };

  const handleDeleteDevice = (deviceId: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== deviceId));
    addToast(`Decommissioned operational carrier element ${deviceId} successfully.`, 'success');
  };

  // SUBSCRIBER MODIFIERS
  const handleAddCustomer = (newCust: Customer) => {
    setCustomers((prev) => [newCust, ...prev]);
    addToast(`Successfully provisioned brand broadband subscriber account for ${newCust.name}.`, 'success');
  };

  const handleUpdateCustomerStatus = (customerId: string, newStatus: Customer['status']) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          return { ...c, status: newStatus };
        }
        return c;
      })
    );

    const matchedCust = customers.find((c) => c.id === customerId);
    const cName = matchedCust ? matchedCust.name : customerId;

    if (newStatus === 'Suspended') {
      addToast(`Broadband account representing ${cName} was Suspended. Network session terminated.`, 'warn');
    } else if (newStatus === 'Expired') {
      addToast(`Subcription validity period expired for customer ${cName}. Service downgraded to expired.`, 'warn');
    } else {
      addToast(`Successful re-activation! Broadband session allocated dynamically for ${cName}.`, 'success');
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    addToast(`Deleted subscriber account ID ${customerId} from operational registries.`, 'success');
  };

  // INVOICING PAYMENT PROCESSORS
  const handlePayInvoice = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          return { ...inv, status: 'Paid', paymentMethod: 'Direct Payment NOC' };
        }
        return inv;
      })
    );

    const invoice = invoices.find((i) => i.id === invoiceId);
    if (invoice) {
      addToast(`Transaction Processed! Settlement of $${invoice.amount.toFixed(2)} received for ${invoice.customerName}.`, 'success');

      // Also auto-activate matching suspended user as helper!
      const matchingCustomer = customers.find((c) => c.name === invoice.customerName);
      if (matchingCustomer && matchingCustomer.status === 'Suspended') {
        handleUpdateCustomerStatus(matchingCustomer.id, 'Active');
      }
    }
  };

  // SERVICE TICKETS MODIFIERS
  const handleAddTicket = (newTck: SupportTicket) => {
    setTickets((prev) => [newTck, ...prev]);
    addToast(`Case created: Lodge Ticket ${newTck.id} for subscriber ${newTck.customerName}.`, 'success');
  };

  const handleUpdateTicketStatus = (ticketId: string, newStatus: SupportTicket['status']) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
    addToast(`Ticket ${ticketId} status updated to [${newStatus}].`, 'success');
  };

  // ALARM RECEPTORS
  const handleAcknowledgeAlarm = (alarmId: string) => {
    setAlarms((prev) =>
      prev.map((al) => {
        if (al.id === alarmId) {
          return { ...al, acknowledged: true };
        }
        return al;
      })
    );
    const alarm = alarms.find((a) => a.id === alarmId);
    if (alarm) {
      addToast(`NOC Alarm acknowledged: Clear threat level for ${alarm.source}.`, 'success');
    }
  };

  const handleClearAllAlarms = () => {
    setAlarms((prev) => prev.map((al) => ({ ...al, acknowledged: true })));
    addToast(`Global verification: All pending NOC alarms acknowledged successfully.`, 'success');
  };

  // Trigger test alarms dynamically for nice operator experience
  const triggerSimulatedAlert = () => {
    const randomSources = ['CORE-RTR-NY01', 'OLT-ZONE-A', 'RADIUS-SRV-01', 'DNS-SRV-01', 'DB-CLUSTER-04'];
    const randomLocations = ['10.0.1.1 / Port GPON1', 'Auth Timeout', 'Gateway Failure', 'CPU utilization 99%', 'High disk latency'];
    const randomMessages = [
      'BGP session packet drop high. Multiple duplicate packets registered.',
      'SFP Laser failure reported on primary fiber link interface GPON 1/4.',
      'RADIUS User database check integrity failure. High delay reported.',
      'Core authentication service latency breach. 500 status exception.'
    ];

    const source = randomSources[Math.floor(Math.random() * randomSources.length)];
    const location = randomLocations[Math.floor(Math.random() * randomLocations.length)];
    const message = randomMessages[Math.floor(Math.random() * randomMessages.length)];

    const alarm: Alarm = {
      id: `ALARM-${Date.now()}`,
      priority: Math.random() > 0.5 ? 'CRITICAL' : 'WARNING',
      timestamp: 'Just now',
      source,
      location,
      message,
      acknowledged: false
    };

    setAlarms((prev) => [alarm, ...prev]);
    addToast(`SIMULATION TRIGGERED: Generated dynamic alert for ${source}.`, 'warn');
  };

  // TOGGING RULE EVENTS
  const handleToggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id === ruleId) {
          const nextState = !r.enabled;
          addToast(`Event alert rule [${r.name}] has been ${nextState ? 'ENABLED' : 'DISABLED'}.`, 'success');
          return { ...r, enabled: nextState };
        }
        return r;
      })
    );
  };

  // INTEGRATION SETTINGS SAVE
  const handleSaveSettings = (updated: IntegrationSettings) => {
    setSettings(updated);
    addToast(`Operational configuration settings saved successfully to NOC local storage.`, 'success');
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] min-h-screen selection:bg-[#00d1ff]/20 font-sans">
      {/* Primary Sidebar (Fixed Left Navigation Panel) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSearchQuery(''); // reset search query on tab change
        }}
        unacknowledgedAlarmsCount={unacknowledgedAlarmsCount}
      />

      {/* Global Top Navbar */}
      <Header
        unacknowledgedCount={unacknowledgedAlarmsCount}
        systemStatus={systemStatus}
        onSearchChange={(q) => setSearchQuery(q)}
        triggerSimulatedAlert={triggerSimulatedAlert}
        clearAllAlarms={handleClearAllAlarms}
      />

      {/* Primary Floating Toast Alerts Container */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-md shadow-2xl flex items-start gap-3 border transition-all duration-300 animate-slide-up ${
              t.type === 'warn'
                ? 'bg-[#93000a] text-[#ffb4ab] border-[#ffb4ab]/40'
                : 'bg-[#171f33] text-[#dae2fd] border-[#3c494e]'
            }`}
          >
            <span className="material-symbols-outlined shrink-0 text-lg leading-none mt-0.5">
              {t.type === 'warn' ? 'error' : 'task_alt'}
            </span>
            <div className="flex-1 text-xs">
              <p className="font-semibold leading-relaxed font-sans">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="text-[#bbc9cf] hover:text-white shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm font-bold leading-none">close</span>
            </button>
          </div>
        ))}
      </div>

      {/* Principal Dashboard Frame */}
      <main className="ml-64 mt-16 p-6 min-h-[calc(100vh-4rem)]">
        {/* Render selected tabs views */}
        {activeTab === 'dashboard' && (
          <DashboardView
            devices={devices}
            customers={customers}
            alarms={alarms}
            setActiveTab={setActiveTab}
            onAcknowledgeAlarm={handleAcknowledgeAlarm}
          />
        )}

        {activeTab === 'monitoring' && (
          <NetworkMonitoringView
            devices={devices}
            onAddDevice={handleAddDevice}
            onUpdateDeviceStatus={handleUpdateDeviceStatus}
            onDeleteDevice={handleDeleteDevice}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'customers' && (
          <CustomerManagementView
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomerStatus={handleUpdateCustomerStatus}
            onDeleteCustomer={handleDeleteCustomer}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'billing' && (
          <BillingView invoices={invoices} onPayInvoice={handlePayInvoice} searchQuery={searchQuery} />
        )}

        {activeTab === 'tickets' && (
          <TicketsView
            tickets={tickets}
            customers={customers}
            onAddTicket={handleAddTicket}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'reports' && <ReportsView onAddToast={addToast} />}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            rules={rules}
            onSaveSettings={handleSaveSettings}
            onToggleRule={handleToggleRule}
            onAddToast={addToast}
          />
        )}
      </main>
    </div>
  );
}
