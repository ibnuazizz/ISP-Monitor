/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unacknowledgedAlarmsCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, unacknowledgedAlarmsCount }: SidebarProps) {
  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: 'dashboard' },
    { id: 'monitoring', name: 'Network Monitoring', icon: 'router' },
    { id: 'customers', name: 'Customer Management', icon: 'group' },
    { id: 'billing', name: 'Billing', icon: 'payments' },
    { id: 'tickets', name: 'confirmation_number', nameLabel: 'Tickets', icon: 'confirmation_number' },
    { id: 'reports', name: 'Reports', icon: 'assessment' },
    { id: 'settings', name: 'Settings', icon: 'settings' },
  ];

  return (
    <nav className="w-64 h-screen fixed left-0 top-0 bg-[#171f33] border-r border-[#3c494e]/30 flex flex-col py-4 z-40 text-[#dae2fd]">
      {/* Brand Header */}
      <div className="px-6 pb-6 border-b border-zinc-800/60 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-700 text-white shadow-inner">
          <span className="material-symbols-outlined font-semibold text-2xl">admin_panel_settings</span>
        </div>
        <div>
          <h1 className="font-sans text-xl font-black tracking-tighter text-white uppercase flex items-center gap-1.5">
            ISP NOC
          </h1>
          <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest leading-none">Global Operations</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <ul className="flex-1 overflow-y-auto px-3 space-y-1">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          const label = tab.nameLabel || tab.name;

          return (
            <li key={tab.id}>
              <button
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isSelected
                    ? 'text-white bg-zinc-900 border-l-[3px] border-white font-semibold shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border-l-[3px] border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-lg"
                    style={{ fontVariationSettings: isSelected ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {tab.icon}
                  </span>
                  <span className="font-sans text-sm tracking-tight">{label}</span>
                </div>

                {/* Alarm Badge on Dashboard / Network Monitoring / Tickets */}
                {tab.id === 'tickets' && (
                  <span className="text-[10px] bg-zinc-800 border border-zinc-700/80 px-1.5 py-0.5 rounded-md text-zinc-300 font-mono">
                    4 Open
                  </span>
                )}
                
                {tab.id === 'monitoring' && unacknowledgedAlarmsCount > 0 && (
                  <span className="text-[10px] bg-red-950 border border-red-700/50 px-1.5 py-0.5 rounded-md text-red-400 font-mono animate-pulse">
                    {unacknowledgedAlarmsCount}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Admin Information Footprint */}
      <div className="px-6 pt-4 border-t border-zinc-800/60 mt-auto flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-700/80 flex items-center justify-center overflow-hidden">
          <span className="material-symbols-outlined text-white text-xl">person</span>
        </div>
        <div className="min-w-0">
          <p className="font-sans text-xs font-bold text-zinc-200 truncate">SYADMIN_ROOT</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(16,185,129,0.6)]"></span>
            <span className="font-mono text-[9px] text-emerald-400 uppercase tracking-widest leading-none">Active Session</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
