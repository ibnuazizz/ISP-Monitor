/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface ReportsViewProps {
  onAddToast: (msg: string, type: 'success' | 'warn') => void;
}

export default function ReportsView({ onAddToast }: ReportsViewProps) {
  const [downloading, setDownloading] = useState(false);

  // Simulated compiling exporter
  const triggerExport = (format: 'PDF' | 'JSON' | 'CSV') => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      onAddToast(`Compiled Operational report in ${format} format successfully compiled for export.`, 'success');
    }, 1500);
  };

  const operationalStats = [
    { label: 'Carrier Link Grade Integrity', value: '99.98% uptime', progress: '99%' },
    { label: 'L3 Backbone Latency Mean', value: '14.2 ms avg', progress: '85%' },
    { label: 'Customer Connection SLA Meets', value: '98.4% nominal', progress: '98%' },
    { label: 'BGP Routing Converge Velocity', value: '0.45s recovery', progress: '95%' }
  ];

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex justify-between items-center bg-[#171f33] border border-[#3c494e]/30 p-4 rounded-lg">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Carrier Telemetry Reports</h2>
          <p className="font-sans text-xs text-[#bbc9cf] mt-1">Export bandwidth SLA analytics, latency matrices, and diagnostic reports.</p>
        </div>

        <div className="flex gap-2">
          <button
            disabled={downloading}
            onClick={() => triggerExport('PDF')}
            className="px-3 py-1.5 rounded bg-[#131b2e] border border-[#3c494e] hover:border-[#00d1ff] text-white hover:text-[#00d1ff] transition-all text-xs font-mono font-bold cursor-pointer disabled:opacity-55"
          >
            Export PDF Record
          </button>
          <button
            disabled={downloading}
            onClick={() => triggerExport('JSON')}
            className="px-3 py-1.5 rounded bg-[#00d1ff] text-black hover:bg-[#a4e6ff] transition-all text-xs font-mono font-bold cursor-pointer disabled:opacity-55"
          >
            {downloading ? 'Compiling JSON...' : 'Download JSON Data'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core SLA Metrics Performance */}
        <div className="bg-[#171f33] border border-[#3c494e]/40 rounded-lg p-5">
          <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-[#3c494e]/30 pb-2">
            ISP SLA Operational Performance
          </h3>
          <div className="space-y-4">
            {operationalStats.map((stat, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#bbc9cf]">{stat.label}</span>
                  <span className="font-mono text-white font-bold">{stat.value}</span>
                </div>
                <div className="w-full bg-[#0b1326] h-2 rounded-full overflow-hidden border border-[#3c494e]/20">
                  <div
                    className="bg-[#00d1ff] h-full rounded-full transition-all duration-1000"
                    style={{ width: stat.progress }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carrier Bandwidth Distribution Chart (Mock SVG columns) */}
        <div className="bg-[#171f33] border border-[#3c494e]/40 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider mb-2">
              Core Backbone Bandwidth allocation
            </h3>
            <p className="font-sans text-xs text-[#bbc9cf]">Aggregate traffic distribution profile across peak and idle hours.</p>
          </div>

          <div className="h-40 flex items-end justify-between gap-2.5 pt-6 relative border-b border-[#3c494e]/40 font-mono text-[9px] text-[#bbc9cf]">
            {/* Hourly columns */}
            {[55, 65, 80, 95, 75, 45, 35, 60, 85, 90, 100, 70].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  className="w-full bg-gradient-to-t from-[#00d1ff]/50 to-[#00d1ff] rounded-t transition-all duration-1000"
                  style={{ height: `${height}%` }}
                  title={`Hour ${i * 2}:00: ${height}% Capacity`}
                />
                <span className="text-[7.5px] font-bold opacity-75">{i * 2}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
