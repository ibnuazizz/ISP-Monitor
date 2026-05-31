/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Customer } from '../types';

interface CustomerManagementViewProps {
  customers: Customer[];
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomerStatus: (customerId: string, newStatus: Customer['status']) => void;
  onDeleteCustomer: (customerId: string) => void;
  searchQuery: string;
}

export default function CustomerManagementView({
  customers,
  onAddCustomer,
  onUpdateCustomerStatus,
  onDeleteCustomer,
  searchQuery
}: CustomerManagementViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  // Form Fields
  const [newCustName, setNewCustName] = useState('');
  const [newCustType, setNewCustType] = useState('PPPoE');
  const [newCustPlan, setNewCustPlan] = useState('Residential 100M');
  const [newCustIp, setNewCustIp] = useState('');

  // Filtering list
  const filteredCustomers = customers.filter((cust) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      cust.name.toLowerCase().includes(query) ||
      cust.id.toLowerCase().includes(query) ||
      cust.servicePlan.toLowerCase().includes(query) ||
      cust.ip.toLowerCase().includes(query);

    return matchesSearch;
  });

  // Pages Math
  const totalItems = filteredCustomers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + itemsPerPage);

  // Compute stats on the fly!
  const totalSubscribersScale = 14285 + (customers.length - 10);
  const activeSessionsCount = customers.filter(c => c.status === 'Active').length;
  const activeSessionsScale = 12492 + (activeSessionsCount - 8);
  const suspendedCount = customers.filter(c => c.status === 'Suspended').length;
  const suspendedScale = 421 + (suspendedCount - 1); // offset from base 1 suspended

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) {
      alert('Please fill out customer name.');
      return;
    }

    const randomId = `CUST-${Math.floor(1000 + Math.random() * 9000)}-${['A', 'B', 'X', 'C'][Math.floor(Math.random() * 4)]}`;

    onAddCustomer({
      id: randomId,
      name: newCustName.trim(),
      serviceType: newCustType,
      servicePlan: newCustPlan,
      status: 'Active',
      ip: newCustIp.trim() || `198.51.100.${Math.floor(10 + Math.random() * 200)}`,
      download: `${Math.floor(20 + Math.random() * 400)}M`,
      upload: `${Math.floor(5 + Math.random() * 100)}M`
    });

    setNewCustName('');
    setNewCustIp('');
    setShowAddModal(false);
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Customer List</h2>
          <p className="font-sans text-sm text-[#bbc9cf] mt-1">Manage broadband subscribers and view real-time session data.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#00d1ff] hover:bg-[#a4e6ff] text-black px-4 py-2 rounded text-xs font-bold flex items-center gap-2 justify-center w-full sm:w-auto cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-sm font-black">person_add</span>
            Add Customer
          </button>
          <button
            onClick={() => alert("Multi-dimensional subscriber search: Query by Customer ID, Plans, or IP addresses.")}
            className="bg-[#171f33] border border-[#3c494e]/50 hover:border-[#00d1ff] transition-colors px-3 py-2 rounded text-xs text-white flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-sm">filter_list</span>
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Bento Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Subscribers */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-5">
            <span className="material-symbols-outlined text-[90px]">group</span>
          </div>
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Total Subscribers</p>
          <p className="font-sans text-3xl font-black text-white">{totalSubscribersScale.toLocaleString()}</p>
          <div className="mt-2 flex items-center gap-1 text-[#7dffa2] font-mono text-xs">
            <span className="material-symbols-outlined text-xs font-bold">trending_up</span>
            <span>+1.2% / 30d</span>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-5">
            <span className="material-symbols-outlined text-[90px]">router</span>
          </div>
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Active Sessions</p>
          <p className="font-sans text-3xl font-black text-white">{activeSessionsScale.toLocaleString()}</p>
          <div className="mt-2 flex items-center gap-1 text-[#7dffa2] font-mono text-xs">
            <span className="material-symbols-outlined text-xs">check_circle</span>
            <span>{Math.round((activeSessionsScale / totalSubscribersScale) * 100)}% Online</span>
          </div>
        </div>

        {/* Suspended Accounts */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-5">
            <span className="material-symbols-outlined text-[90px]">warning</span>
          </div>
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Suspended</p>
          <p className={`font-sans text-3xl font-black ${suspendedScale > 0 ? 'text-[#ffb4ab]' : 'text-white'}`}>{suspendedScale}</p>
          <div className="mt-2 flex items-center gap-1 text-[#ffb4ab]/80 font-mono text-xs">
            <span className="material-symbols-outlined text-xs">money_off</span>
            <span>Billing related</span>
          </div>
        </div>

        {/* Average Throughput */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-5">
            <span className="material-symbols-outlined text-[90px]">speed</span>
          </div>
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Avg Throughput</p>
          <p className="font-sans text-3xl font-black text-white">45<span className="text-sm font-sans font-normal text-[#bbc9cf] ml-1">Gbps</span></p>
          <div className="mt-3 w-full h-1 bg-[#131b2e] rounded-full overflow-hidden">
            <div className="h-full bg-[#00d1ff] w-[45%]"></div>
          </div>
        </div>
      </div>

      {/* Customer Data Table Container */}
      <div className="bg-[#131b2e] rounded border border-[#3c494e]/30 overflow-hidden shadow-lg flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="bg-[#171f33] border-b border-[#3c494e]/30 sticky top-0 z-10">
              <tr className="font-mono text-[10.5px] uppercase tracking-wider text-[#bbc9cf]">
                <th className="py-3 px-4 font-semibold">Customer ID</th>
                <th className="py-3 px-4 font-semibold">Name</th>
                <th className="py-3 px-4 font-semibold">Service Type</th>
                <th className="py-3 px-4 font-semibold">Service Plan</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Current Session Data</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3c494e]/20 text-xs">
              {paginatedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#bbc9cf]/60 italic font-mono">
                    No registered subscribers found matching current search.
                  </td>
                </tr>
              ) : (
                paginatedCustomers.map((cust) => {
                  const isSuspended = cust.status === 'Suspended';
                  const isExpired = cust.status === 'Expired';
                  const rowClass = isSuspended
                    ? 'bg-[#93000a]/5 hover:bg-[#93000a]/10 hover:text-white transition-colors group text-[#ffb4ab]'
                    : isExpired
                    ? 'bg-[#e2be00]/5 hover:bg-[#2d3449]/35 transition-colors group text-[#ffda3f]'
                    : 'hover:bg-[#2d3449]/35 transition-colors group text-[#dae2fd]';

                  return (
                    <tr key={cust.id} className={rowClass}>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#00d1ff]">{cust.id}</td>
                      <td className="py-3.5 px-4 font-bold font-sans">{cust.name}</td>
                      <td className="py-3.5 px-4 text-[#bbc9cf]">{cust.serviceType}</td>
                      <td className="py-3.5 px-4 text-[#dae2fd]">{cust.servicePlan}</td>

                      {/* Status Badges */}
                      <td className="py-3.5 px-4">
                        {cust.status === 'Active' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#7dffa2]/10 text-[#7dffa2] border border-[#7dffa2]/30 font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2]"></span>
                            Active
                          </span>
                        )}
                        {cust.status === 'Suspended' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#93000a]/20 text-[#ffb4ab] border border-[#ffb4ab]/30 font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                            Suspended
                          </span>
                        )}
                        {cust.status === 'Expired' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ffda3f]/10 text-[#ffda3f] border border-[#ffda3f]/30 font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffda3f]"></span>
                            Expired
                          </span>
                        )}
                      </td>

                      {/* Detailed IP Address & arrows download / upload stats */}
                      <td className="py-3.5 px-4 font-mono text-[#bbc9cf]">
                        {isSuspended ? (
                          <span className="italic opacity-60">No Active Session</span>
                        ) : isExpired ? (
                          <span className="italic opacity-60">Session Terminated 2h ago</span>
                        ) : (
                          <div className="flex items-center gap-3">
                            <span title="Assigned Gateway IP">{cust.ip}</span>
                            <div className="flex gap-2 text-[10px] shrink-0">
                              <span className="flex items-center text-[#00d1ff]" title="Download utilization rate">
                                <span className="material-symbols-outlined text-[13px] leading-none">arrow_downward</span>
                                {cust.download}
                              </span>
                              <span className="flex items-center text-[#ffda3f]" title="Upload utilization rate">
                                <span className="material-symbols-outlined text-[13px] leading-none">arrow_upward</span>
                                {cust.upload}
                              </span>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Action Menu drop selector */}
                      <td className="py-3.5 px-4 text-right relative">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setCustomerToDelete(cust);
                            }}
                            className="bg-[#93000a]/10 hover:bg-[#93000a]/30 text-red-400 hover:text-red-300 transition-colors p-1.5 rounded-xl border border-red-500/20 cursor-pointer"
                            title="Hapus Pelanggan"
                          >
                            <span className="material-symbols-outlined text-[16px] leading-none">delete</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveActionsId(activeActionsId === cust.id ? null : cust.id);
                            }}
                            className="text-[#bbc9cf] hover:text-[#00d1ff] transition-colors p-1.5 rounded-xl bg-[#171f33]/80 border border-[#3c494e]/30 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px] leading-none">more_vert</span>
                          </button>
                        </div>

                        {activeActionsId === cust.id && (
                          <div className="absolute right-4 mt-1 w-48 bg-[#171f33] border border-[#3c494e] rounded-xl shadow-2xl z-50 p-1.5 text-left font-sans text-white">
                            <p className="px-2.5 py-1 text-[10px] font-mono text-[#bbc9cf] uppercase tracking-wider border-b border-[#3c494e]/30 pb-1.5 mb-1">
                              Subscriber Account
                            </p>
                            <button
                              disabled={cust.status === 'Active'}
                              onClick={() => {
                                onUpdateCustomerStatus(cust.id, 'Active');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#7dffa2] hover:bg-[#2d3449]/40 rounded-lg text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2]"></span>
                              Activate Sub
                            </button>
                            <button
                              disabled={cust.status === 'Suspended'}
                              onClick={() => {
                                onUpdateCustomerStatus(cust.id, 'Suspended');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#ffb4ab] hover:bg-[#2d3449]/40 rounded-lg text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                              Suspend Acc
                            </button>
                            <button
                              disabled={cust.status === 'Expired'}
                              onClick={() => {
                                onUpdateCustomerStatus(cust.id, 'Expired');
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#ffda3f] hover:bg-[#2d3449]/40 rounded-lg text-left disabled:opacity-30 disabled:hover:bg-transparent"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#ffda3f]"></span>
                              Set Expired
                            </button>
                            <div className="h-px bg-[#3c494e]/30 my-1"></div>
                            <button
                              onClick={() => {
                                setCustomerToDelete(cust);
                                setActiveActionsId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-red-400 hover:bg-red-500/10 rounded-lg text-left font-semibold"
                            >
                              <span className="material-symbols-outlined text-[14px]">delete</span>
                              Hapus Pelanggan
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

        {/* Pagination controls footer */}
        <div className="bg-[#171f33] p-3 border-t border-[#3c494e]/30 flex items-center justify-between mt-auto rounded-b">
          <span className="font-sans text-xs text-[#bbc9cf]">
            Showing <span className="font-bold text-white">{startIndex + 1}</span> to{' '}
            <span className="font-bold text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{' '}
            <span className="font-mono text-[#00d1ff] font-bold">{totalItems}</span> subscribers
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2e3449] hover:text-white disabled:opacity-35 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                    currentPage === p
                      ? 'bg-[#00d1ff]/20 text-[#00d1ff] border border-[#00d1ff]/40 shadow'
                      : 'text-[#bbc9cf] hover:bg-[#1e293b] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2e3449] hover:text-white disabled:opacity-35 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Customer Modal Form */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#171f33] border border-[#3c494e] w-full max-w-md rounded-lg shadow-2xl overflow-hidden text-white">
            <div className="flex justify-between items-center bg-[#0b1326] p-4 border-b border-[#3c494e]/30">
              <h3 className="font-sans font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                <span className="material-symbols-outlined text-[#00d1ff]">person_add</span>
                Enroll Subscriber
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#bbc9cf] hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined font-bold text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 text-xs font-sans">
              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Subscriber Name</label>
                <input
                  required
                  placeholder="e.g. Martha Stewart"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-sans"
                  type="text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Service Access Type</label>
                <select
                  value={newCustType}
                  onChange={(e) => setNewCustType(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff]"
                >
                  <option value="PPPoE">PPPoE Session Auth</option>
                  <option value="Static IP (/29)">Static IP Subnet (/29)</option>
                  <option value="Static IP (/30)">Static IP Gateway (/30)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Provisioned Bandwidth Plan</label>
                <select
                  value={newCustPlan}
                  onChange={(e) => setNewCustPlan(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none"
                >
                  <option value="Residential 100M">Residential FTTH 100M</option>
                  <option value="Residential 500M">Residential FTTH 500M</option>
                  <option value="Residential 1G">Residential Fiber Ultra 1G</option>
                  <option value="Business Fiber 500M">Business Dedicated Symmetrical 500M</option>
                  <option value="Business Fiber 1G">Business Dedicated Symmetrical 1G</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Dynamic Lease / Fixed Gateway IP</label>
                <input
                  placeholder="Leave empty for auto-generated lease"
                  value={newCustIp}
                  onChange={(e) => setNewCustIp(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none focus:border-[#00d1ff] font-mono"
                  type="text"
                />
              </div>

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
                  Provision Subscriber
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Beautiful Stateful Delete Confirmation Overlay */}
      {customerToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 flex flex-col gap-4 shadow-2xl relative animate-scale-up text-left">
            <div className="w-12 h-12 bg-red-950/50 rounded-2xl flex items-center justify-center border border-red-700/40 text-red-400">
              <span className="material-symbols-outlined text-2xl font-bold">delete_forever</span>
            </div>
            <div>
              <h3 className="font-sans font-black text-lg text-white tracking-tight uppercase">Hapus Pelanggan</h3>
              <p className="text-xs text-zinc-400 mt-1 font-sans leading-relaxed">
                Apakah Anda yakin ingin menghapus pelanggan <span className="text-zinc-200 font-bold font-mono">"{customerToDelete.name}"</span>? Akun subscriber dengan IP <span className="text-zinc-200 font-bold font-mono">{customerToDelete.ip}</span> akan dinonaktifkan secara permanen dari server NOC ISP dan database tagihan.
              </p>
            </div>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => {
                  onDeleteCustomer(customerToDelete.id);
                  setCustomerToDelete(null);
                  setActiveActionsId(null);
                }}
                className="flex-1 py-2.5 bg-red-650 hover:bg-red-600 text-white font-bold rounded-xl text-xs transition-all cursor-pointer text-center uppercase tracking-wider font-mono border border-red-500/30"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setCustomerToDelete(null)}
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
