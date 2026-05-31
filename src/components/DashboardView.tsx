/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Device, Customer, Alarm } from '../types';

interface DashboardViewProps {
  devices: Device[];
  customers: Customer[];
  alarms: Alarm[];
  setActiveTab: (tab: string) => void;
  onAcknowledgeAlarm: (alarmId: string) => void;
}

export default function DashboardView({
  devices,
  customers,
  alarms,
  setActiveTab,
  onAcknowledgeAlarm
}: DashboardViewProps) {
  // Local state for live graph fluctuation
  const [trafficOffset, setTrafficOffset] = useState(0);
  const [radiusLatency, setRadiusLatency] = useState(12);
  const [dhcpLeases, setDhcpLeases] = useState(14);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Periodically fluctuate some live telemetry metrics to simulate real-time NOC feeds
  useEffect(() => {
    const timer = setInterval(() => {
      setTrafficOffset((prev) => (prev + 1) % 100);
      setRadiusLatency((prev) => {
        const offset = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const n = prev + offset;
        return n > 25 ? 25 : n < 9 ? 9 : n;
      });
      setDhcpLeases((prev) => {
        if (Math.random() > 0.8) {
          const change = Math.random() > 0.5 ? 1 : -1;
          const n = prev + change;
          return n > 20 ? 20 : n < 8 ? 8 : n;
        }
        return prev;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  // Compute stats based on the living database!
  // base values derived and responsive to additions or state changes!
  const addedCustomersCount = customers.length - 10; // offset based on initial 10 elements
  const totalCustomersBase = 5240 + (addedCustomersCount > 0 ? addedCustomersCount : 0);
  const activeCustomersCount = customers.filter(c => c.status === 'Active').length;
  const activeCustomersBase = 5100 + (activeCustomersCount - 8); // initially 8 active customers

  // Core Routers calculating dynamically
  const routerList = devices.filter(d => d.type === 'Router');
  const routerOfflineCount = routerList.filter(d => d.status === 'Offline').length;
  // Let's map base 3 offline from screenshot:
  const baseOfflineRouters = 3;
  const finalOfflineRouters = Math.max(0, baseOfflineRouters + routerOfflineCount - 1); // initially 1 router is offline in list, others might go offline
  const coreRoutersOnline = 48 - finalOfflineRouters;

  // OLT Online calculating dynamically
  const oltList = devices.filter(d => d.type === 'OLT');
  const oltOfflineCount = oltList.filter(d => d.status === 'Offline').length;
  const baseTotalOLTs = 12;
  const finalOfflineOLTs = Math.max(0, oltOfflineCount); // initially 1 OLT is offline (OLT-ZONE-B)
  const coreOLTsOnline = baseTotalOLTs - finalOfflineOLTs;

  // Alarms Summary count
  const criticalAlarmsCount = alarms.filter(a => a.priority === 'CRITICAL' && !a.acknowledged).length;
  const warningAlarmsCount = alarms.filter(a => a.priority === 'WARNING' && !a.acknowledged).length;

  // Active unacknowledged alarm list snippet (limit 3)
  const activeAlarmSnippet = alarms.filter(a => !a.acknowledged).slice(0, 3);

  // Sparkline coordinates
  const sparklineData = [20, 18, 22, 15, 19, 10, 12, 5, 8, 2, 6];

  // SVG traffic points mapping (dynamic with slight offset for organic pulse)
  const inPoints = [
    { x: 30, y: 240, label: '00:00' },
    { x: 80, y: 180 + Math.sin(trafficOffset + 1) * 6, label: '02:00' },
    { x: 160, y: 190 + Math.cos(trafficOffset + 2) * 4, label: '04:00' },
    { x: 240, y: 120 + Math.sin(trafficOffset + 3) * 8, label: '08:00' },
    { x: 320, y: 140 + Math.cos(trafficOffset + 4) * 5, label: '10:00' },
    { x: 400, y: 60 + Math.sin(trafficOffset + 5) * 10, label: '12:00' },
    { x: 480, y: 80 + Math.cos(trafficOffset + 6) * 7, label: '14:00' },
    { x: 560, y: 40 + Math.sin(trafficOffset + 7) * 12, label: '16:00' },
    { x: 640, y: 90 + Math.cos(trafficOffset + 8) * 8, label: '18:00' },
    { x: 720, y: 110 + Math.sin(trafficOffset + 9) * 5, label: '20:00' },
    { x: 800, y: 70 + Math.cos(trafficOffset + 10) * 4, label: '22:00' }
  ];

  const outPoints = [
    { x: 30, y: 240 },
    { x: 80, y: 210 + Math.cos(trafficOffset + 1) * 4 },
    { x: 160, y: 220 + Math.sin(trafficOffset + 2) * 2 },
    { x: 240, y: 180 + Math.cos(trafficOffset + 3) * 5 },
    { x: 320, y: 190 + Math.sin(trafficOffset + 4) * 3 },
    { x: 400, y: 150 + Math.cos(trafficOffset + 5) * 7 },
    { x: 480, y: 160 + Math.sin(trafficOffset + 6) * 4 },
    { x: 560, y: 130 + Math.cos(trafficOffset + 7) * 8 },
    { x: 640, y: 160 + Math.sin(trafficOffset + 8) * 5 },
    { x: 720, y: 170 + Math.cos(trafficOffset + 9) * 3 },
    { x: 800, y: 140 + Math.sin(trafficOffset + 10) * 3 }
  ];

  // SVG strings mapping helper
  const inPathLineStr = inPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const inPathAreaStr = `${inPathLineStr} L800,240 L30,240 Z`;

  const outPathLineStr = outPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const outPathAreaStr = `${outPathLineStr} L800,240 L30,240 Z`;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Upper KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Total Customers */}
        <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <span className="font-mono text-[10px] text-[#bbc9cf] uppercase tracking-wider">Total Customers</span>
            <span className="material-symbols-outlined text-[#00d1ff]/50 text-xl">group</span>
          </div>
          <div className="mt-4 relative z-10 flex flex-col">
            <span className="font-sans text-3xl font-black text-white">{totalCustomersBase.toLocaleString()}</span>
            <div className="flex items-center gap-1 mt-1 text-[#7dffa2] font-mono text-[10px]">
              <span className="material-symbols-outlined text-[12px] font-bold">trending_up</span>
              <span>+12 today</span>
            </div>
          </div>
          {/* Decorative background anchor */}
          <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-[#00d1ff]/5 rounded-full blur-xl group-hover:bg-[#00d1ff]/10 transition-colors"></div>
        </div>

        {/* KPI 2: Active Customers */}
        <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <span className="font-mono text-[10px] text-[#bbc9cf] uppercase tracking-wider">Active Customers</span>
            <span className="material-symbols-outlined text-[#7dffa2]/50 text-xl">check_circle</span>
          </div>
          <div className="mt-4 relative z-10 flex flex-col">
            <span className="font-sans text-3xl font-black text-white">{activeCustomersBase.toLocaleString()}</span>
            <div className="flex items-center gap-1 mt-1 text-[#bbc9cf] font-mono text-[10px]">
              <span>97.3% Concurrency</span>
            </div>
          </div>

          {/* Sparkline in Background */}
          <svg className="absolute bottom-0 left-0 w-full h-12 pointer-events-none opacity-30 group-hover:opacity-45 transition-opacity" preserveAspectRatio="none" viewBox="0 0 100 30">
            <defs>
              <linearGradient id="activeSparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#05e777" stopOpacity="0.4"></stop>
                <stop offset="100%" stopColor="#05e777" stopOpacity="0"></stop>
              </linearGradient>
            </defs>
            <path
              d={`M0,20 L10,18 L20,22 L30,15 L40,19 L50,11 L60,12 L70,5 L80,8 L90,2 L100,6 L100,30 L0,30 Z`}
              fill="url(#activeSparkGrad)"
            />
            <path
              d={`M0,20 L10,18 L20,22 L30,15 L40,19 L50,11 L60,12 L70,5 L80,8 L90,2 L100,6`}
              fill="none"
              stroke="#05e777"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* KPI 3: Core Routers */}
        <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <span className="font-mono text-[10px] text-[#bbc9cf] uppercase tracking-wider">Core Routers</span>
            <span className="material-symbols-outlined text-[#ffda3f]/50 text-xl">router</span>
          </div>
          <div className="mt-4 relative z-10 flex flex-col">
            <span className="font-sans text-3xl font-black text-white">
              {coreOnlineCount(coreRoutersOnline)}<span className="text-sm text-[#bbc9cf] font-normal">/48</span>
            </span>
            <div className="flex items-center gap-1 mt-1 text-[#ffda3f] font-mono text-[10px]">
              <span className="w-1.5 h-1.5 bg-[#ffda3f] rounded-full animate-pulse"></span>
              <span>{finalOfflineRouters} Offline</span>
            </div>
          </div>
          {/* Dynamic Progress Indicator Strip */}
          <div className="absolute bottom-0 left-0 w-full h-1 bg-[#2d3449]">
            <div
              className="h-full bg-[#ffda3f] transition-all duration-1000"
              style={{ width: `${(coreRoutersOnline / 48) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* KPI 4: OLT Nodes */}
        <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <span className="font-mono text-[10px] text-[#bbc9cf] uppercase tracking-wider">OLT Nodes</span>
            <span className="material-symbols-outlined text-[#7dffa2]/50 text-xl">hub</span>
          </div>
          <div className="mt-4 relative z-10 flex flex-col">
            <span className="font-sans text-3xl font-black text-white">
              {coreOnlineCount(coreOLTsOnline)}<span className="text-sm text-[#bbc9cf] font-normal">/{baseTotalOLTs}</span>
            </span>
            <div className={`flex items-center gap-1 mt-1 font-mono text-[10px] ${finalOfflineOLTs > 0 ? 'text-[#ffda3f]' : 'text-[#7dffa2]'}`}>
              {finalOfflineOLTs > 0 ? (
                <>
                  <span className="w-1.5 h-1.5 bg-[#ffda3f] rounded-full animate-pulse"></span>
                  <span>{finalOfflineOLTs} Offline</span>
                </>
              ) : (
                <span>100% Operational</span>
              )}
            </div>
          </div>
          {/* Dynamic Progress Indicator Strip */}
          <div className="absolute bottom-0 left-0 w-full h-1 bg-[#2d3449]">
            <div
              className={`h-full transition-all duration-1000 ${finalOfflineOLTs > 0 ? 'bg-[#ffda3f]' : 'bg-[#7dffa2]'}`}
              style={{ width: `${(coreOLTsOnline / baseTotalOLTs) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* KPI 5: Active PPPoE Sessions */}
        <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <span className="font-mono text-[10px] text-[#bbc9cf] uppercase tracking-wider">Active PPPoE</span>
            <span className="material-symbols-outlined text-[#00d1ff]/50 text-xl">compare_arrows</span>
          </div>
          <div className="mt-4 relative z-10 flex flex-col">
            <span className="font-sans text-3xl font-black text-white">4,890</span>
            <div className="flex items-center gap-1 mt-1 text-[#bbc9cf]/80 font-mono text-[10px]">
              <span className="material-symbols-outlined text-[11px] animate-spin font-bold">sync</span>
              <span>Syncing...</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Core telemetry charting modules */}
      <div className="grid grid-cols-12 gap-4">
        
        {/* Aggregate Network Traffic (Spans 8 columns) */}
        <div className="col-span-12 lg:col-span-8 bg-[#1e293b] rounded border border-[#3c494e]/30 flex flex-col min-h-[380px]">
          {/* Header row */}
          <div className="p-4 border-b border-[#3c494e]/20 flex justify-between items-center bg-[#171f33]/40 rounded-t">
            <div>
              <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider">Aggregate Network Traffic</h3>
              <p className="font-mono text-[11px] text-[#bbc9cf] mt-0.5">Last 24 Hours (Gbps telemetry)</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#a4e6ff] rounded-full"></span>
                <span className="font-mono text-[10px] text-[#bbc9cf]">Incoming (Peak: 42.1)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#7dffa2] rounded-full"></span>
                <span className="font-mono text-[10px] text-[#bbc9cf]">Outgoing (Peak: 18.4)</span>
              </div>
            </div>
          </div>

          {/* SVG Chart Frame */}
          <div className="flex-1 p-4 relative min-h-[250px] bg-[#0b1326]/20">
            <svg
              className="w-full h-full"
              preserveAspectRatio="none"
              viewBox="0 0 800 250"
            >
              <defs>
                <linearGradient id="gradIncomingCurve" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a4e6ff" stopOpacity="0.3"></stop>
                  <stop offset="100%" stopColor="#a4e6ff" stopOpacity="0"></stop>
                </linearGradient>
                <linearGradient id="gradOutgoingCurve" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7dffa2" stopOpacity="0.25"></stop>
                  <stop offset="100%" stopColor="#7dffa2" stopOpacity="0"></stop>
                </linearGradient>
                {/* Horizontal mesh grid pattern */}
                <pattern id="nocChartGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <rect width="40" height="40" fill="none" stroke="rgba(133, 147, 153, 0.05)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect width="100%" height="100%" fill="url(#nocChartGrid)" />

              {/* Dynamic Coordinate Indicators Y-Axis */}
              <text fill="#859399" fontFamily="JetBrains Mono" fontSize="9" x="8" y="24">50G</text>
              <text fill="#859399" fontFamily="JetBrains Mono" fontSize="9" x="8" y="125">25G</text>
              <text fill="#859399" fontFamily="JetBrains Mono" fontSize="9" x="8" y="234">0G</text>

              {/* Grid Lines */}
              <line x1="30" y1="120" x2="800" y2="120" stroke="rgba(133, 147, 153, 0.1)" strokeDasharray="3,3" />
              <line x1="30" y1="230" x2="800" y2="230" stroke="rgba(133, 147, 153, 0.15)" />

              {/* Outgoing Traffic Lines & Fills (Success Green theme) */}
              <path className="transition-all duration-1000" d={outPathAreaStr} fill="url(#gradOutgoingCurve)" />
              <path className="transition-all duration-1000" d={outPathLineStr} fill="none" stroke="#7dffa2" strokeWidth="2" strokeLinecap="round" />

              {/* Incoming Traffic Lines & Fills (Cyan Primary theme) */}
              <path className="transition-all duration-1000" d={inPathAreaStr} fill="url(#gradIncomingCurve)" />
              <path className="transition-all duration-1000" d={inPathLineStr} fill="none" stroke="#a4e6ff" strokeWidth="2" strokeLinecap="round" />

              {/* Virtual Interactive Hover Points */}
              {inPoints.map((pt, idx) => {
                if (idx === 0) return null;
                return (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoverIndex === idx ? '6' : '3'}
                      className="fill-[#00d1ff] stroke-[#1e293b] stroke-2 hover:cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setHoverIndex(idx)}
                      onMouseLeave={() => setHoverIndex(null)}
                    />
                    <circle
                      cx={outPoints[idx].x}
                      cy={outPoints[idx].y}
                      r={hoverIndex === idx ? '6' : '3'}
                      className="fill-[#7dffa2] stroke-[#1e293b] stroke-2 hover:cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setHoverIndex(idx)}
                      onMouseLeave={() => setHoverIndex(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Custom Interactive Tooltip Marker Overlay */}
            <div
              className={`absolute top-0 bottom-0 pointer-events-none transition-all duration-150 ${
                hoverIndex !== null ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                left: hoverIndex !== null ? `${(inPoints[hoverIndex].x / 800) * 100}%` : '60%',
                width: '1px',
                borderLeft: '1px dashed #3c494e'
              }}
            >
              {hoverIndex !== null && (
                <div className="absolute top-2 w-32 bg-[#171f33] border border-[#3c494e] p-2 rounded text-[10px] font-mono shadow-lg -translate-x-1/2">
                  <p className="text-white font-bold">{inPoints[hoverIndex].label} GMT</p>
                  <p className="text-[#a4e6ff] mt-0.5">IN: {(inPoints[hoverIndex].y / 5).toFixed(1)} Gbps</p>
                  <p className="text-[#7dffa2]">OUT: {(outPoints[hoverIndex].y / 11).toFixed(1)} Gbps</p>
                </div>
              )}
            </div>

            {/* Hint default marker matching design when no hover */}
            {hoverIndex === null && (
              <div className="absolute top-0 bottom-0 left-[60%] w-px bg-[#3c494e] border-dashed flex flex-col items-center pointer-events-none">
                <div className="absolute top-[60px] w-2 h-2 bg-[#a4e6ff] rounded-full border border-[#1e293b] shadow"></div>
                <div className="absolute top-[150px] w-2 h-2 bg-[#7dffa2] rounded-full border border-[#1e293b] shadow"></div>
                <div className="bg-[#171f33] border border-[#3c494e] p-2 rounded mt-2 ml-32 shadow-xl shrink-0">
                  <p className="font-mono text-[9px] text-[#bbc9cf]">14:30 GMT</p>
                  <p className="font-mono text-[9px] text-[#a4e6ff] font-bold">In: 42.1 Gbps</p>
                  <p className="font-mono text-[9px] text-[#7dffa2] font-bold">Out: 18.4 Gbps</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Alarms and System Health Stack (Spans 4 columns) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
          
          {/* Active Alarms Summary */}
          <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider">Active Alarms</h3>
              <button
                onClick={() => setActiveTab('tickets')}
                className="font-mono text-[11px] text-[#00d1ff] hover:underline"
              >
                View Feed
              </button>
            </div>

            {/* Split count indicators */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-[#93000a]/10 border border-[#ffb4ab]/30 rounded p-2 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-[#ffb4ab]">{criticalAlarmsCount}</span>
                <span className="font-mono text-[9px] text-[#ffb4ab] uppercase tracking-widest mt-0.5">CRITICAL</span>
              </div>
              <div className="bg-[#e2be00]/10 border border-[#ffda3f]/30 rounded p-2 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-[#ffda3f]">{warningAlarmsCount}</span>
                <span className="font-mono text-[9px] text-[#ffda3f] uppercase tracking-widest mt-0.5">WARNING</span>
              </div>
            </div>

            {/* Alarm snippets lists */}
            <div className="space-y-2 flex-1 overflow-y-auto max-h-[140px] pr-1">
              {activeAlarmSnippet.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#bbc9cf]/60 py-6">
                  <span className="material-symbols-outlined text-4xl text-[#7dffa2]">check_circle</span>
                  <p className="italic text-xs mt-2 font-mono">Operations Clean</p>
                </div>
              ) : (
                activeAlarmSnippet.map((alarm) => {
                  const barColor = alarm.priority === 'CRITICAL' ? 'bg-[#ffb4ab]' : 'bg-[#ffda3f]';

                  return (
                    <div
                      key={alarm.id}
                      className="bg-[#171f33] relative pl-3 p-2 rounded border border-[#3c494e]/20 group/row hover:bg-[#222a3d] transition-colors"
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${barColor}`}></div>
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[10px] text-[#a4e6ff] tracking-tight truncate max-w-[130px]">{alarm.source}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9.5px] text-[#bbc9cf]">{alarm.timestamp}</span>
                          <button
                            onClick={() => onAcknowledgeAlarm(alarm.id)}
                            className="opacity-0 group-hover/row:opacity-100 text-[10px] text-[#7dffa2] hover:underline transition-opacity"
                            title="Acknowledge Alert"
                          >
                            ACK
                          </button>
                        </div>
                      </div>
                      <p className="font-sans text-[11.5px] text-[#bbc9cf] truncate mt-0.5" title={alarm.message}>
                        {alarm.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* System Health Status Panel */}
          <div className="bg-[#1e293b] rounded border border-[#3c494e]/30 p-4">
            <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider mb-3">System Health Coordinates</h3>
            <div className="space-y-3">
              {/* Radius Auth Latency */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-[10px] text-[#bbc9cf] uppercase">RADIUS Auth Latency</span>
                  <span className={`font-mono text-[10px] font-bold ${radiusLatency > 18 ? 'text-[#ffda3f]' : 'text-[#7dffa2]'}`}>
                    {radiusLatency}ms
                  </span>
                </div>
                <div className="w-full bg-[#171f33] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      radiusLatency > 18 ? 'bg-[#ffda3f]' : 'bg-[#7dffa2]'
                    }`}
                    style={{ width: `${(radiusLatency / 30) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* DHCP Leases Remaining */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-[10px] text-[#bbc9cf] uppercase">DHCP Leases Remaining</span>
                  <span className="font-mono text-[10px] text-[#ffda3f] font-bold">{dhcpLeases}% (Pool B)</span>
                </div>
                <div className="w-full bg-[#171f33] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-[#ffda3f] h-full rounded-full transition-all duration-300"
                    style={{ width: `${100 - dhcpLeases}%` }} // inverted
                  ></div>
                </div>
              </div>

              {/* Core Memory Usage */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-[10px] text-[#bbc9cf] uppercase">Core Memory Usage</span>
                  <span className="font-mono text-[10px] text-white font-bold">45%</span>
                </div>
                <div className="w-full bg-[#171f33] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#00d1ff] h-full rounded-full" style={{ width: '45%' }}></div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

function coreOnlineCount(val: number): number {
  return val < 0 ? 0 : val;
}
