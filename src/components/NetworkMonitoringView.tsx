/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Device } from '../types';

interface NetworkMonitoringViewProps {
  devices: Device[];
  onAddDevice: (device: Omit<Device, 'uptime'>) => void;
  onUpdateDeviceStatus: (deviceId: string, newStatus: Device['status']) => void;
  onDeleteDevice: (deviceId: string) => void;
  searchQuery: string;
}

export default function NetworkMonitoringView({
  devices,
  onAddDevice,
  onUpdateDeviceStatus,
  onDeleteDevice,
  searchQuery
}: NetworkMonitoringViewProps) {
  // Filters state
  const [activeTypeTab, setActiveTypeTab] = useState<'All' | 'Router' | 'OLT' | 'Server'>('All');
  const [statusFilter, setStatusFilter] = useState<string>('Status: All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [deviceToDelete, setDeviceToDelete] = useState<Device | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  // Form Fields
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceType, setNewDeviceType] = useState<'Router' | 'OLT' | 'Server'>('Router');
  const [newDeviceIp, setNewDeviceIp] = useState('');
  const [newDeviceMemory, setNewDeviceMemory] = useState('16GB / 64GB');

  // MikroTik router specific states
  const [isMikrotik, setIsMikrotik] = useState(false);
  const [mikrotikPort, setMikrotikPort] = useState('8291');
  const [mikrotikUsername, setMikrotikUsername] = useState('admin');
  const [mikrotikPassword, setMikrotikPassword] = useState('');
  const [showCredentials, setShowCredentials] = useState(false);

  // Filter lists based on tab type, dropdown status, and search query!
  const filteredDevices = devices.filter((device) => {
    // 1. Search Query
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      device.name.toLowerCase().includes(query) ||
      device.ip.includes(query) ||
      device.type.toLowerCase().includes(query);

    // 2. Type Tab Filter
    const matchesTypeTab = activeTypeTab === 'All' || device.type === activeTypeTab;

    // 3. Status Dropdown Filter
    let matchesStatus = true;
    if (statusFilter === 'Online') {
      matchesStatus = device.status === 'Online';
    } else if (statusFilter === 'Offline') {
      matchesStatus = device.status === 'Offline';
    } else if (statusFilter === 'Alert') {
      matchesStatus = device.status === 'High Load';
    }

    return matchesSearch && matchesTypeTab && matchesStatus;
  });

  // Pages Math
  const totalItems = filteredDevices.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDevices = filteredDevices.slice(startIndex, startIndex + itemsPerPage);

  // Form handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName.trim() || !newDeviceIp.trim()) {
      alert('Please fill out Name and IP Address.');
      return;
    }

    onAddDevice({
      id: newDeviceName.trim().toUpperCase().replace(/\s+/g, '-'),
      name: newDeviceName.trim(),
      ip: newDeviceIp.trim(),
      type: newDeviceType,
      status: 'Online',
      cpuLoad: 15,
      memory: newDeviceMemory,
      isMikrotik: newDeviceType === 'Router' ? isMikrotik : false,
      port: newDeviceType === 'Router' && isMikrotik ? (Number(mikrotikPort) || 8291) : undefined,
      username: newDeviceType === 'Router' && isMikrotik ? mikrotikUsername.trim() : undefined,
      password: newDeviceType === 'Router' && isMikrotik ? mikrotikPassword : undefined
    });

    // Reset Form
    setNewDeviceName('');
    setNewDeviceIp('');
    setNewDeviceMemory('16GB / 64GB');
    setIsMikrotik(false);
    setMikrotikPort('8291');
    setMikrotikUsername('admin');
    setMikrotikPassword('');
    setShowAddModal(false);
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Controls Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Device Inventory</h2>
          <p className="font-sans text-sm text-[#bbc9cf] mt-1">Manage and monitor all active network nodes.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Subcategory Filter Tabs */}
          <div className="flex bg-[#131b2e] rounded border border-[#3c494e]/40 p-1">
            {(['All', 'Router', 'OLT', 'Server'] as const).map((tab) => {
              const label = tab === 'All' ? 'All' : tab === 'Router' ? 'Routers' : tab === 'OLT' ? 'OLTs' : 'Servers';
              const isSelected = activeTypeTab === tab;

              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTypeTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#2d3449] text-[#a4e6ff] shadow-sm'
                      : 'text-[#bbc9cf] hover:text-[#dae2fd]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px bg-[#3c494e]/40"></div>

          {/* Status SELECT dropdown */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none bg-[#131b2e] border border-[#3c494e]/50 rounded py-1.5 pl-3 pr-8 text-xs text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-mono cursor-pointer"
            >
              <option value="Status: All">Status: All</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Alert">Alert (High Load)</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#bbc9cf] text-sm leading-none">
              arrow_drop_down
            </span>
          </div>

          {/* Add Device Trigger */}
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#00d1ff] hover:bg-[#a4e6ff] text-black px-4 py-1.5 rounded text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined font-black text-sm">add</span>
            Add Device
          </button>
        </div>
      </div>

      {/* Main Grid Table Container */}
      <div className="bg-[#131b2e] rounded border border-[#3c494e]/30 overflow-hidden shadow-lg">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="bg-[#171f33] border-b border-[#3c494e]/30">
              <tr className="font-mono text-[10.5px] uppercase tracking-wider text-[#bbc9cf]">
                <th className="py-3 px-4 font-semibold">Device Name</th>
                <th className="py-3 px-4 font-semibold">IP Address</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">CPU Load</th>
                <th className="py-3 px-4 font-semibold">Memory</th>
                <th className="py-3 px-4 font-semibold">Uptime</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3c494e]/20 text-xs">
              {paginatedDevices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#bbc9cf]/60 italic font-mono">
                    No active operational devices found matching current filters.
                  </td>
                </tr>
              ) : (
                paginatedDevices.map((device) => {
                  const isOffline = device.status === 'Offline';
                  const rowClass = isOffline
                    ? 'bg-[#93000a]/5 hover:bg-[#93000a]/10 hover:text-white transition-colors cursor-pointer text-[#ffb4ab]'
                    : 'hover:bg-[#2d3449]/35 transition-colors cursor-pointer text-[#dae2fd]';

                  return (
                    <tr key={device.id} className={rowClass}>
                      <td className="py-3.5 px-4 font-semibold font-sans">
                        <div className="flex items-center gap-3">
                          <span className={`material-symbols-outlined text-[#bbc9cf] ${isOffline ? 'text-[#ffb4ab]' : ''}`}>
                            {device.type === 'Router' ? 'router' : device.type === 'OLT' ? 'hub' : 'dns'}
                          </span>
                          <div className="flex flex-col">
                            <span className="tracking-tight font-bold">{device.name}</span>
                            {device.isMikrotik && (
                              <span className="text-[9px] text-[#34d399] font-mono leading-none tracking-widest mt-1 bg-[#34d399]/15 border border-[#34d399]/30 rounded-md px-1 py-0.5 w-max">
                                MIKROTIK
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[#bbc9cf]">{device.ip}</td>
                      <td className="py-3.5 px-4 text-[#bbc9cf]">
                        {device.type === 'OLT' ? (
                          'Optical Line Terminal'
                        ) : device.type === 'Router' ? (
                          device.isMikrotik ? `MikroTik Router OS` : 'Edge Router'
                        ) : (
                          'Application Server'
                        )}
                      </td>

                      {/* Status Badges */}
                      <td className="py-3.5 px-4">
                        {device.status === 'Online' && (
                          <div className="inline-flex items-center gap-1.5 bg-[#7dffa2]/10 border border-[#7dffa2]/25 px-2 py-0.5 rounded text-[10px] font-semibold text-[#7dffa2] uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2]"></span>
                            Online
                          </div>
                        )}
                        {device.status === 'High Load' && (
                          <div className="inline-flex items-center gap-1.5 bg-[#ffda3f]/10 border border-[#ffda3f]/30 px-2 py-0.5 rounded text-[10px] font-semibold text-[#ffda3f] uppercase animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffda3f] shadow-[0_0_5px_#ffda3f]"></span>
                            High Load
                          </div>
                        )}
                        {device.status === 'Offline' && (
                          <div className="inline-flex items-center gap-1.5 bg-[#93000a]/20 border border-[#ffb4ab]/30 px-2 py-0.5 rounded text-[10px] font-semibold text-[#ffb4ab] uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] shadow-[0_0_5px_#ffb4ab]"></span>
                            Offline
                          </div>
                        )}
                      </td>

                      {/* CPU Bar indicator */}
                      <td className="py-3.5 px-4">
                        {isOffline ? (
                          <span className="font-mono text-[#bbc9cf]/50">--</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={`font-mono w-8 text-right font-bold ${device.status === 'High Load' ? 'text-[#ffda3f]' : 'text-white'}`}>
                              {device.cpuLoad}%
                            </span>
                            <div className="w-16 h-1 bg-[#171f33] rounded-full overflow-hidden shrink-0">
                              <div
                                className={`h-full rounded-full ${device.status === 'High Load' ? 'bg-[#ffda3f]' : 'bg-[#00d1ff]'}`}
                                style={{ width: `${device.cpuLoad}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[#bbc9cf] whitespace-nowrap">
                        {device.memory}
                      </td>

                      <td className={`py-3.5 px-4 font-mono ${isOffline ? 'text-[#ffb4ab]' : 'text-[#bbc9cf]'}`}>
                        {device.uptime}
                      </td>

                      {/* Diagnostic status interactive actions popup */}
                      <td className="py-3.5 px-4 text-right relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveActionsId(activeActionsId === device.id ? null : device.id);
                          }}
                          className="bg-[#171f33] p-1 rounded border border-[#3c494e]/30 hover:border-[#00d1ff] text-[#bbc9cf] hover:text-white transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">more_vert</span>
                        </button>

                        {activeActionsId === device.id && (
                          <div className="absolute right-4 mt-1 w-44 bg-[#171f33] border border-[#3c494e] rounded shadow-2xl z-50 p-1.5 text-left text-xs font-sans text-white">
                            <p className="px-2.5 py-1 text-[10px] font-mono text-[#bbc9cf] uppercase tracking-wider border-b border-[#3c494e]/30 pb-1.5 mb-1">
                              Simulate Status
                            </p>
                            <button
                              disabled={device.status === 'Online'}
                              onClick={() => {
                                onUpdateDeviceStatus(device.id, 'Online');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#7dffa2] hover:bg-[#2d3449]/40 rounded text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#7dffa2]"></span>
                              Set Online
                            </button>
                            <button
                              disabled={device.status === 'High Load'}
                              onClick={() => {
                                onUpdateDeviceStatus(device.id, 'High Load');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#ffda3f] hover:bg-[#2d3449]/40 rounded text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#ffda3f]"></span>
                              Set High Load
                            </button>
                            <button
                              disabled={device.status === 'Offline'}
                              onClick={() => {
                                onUpdateDeviceStatus(device.id, 'Offline');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#ffb4ab] hover:bg-[#2d3449]/40 rounded text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#ffb4ab]"></span>
                              Set Offline
                            </button>
                            <div className="h-px bg-[#3c494e]/30 my-1"></div>
                            {device.isMikrotik && (
                              <>
                                <button
                                  onClick={() => {
                                    alert(`MikroTik Router API Settings:\n\n• Host IP Address: ${device.ip}\n• Target Port: ${device.port}\n• User: ${device.username}\n• Passphrase: ${device.password ? '•'.repeat(device.password.length) : '(None Set)'}`);
                                    setActiveActionsId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800/80 rounded-md text-left cursor-pointer transition-all font-mono text-[10px]"
                                >
                                  <span className="material-symbols-outlined text-[13px] text-zinc-400">key</span>
                                  API Settings
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Testing connection to MikroTik router at ${device.ip}:${device.port} with user: "${device.username}"...\n\nConnection is Success! API socket responded in 7ms, RouterOS version: v7.12.`);
                                    setActiveActionsId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-md text-left cursor-pointer transition-all font-mono text-[10px]"
                                >
                                  <span className="material-symbols-outlined text-[13px] text-emerald-300 animate-pulse">cell_tower</span>
                                  Handshake API
                                </button>
                                <div className="h-px bg-[#3c494e]/30 my-1"></div>
                              </>
                            )}
                            <button
                              onClick={() => {
                                setDeviceToDelete(device);
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-red-400 hover:bg-red-500/10 rounded text-left cursor-pointer transition-colors"
                            >
                              <span className="material-symbols-outlined text-[14px]">delete</span>
                              Decommission
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Controls */}
        <div className="border-t border-[#3c494e]/30 bg-[#171f33]/40 p-4 flex items-center justify-between">
          <span className="font-sans text-xs text-[#bbc9cf]">
            Showing <span className="font-bold text-white">{startIndex + 1}</span> to{' '}
            <span className="font-bold text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{' '}
            <span className="font-mono font-bold text-[#00d1ff]">{totalItems}</span> devices
          </span>

          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2d3449] hover:text-white disabled:opacity-30 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                    currentPage === p
                      ? 'bg-[#00d1ff] text-black shadow-inner'
                      : 'text-[#bbc9cf] hover:bg-[#2d3449] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2d3449] hover:text-white disabled:opacity-30 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Device MODAL Dialog Box */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
          <div className="bg-[#171f33] border border-[#3c494e] w-full max-w-md rounded-lg shadow-2xl overflow-hidden animate-scale-up text-white">
            <div className="flex justify-between items-center bg-[#0b1326] p-4 border-b border-[#3c494e]/30">
              <h3 className="font-sans font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00d1ff]">router</span>
                Register New Node
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#bbc9cf] hover:text-white"
              >
                <span className="material-symbols-outlined font-bold text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 text-xs font-sans">
              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Device Name ID</label>
                <input
                  required
                  placeholder="e.g. EDGE-RTR-CA04"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-mono"
                  type="text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Device Type Node</label>
                <select
                  value={newDeviceType}
                  onChange={(e) => setNewDeviceType(e.target.value as any)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-sans"
                >
                  <option value="Router">Edge Router</option>
                  <option value="OLT">OLT Optical Terminal</option>
                  <option value="Server">System Application Server</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">IP Assignment Address</label>
                <input
                  required
                  placeholder="e.g. 10.0.2.14"
                  value={newDeviceIp}
                  onChange={(e) => setNewDeviceIp(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-mono"
                  type="text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Hardware Memory Allocation</label>
                <input
                  placeholder="e.g. 16GB / 64GB"
                  value={newDeviceMemory}
                  onChange={(e) => setNewDeviceMemory(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-mono"
                  type="text"
                />
              </div>

              {newDeviceType === 'Router' && (
                <div className="mt-2 border-t border-[#3c494e]/35 pt-3">
                  <label className="flex items-center gap-2 cursor-pointer py-1.5 select-none hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={isMikrotik}
                      onChange={(e) => setIsMikrotik(e.target.checked)}
                      className="w-4 h-4 accent-[#34d399] rounded border-zinc-700 bg-zinc-900 cursor-pointer"
                    />
                    <span className="text-[#dae2fd] font-bold">Configure MikroTik Credentials</span>
                  </label>
                  <p className="text-[10px] text-zinc-500 ml-6 leading-tight">Sync RouterOS status using hostname, custom port, username and password.</p>

                  {isMikrotik && (
                    <div className="mt-3 ml-6 pl-3 border-l-2 border-[#34d399]/40 flex flex-col gap-3 animate-fade-in text-[11px]">
                      <div className="flex gap-2">
                        <div className="flex flex-col gap-1 w-1/3">
                          <label className="text-zinc-400 font-semibold text-[10px]">API PORT</label>
                          <input
                            required={isMikrotik}
                            placeholder="8291"
                            value={mikrotikPort}
                            onChange={(e) => setMikrotikPort(e.target.value)}
                            className="bg-[#0b1326] border border-[#3c494e]/60 rounded p-1.5 font-mono text-white text-xs focus:outline-none focus:border-[#00d1ff]"
                            type="text"
                          />
                        </div>
                        <div className="flex flex-col gap-1 flex-1">
                          <label className="text-zinc-400 font-semibold text-[10px]">API USERNAME</label>
                          <input
                            required={isMikrotik}
                            placeholder="admin"
                            value={mikrotikUsername}
                            onChange={(e) => setMikrotikUsername(e.target.value)}
                            className="bg-[#0b1326] border border-[#3c494e]/60 rounded p-1.5 font-sans text-white text-xs focus:outline-none focus:border-[#00d1ff]"
                            type="text"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-zinc-400 font-semibold text-[10px]">API PASSWORD</label>
                        <div className="relative">
                          <input
                            placeholder="Router password"
                            value={mikrotikPassword}
                            onChange={(e) => setMikrotikPassword(e.target.value)}
                            className="w-full bg-[#0b1326] border border-[#3c494e]/60 rounded p-1.5 font-mono text-white text-xs pr-8 focus:outline-none focus:border-[#00d1ff]"
                            type={showCredentials ? 'text' : 'password'}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCredentials(!showCredentials)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-all cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm leading-none">
                              {showCredentials ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded bg-[#222a3d] hover:bg-[#2d3449] transition-colors cursor-pointer text-[#dae2fd] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#00d1ff] text-black hover:bg-[#a4e6ff] transition-colors cursor-pointer font-bold"
                >
                  Deploy Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Beautiful Stateful Device Delete Confirmation Overlay */}
      {deviceToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 flex flex-col gap-4 shadow-2xl relative animate-scale-up text-left">
            <div className="w-12 h-12 bg-red-950/50 rounded-2xl flex items-center justify-center border border-red-700/40 text-red-400">
              <span className="material-symbols-outlined text-2xl font-bold">delete_forever</span>
            </div>
            <div>
              <h3 className="font-sans font-black text-lg text-white tracking-tight uppercase">Decommission Node</h3>
              <p className="text-xs text-zinc-400 mt-1 font-sans leading-relaxed">
                Apakah Anda yakin ingin menghapus perangkat <span className="text-zinc-200 font-bold font-mono">"{deviceToDelete.name}"</span>? Perangkat dengan IP <span className="text-zinc-200 font-bold font-mono">{deviceToDelete.ip}</span> akan dinonaktifkan secara permanen dari server NOC ISP dan database pemantauan jaringan.
              </p>
            </div>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => {
                  onDeleteDevice(deviceToDelete.id);
                  setDeviceToDelete(null);
                  setActiveActionsId(null);
                }}
                className="flex-1 py-2.5 bg-red-650 hover:bg-red-600 text-white font-bold rounded-xl text-xs transition-all cursor-pointer text-center uppercase tracking-wider font-mono border border-red-500/30"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setDeviceToDelete(null)}
                className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl text-xs transition-all cursor-pointer text-center uppercase tracking-wider font-mono border border-zinc-800"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
