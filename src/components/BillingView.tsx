/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BillingInvoice } from '../types';

interface BillingViewProps {
  invoices: BillingInvoice[];
  onPayInvoice: (invoiceId: string) => void;
  searchQuery: string;
}

export default function BillingView({ invoices, onPayInvoice, searchQuery }: BillingViewProps) {
  const [filter, setFilter] = useState<'All' | 'Paid' | 'Unpaid' | 'Overdue'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter core invoices
  const filteredInvoices = invoices.filter((inv) => {
    // Search matching
    const matchesSearch =
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerId.toLowerCase().includes(searchQuery.toLowerCase());

    // Status matching
    const matchesStatus = filter === 'All' || inv.status === filter;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalItems = filteredInvoices.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + itemsPerPage);

  // Financial aggregates
  const totalPaidSum = invoices.filter((i) => i.status === 'Paid').reduce((sum, item) => sum + item.amount, 0);
  const totalOutstandingSum = invoices.filter((i) => i.status !== 'Paid').reduce((sum, item) => sum + item.amount, 0);
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Billing & Ledger Accounts</h2>
          <p className="font-sans text-sm text-[#bbc9cf] mt-1">Audit billing cycles, process invoice payments, and review outstanding accounts.</p>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Paid Invoices */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4">
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Processed Payments</p>
          <p className="font-sans text-2xl font-black text-[#7dffa2]">${totalPaidSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <div className="mt-2 text-[#bbc9cf] font-mono text-[10px]">
            <span>Nominal operational revenue</span>
          </div>
        </div>

        {/* Outstanding Invoices */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4">
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Outstanding Balances</p>
          <p className="font-sans text-2xl font-black text-[#ffda3f]">${totalOutstandingSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <div className="mt-2 text-[#bbc9cf] font-mono text-[10px]">
            <span>Net overdue receivables</span>
          </div>
        </div>

        {/* Overdue Count */}
        <div className="bg-[#171f33] rounded border border-[#3c494e]/40 p-4">
          <p className="font-mono text-[10px] text-[#bbc9cf] mb-1 uppercase tracking-wider">Overdue Invoice Accounts</p>
          <p className="font-sans text-2xl font-black text-[#ffb4ab]">{overdueCount} Invoices</p>
          <div className="mt-2 text-[#ffb4ab] font-mono text-[10px] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] animate-pulse"></span>
            <span>Triggering suspends L1</span>
          </div>
        </div>
      </div>

      {/* Main Table Segment */}
      <div className="bg-[#131b2e] rounded border border-[#3c494e]/30 overflow-hidden shadow-lg flex-1 flex flex-col">
        {/* Sorting tabs toolbar */}
        <div className="bg-[#171f33] px-4 py-3 border-b border-[#3c494e]/30 flex flex-wrap justify-between items-center gap-3">
          <div className="flex bg-[#0b1326] rounded border border-[#3c494e]/40 p-0.5">
            {(['All', 'Paid', 'Unpaid', 'Overdue'] as const).map((tab) => {
              const isSelected = filter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setFilter(tab);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                    isSelected ? 'bg-[#2d3449] text-[#a4e6ff] shadow-sm' : 'text-[#bbc9cf] hover:text-white'
                  }`}
                >
                  {tab === 'All' ? 'All Invoices' : tab}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-[#bbc9cf]">
            Filtered Ledger: <span className="font-bold text-[#00d1ff]">{filteredInvoices.length}</span> Invoices
          </span>
        </div>

        {/* Invoices table list */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="bg-[#171f33]/30 border-b border-[#3c494e]/20">
              <tr className="font-mono text-[10px] uppercase tracking-wider text-[#bbc9cf]">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-2 px-4">Subscriber</th>
                <th className="py-2 px-4">Customer ID</th>
                <th className="py-2 px-4">Due Date</th>
                <th className="py-2 px-4">Invoice Amount</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Payment Method</th>
                <th className="py-2 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3c494e]/10 text-xs">
              {paginatedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#bbc9cf]/60 italic font-mono animate-fade-in">
                    No active invoices match selected filters.
                  </td>
                </tr>
              ) : (
                paginatedQuestions(paginatedInvoices).map((inv) => {
                  const isPaid = inv.status === 'Paid';
                  const isOverdue = inv.status === 'Overdue';

                  return (
                    <tr
                      key={inv.id}
                      className={`hover:bg-[#2d3449]/35 transition-colors cursor-pointer ${
                        isOverdue ? 'bg-[#93000a]/5 text-[#ffb4ab]' : 'text-[#dae2fd]'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-[#00d1ff]">{inv.id}</td>
                      <td className="py-3 px-4 font-bold">{inv.customerName}</td>
                      <td className="py-3 px-4 font-mono text-[#bbc9cf]">{inv.customerId}</td>
                      <td className="py-3 px-4 text-[#bbc9cf]">{inv.dueDate}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-white">${inv.amount.toFixed(2)}</td>

                      {/* Pill Badge */}
                      <td className="py-3 px-4">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 bg-[#7dffa2]/10 text-[#7dffa2] border border-[#7dffa2]/30 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2]"></span>
                            Paid
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1 bg-[#93000a]/20 text-[#ffb4ab] border border-[#ffb4ab]/30 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                            Overdue
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-[#ffda3f]/10 text-[#ffda3f] border border-[#ffda3f]/30 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffda3f]"></span>
                            Unpaid
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-[#bbc9cf]">{inv.paymentMethod || '--'}</td>

                      {/* Quick pay simulated action button */}
                      <td className="py-3 px-4 text-right">
                        {isPaid ? (
                          <span className="text-[10px] text-[#7dffa2] font-mono italic pr-2">Settled</span>
                        ) : (
                          <button
                            onClick={() => onPayInvoice(inv.id)}
                            className="bg-[#222a3d] hover:bg-[#7dffa2] hover:text-black border border-[#3c494e] hover:border-transparent rounded px-3 py-1 font-mono text-[10px] font-bold transition-all uppercase"
                          >
                            Receive Cash
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer Pagination */}
        <div className="bg-[#171f33] p-3 border-t border-[#3c494e]/30 flex items-center justify-between mt-auto">
          <span className="font-sans text-xs text-[#bbc9cf]">
            Showing <span className="font-bold text-white">{startIndex + 1}</span> to{' '}
            <span className="font-bold text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{' '}
            <span className="font-mono text-[#00d1ff] font-bold">{totalItems}</span> transactions
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2d3449] hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                    currentPage === p ? 'bg-[#00d1ff]/20 text-[#00d1ff] border border-[#00d1ff]/50' : 'text-[#bbc9cf] hover:bg-[#2d3449]'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded text-[#bbc9cf] hover:bg-[#2d3449] hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function paginatedQuestions<T>(arr: T[]): T[] {
  return arr;
}
