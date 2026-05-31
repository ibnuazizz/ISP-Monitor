/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SupportTicket, Customer } from '../types';

interface TicketsViewProps {
  tickets: SupportTicket[];
  customers: Customer[];
  onAddTicket: (ticket: SupportTicket) => void;
  onUpdateTicketStatus: (ticketId: string, newStatus: SupportTicket['status']) => void;
  searchQuery: string;
}

export default function TicketsView({
  tickets,
  customers,
  onAddTicket,
  onUpdateTicketStatus,
  searchQuery
}: TicketsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterPriority, setFilterPriority] = useState<string>('All');

  // Form Fields
  const [selectedCustId, setSelectedCustId] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketPriority, setTicketPriority] = useState<'Low' | 'Medium' | 'High' | 'Emergency'>('Medium');
  const [ticketAssignee, setTicketAssignee] = useState('NOC Engineer Alpha');

  // Filter core tickets
  const filteredTickets = tickets.filter((tck) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      tck.customerName.toLowerCase().includes(query) ||
      tck.id.toLowerCase().includes(query) ||
      tck.subject.toLowerCase().includes(query);

    const matchesStatus = filterStatus === 'All' || tck.status === filterStatus;
    const matchesPriority = filterPriority === 'All' || tck.priority === filterPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustId || !ticketSubject.trim()) {
      alert('Please select a subscriber and formulate a subject heading.');
      return;
    }

    const matchedCustomer = customers.find((c) => c.id === selectedCustId);
    const customerName = matchedCustomer ? matchedCustomer.name : 'Unknown subscriber';

    const cleanId = `TCK-${Math.floor(5520 + Math.random() * 500)}`;

    onAddTicket({
      id: cleanId,
      customerId: selectedCustId,
      customerName,
      subject: ticketSubject.trim(),
      priority: ticketPriority,
      status: 'Open',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      assignedTo: ticketAssignee
    });

    setTicketSubject('');
    setSelectedCustId('');
    setShowAddModal(false);
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Tickets Dispatch Panel</h2>
          <p className="font-sans text-sm text-[#bbc9cf] mt-1">Audit active service reports, assign workloads, and update subscribers status.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-[#00d1ff] hover:bg-[#a4e6ff] text-black px-4 py-2 rounded text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md self-stretch sm:self-auto justify-center"
        >
          <span className="material-symbols-outlined font-black text-sm">add_circle</span>
          Create Ticket Case
        </button>
      </div>

      {/* Sorting Control Header */}
      <div className="bg-[#171f33] rounded border border-[#3c494e]/30 p-4 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Status Filters dropdown */}
          <div className="flex flex-col gap-1.5 min-w-[120px]">
            <label className="font-mono text-[9px] text-[#bbc9cf] uppercase tracking-wider">Status State</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#0b1326] border border-[#3c494e]/50 rounded py-1.5 px-3 text-xs text-[#dae2fd] cursor-pointer focus:outline-none focus:border-[#00d1ff]"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          {/* Priority filter dropdown */}
          <div className="flex flex-col gap-1.5 min-w-[120px]">
            <label className="font-mono text-[9px] text-[#bbc9cf] uppercase tracking-wider">Severity Level</label>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="bg-[#0b1326] border border-[#3c494e]/50 rounded py-1.5 px-3 text-xs text-[#dae2fd] cursor-pointer focus:outline-none focus:border-[#00d1ff]"
            >
              <option value="All">All Severities</option>
              <option value="Emergency">🚨 Emergency</option>
              <option value="High">🔴 High</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Low">🟢 Low</option>
            </select>
          </div>
        </div>

        <span className="font-mono text-xs text-[#90caf9]">
          Active Service Tickets: <span className="font-bold text-white">{filteredTickets.length}</span> Listed Cases
        </span>
      </div>

      {/* Grid List layout of Tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTickets.length === 0 ? (
          <div className="col-span-2 py-16 text-center text-[#bbc9cf]/60 italic font-mono bg-[#131b2e] rounded border border-[#3c494e]/20 shadow">
            No active dispatch tickets registered matching selection.
          </div>
        ) : (
          filteredTickets.map((t) => {
            const isEmergency = t.priority === 'Emergency';
            const isHigh = t.priority === 'High';
            const isClosed = t.status === 'Closed' || t.status === 'Resolved';

            return (
              <div
                key={t.id}
                className={`bg-[#171f33] border rounded p-4 flex flex-col gap-3 relative overflow-hidden transition-all duration-150 hover:bg-[#222a3d]/70 ${
                  isClosed
                    ? 'border-[#3c494e]/25 opacity-75'
                    : isEmergency
                    ? 'border-[#93000a] bg-[#93000a]/5 shadow-sm shadow-[#93000a]/10'
                    : 'border-[#3c494e]/45'
                }`}
              >
                {/* Visual Priority bar decoration */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    isEmergency ? 'bg-[#93000a]' : isHigh ? 'bg-[#ffb4ab]' : 'bg-[#00d1ff]'
                  }`}
                />

                <div className="flex justify-between items-start pl-1">
                  <span className="font-mono text-[11px] font-bold text-[#00d1ff] bg-[#00d1ff]/5 px-2 py-0.5 rounded border border-[#00d1ff]/20">
                    {t.id}
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Priority badge */}
                    <span
                      className={`font-mono text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        isEmergency
                          ? 'bg-[#93000a]/30 text-[#ffb4ab] border border-[#ffb4ab]/30'
                          : isHigh
                          ? 'bg-[#ffb4ab]/10 text-[#ffb4ab]'
                          : 'bg-[#222a3d] text-[#bbc9cf]'
                      }`}
                    >
                      {t.priority}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`font-mono text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        t.status === 'Open'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-400/20 animate-pulse'
                          : t.status === 'In Progress'
                          ? 'bg-[#ffda3f]/10 text-[#ffda3f]'
                          : 'bg-[#7dffa2]/10 text-[#7dffa2]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>

                <div className="pl-1">
                  <h4 className="font-sans text-xs text-white font-bold tracking-tight line-clamp-1" title={t.subject}>
                    {t.subject}
                  </h4>
                  <p className="font-sans text-[11.5px] text-[#bbc9cf] mt-1">
                    Subscriber: <strong className="text-[#dae2fd]">{t.customerName}</strong>{' '}
                    <span className="font-mono text-[10.5px] text-[#bbc9cf]/70">({t.customerId})</span>
                  </p>
                </div>

                <div className="border-t border-[#3c494e]/30 pt-3 mt-1 flex justify-between items-center pl-1 text-[11px]">
                  <span className="font-mono text-[#bbc9cf] text-[9.5px]">Assigned to: {t.assignedTo}</span>

                  <div className="flex gap-1.5">
                    {t.status !== 'Resolved' && t.status !== 'Closed' && (
                      <>
                        <button
                          onClick={() => onUpdateTicketStatus(t.id, 'In Progress')}
                          disabled={t.status === 'In Progress'}
                          className="px-2 py-0.5 rounded border border-[#3c494e] hover:bg-[#ffda3f] hover:text-black transition-all font-mono text-[9px] font-bold disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#bbc9cf]"
                        >
                          Work
                        </button>
                        <button
                          onClick={() => onUpdateTicketStatus(t.id, 'Resolved')}
                          className="px-2 py-0.5 rounded border border-[#3c494e] hover:bg-[#7dffa2] hover:text-black transition-all font-mono text-[9px] font-bold"
                        >
                          Resolve
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Ticket dialog MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#171f33] border border-[#3c494e] w-full max-w-md rounded-lg shadow-2xl overflow-hidden text-white">
            <div className="flex justify-between items-center bg-[#0b1326] p-4 border-b border-[#3c494e]/20">
              <h3 className="font-sans font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                <span className="material-symbols-outlined text-[#00d1ff]">confirmation_number</span>
                Lodge Dispatch Ticket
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
                <label className="text-[#bbc9cf] font-semibold">Select Subscriber Account</label>
                <select
                  required
                  value={selectedCustId}
                  onChange={(e) => setSelectedCustId(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd]"
                >
                  <option value="">-- Choose Account --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Support ticket subject issue</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Backbone link ping fluctuating or authentication timed out..."
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd] focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Priority severity rating</label>
                <select
                  value={ticketPriority}
                  onChange={(e) => setTicketPriority(e.target.value as any)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd]"
                >
                  <option value="Low">Low - Informational query</option>
                  <option value="Medium">Medium - Regular support request</option>
                  <option value="High">High - Threshold drop/intermittent bottleneck</option>
                  <option value="Emergency">🚨 EMERGENCY - Critical customer offline</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Assign NOC Agent</label>
                <select
                  value={ticketAssignee}
                  onChange={(e) => setTicketAssignee(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2 text-[#dae2fd]"
                >
                  <option value="NOC Engineer Alpha">Alpha Team L1</option>
                  <option value="Field Technician Lead">Field Tech Lead L3</option>
                  <option value="Finance Ops Center">Billing Specialist L2</option>
                  <option value="Senior Core Administrator">Core Network Architect L4</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded bg-[#222a3d] hover:bg-[#2d3449] transition-colors cursor-pointer text-[#dae2fd]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#00d1ff] text-black hover:bg-[#a4e6ff] transition-colors cursor-pointer font-bold"
                >
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
