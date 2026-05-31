/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface HeaderProps {
  unacknowledgedCount: number;
  systemStatus: 'Healthy' | 'Degraded' | 'Critical';
  onSearchChange: (query: string) => void;
  triggerSimulatedAlert: () => void;
  clearAllAlarms: () => void;
}

export default function Header({
  unacknowledgedCount,
  systemStatus,
  onSearchChange,
  triggerSimulatedAlert,
  clearAllAlarms
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  // Status color mapper
  const getStatusConfig = () => {
    switch (systemStatus) {
      case 'Healthy':
        return {
          textColor: 'text-[#7dffa2]',
          bgColor: 'bg-[#7dffa2]/10',
          borderColor: 'border-[#7dffa2]/30',
          dotColor: 'bg-[#7dffa2]',
          label: 'System Status: Healthy'
        };
      case 'Degraded':
        return {
          textColor: 'text-[#ffda3f]',
          bgColor: 'bg-[#ffda3f]/10',
          borderColor: 'border-[#ffda3f]/30',
          dotColor: 'bg-[#ffda3f]',
          label: 'System Status: Degraded'
        };
      case 'Critical':
        return {
          textColor: 'text-[#ffb4ab]',
          bgColor: 'bg-[#ffb4ab]/10',
          borderColor: 'border-[#ffb4ab]/30',
          dotColor: 'bg-[#ffb4ab]',
          label: 'System Status: Critical'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-zinc-950/80 border-b border-zinc-800/80 flex justify-between items-center px-6 z-30 text-white backdrop-blur-md">
      {/* Brand & Search */}
      <div className="flex items-center gap-6">
        <span className="font-sans text-base font-black text-white tracking-widest uppercase">NetOps Core</span>
        <div className="relative w-72 hidden md:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">search</span>
          <input
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-zinc-900/60 border border-zinc-800 rounded-full py-1.5 pl-9 pr-4 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 placeholder-zinc-600 font-mono transition-all"
            placeholder="Search IPs, MACs, Customers..."
            type="text"
          />
        </div>
      </div>

      {/* Trailing Controls */}
      <div className="flex items-center gap-4">
        {/* Dynamic Status Pill */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusConfig.bgColor} ${statusConfig.borderColor}`}>
          <div className={`w-2 h-2 rounded-full ${statusConfig.dotColor} shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse`}></div>
          <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${statusConfig.textColor}`}>{statusConfig.label}</span>
        </div>

        {/* Icon Action Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800/80 text-zinc-400 hover:text-white transition-colors relative cursor-pointer"
              title="Alert Notifications Feed"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              {unacknowledgedCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-zinc-950 animate-pulse"></span>
              )}
            </button>

            {/* Notifications Dropdown Bubble */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-4 z-50 text-xs text-zinc-200">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-white uppercase tracking-widest text-[10px] font-mono">NOC Monitor Feed</h4>
                  {unacknowledgedCount > 0 && (
                    <button
                      onClick={() => {
                        clearAllAlarms();
                        setShowNotifications(false);
                      }}
                      className="text-white hover:underline hover:text-zinc-300 font-mono font-bold text-[10px]"
                    >
                      Acknowledge All
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {unacknowledgedCount === 0 ? (
                    <p className="text-zinc-500 italic text-center py-4 font-mono">No active alarms needing acknowledgment.</p>
                  ) : (
                    <div className="flex flex-col gap-1.5 font-mono">
                      <p className="text-zinc-400">You have <span className="font-bold text-red-400">{unacknowledgedCount}</span> unacknowledged alarms.</p>
                      <button
                        onClick={() => {
                          setShowNotifications(false);
                        }}
                        className="w-full py-1.5 text-center rounded-xl bg-zinc-800 hover:bg-zinc-700/80 text-white border border-zinc-700 font-semibold cursor-pointer"
                      >
                        Open Alarm Feed Manager
                      </button>
                    </div>
                  )}
                </div>
                <div className="border-t border-zinc-850 mt-3 pt-3 flex justify-between items-center gap-2">
                  <span className="text-[9px] text-zinc-500 font-mono">Simulation:</span>
                  <button
                    onClick={() => {
                      triggerSimulatedAlert();
                    }}
                    className="px-2.5 py-1 bg-zinc-800 text-zinc-200 border border-zinc-750 rounded-lg text-[9px] hover:bg-zinc-700 font-bold tracking-tight transition-all cursor-pointer"
                  >
                    + Trigger Alert
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* DNS Center Status */}
          <button
            onClick={() => alert("NetOps DNS Resolvers are Healthy. Core latency is less than 4ms.")}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800/80 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="DNS Status Audit"
          >
            <span className="material-symbols-outlined text-[20px]">dns</span>
          </button>

          {/* Quick Help Toolkit */}
          <button
            onClick={() => alert("NetOps Core ISP NOC - Guide\n\n1. Use sidebar tabs to switch views.\n3. Add new active OLT routers / subscribers.\n3. Modify Settings rules and watch them take effect live.")}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800/80 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Help Manual"
          >
            <span className="material-symbols-outlined text-[20px]">help</span>
          </button>
        </div>

        {/* User Visual Profile Photo */}
        <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-800 shrink-0 ml-2" title="SYSADMIN Root Profile">
          <img
            alt="User Profile"
            className="w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
          />
        </div>
      </div>
    </header>
  );
}
