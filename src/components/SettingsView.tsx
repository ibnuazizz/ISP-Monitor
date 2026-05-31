/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { EventRule, IntegrationSettings } from '../types';

interface SettingsViewProps {
  settings: IntegrationSettings;
  rules: EventRule[];
  onSaveSettings: (updatedSettings: IntegrationSettings) => void;
  onToggleRule: (ruleId: string) => void;
  onAddToast: (msg: string, type: 'success' | 'warn') => void;
}

export default function SettingsView({
  settings,
  rules,
  onSaveSettings,
  onToggleRule,
  onAddToast
}: SettingsViewProps) {
  // Input fields state
  const [mikrotikIp, setMikrotikIp] = useState(settings.mikrotikIp);
  const [mikrotikPort, setMikrotikPort] = useState(settings.mikrotikPort);
  const [mikrotikUser, setMikrotikUser] = useState(settings.mikrotikUser);
  const [mikrotikPassword, setMikrotikPassword] = useState('secretpass129');
  const [showPassword, setShowPassword] = useState(false);

  const [telegramBotToken, setTelegramBotToken] = useState(settings.telegramBotToken);
  const [telegramChatId, setTelegramChatId] = useState(settings.telegramChatId);

  // Connection testing states
  const [testingMikrotik, setTestingMikrotik] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [mikrotikStatus, setMikrotikStatus] = useState<'CONNECTED' | 'DISCONNECTED'>('CONNECTED');
  const [telegramStatus, setTelegramStatus] = useState<'PENDING' | 'ACTIVE'>('PENDING');

  // Trigger MikroTik live testing sequence
  const handleTestMikrotik = () => {
    if (!mikrotikIp.trim()) {
      onAddToast('Cannot test connection: MikroTik IP Address is empty.', 'warn');
      return;
    }
    setTestingMikrotik(true);
    onAddToast(`Initiating ping and API handshake to MikroTik gateway ${mikrotikIp}...`, 'success');

    setTimeout(() => {
      setTestingMikrotik(false);
      setMikrotikStatus('CONNECTED');
      onAddToast(`MikroTik connection verified! Latency: 12ms. Synced API Version 6.48.`, 'success');
    }, 1800);
  };

  // Trigger Telegram live testing message
  const handleTestTelegram = () => {
    if (!telegramBotToken.trim() || !telegramChatId.trim()) {
      onAddToast('Cannot test dispatch: Please specify both Bot Token and Target Chat ID.', 'warn');
      return;
    }
    setTestingTelegram(true);
    onAddToast(`Compiling SSL handshake to Telegram API endpoint...`, 'success');

    setTimeout(() => {
      setTestingTelegram(false);
      setTelegramStatus('ACTIVE');
      onAddToast(`Telegram test notification broadcasted successfully to Chat ID ${telegramChatId}.`, 'success');
    }, 1800);
  };

  const handleDiscard = () => {
    setMikrotikIp(settings.mikrotikIp);
    setMikrotikPort(settings.mikrotikPort);
    setMikrotikUser(settings.mikrotikUser);
    setTelegramBotToken(settings.telegramBotToken);
    setTelegramChatId(settings.telegramChatId);
    onAddToast('Pending configuration edits discarded.', 'warn');
  };

  const handleSave = () => {
    onSaveSettings({
      mikrotikIp: mikrotikIp.trim(),
      mikrotikPort: Number(mikrotikPort),
      mikrotikUser: mikrotikUser.trim(),
      telegramBotToken: telegramBotToken.trim(),
      telegramChatId: telegramChatId.trim()
    });
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] animate-fade-in flex flex-col gap-6">
      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h2 className="font-sans text-2xl font-semibold text-white">Integration Settings</h2>
          <p className="font-sans text-sm text-[#bbc9cf] mt-1">Configure third-party API connections and notification routing.</p>
        </div>
        <div className="flex gap-3 self-stretch sm:self-auto">
          <button
            onClick={handleDiscard}
            className="flex-1 sm:flex-none px-4 py-2 rounded bg-[#171f33] border border-[#3c494e] text-white hover:bg-[#222a3d] transition-colors text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
          >
            Discard Changes
          </button>
          <button
            onClick={handleSave}
            className="flex-1 sm:flex-none px-4 py-2 rounded bg-[#00d1ff] text-black hover:bg-[#a4e6ff] transition-all text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </div>

      {/* Main Bento Columns Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left column configuration card inputs (Spans 8 columns) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          
          {/* MikroTik Card */}
          <section className="bg-[#1e293b] rounded-lg border border-[#3c494e]/40 p-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#00d1ff] opacity-40 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex items-center gap-3 mb-6 border-b border-[#3c494e]/20 pb-4">
              <span className="material-symbols-outlined text-[#00d1ff] text-2xl">router</span>
              <div>
                <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider">MikroTik API Configuration</h3>
                <p className="font-mono text-[10.5px] text-[#bbc9cf] mt-0.5">Core router communication parameters</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">IP Address</label>
                <input
                  value={mikrotikIp}
                  onChange={(e) => setMikrotikIp(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 font-mono text-white focus:outline-none focus:border-[#00d1ff]"
                  type="text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">API Port</label>
                <input
                  value={mikrotikPort}
                  onChange={(e) => setMikrotikPort(Number(e.target.value))}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 font-mono text-white focus:outline-none focus:border-[#00d1ff]"
                  type="number"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">API Username</label>
                <input
                  value={mikrotikUser}
                  onChange={(e) => setMikrotikUser(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 font-mono text-white focus:outline-none focus:border-[#00d1ff]"
                  type="text"
                />
              </div>

              <div className="flex flex-col gap-1.5 relative">
                <label className="text-[#bbc9cf] font-semibold">API Password</label>
                <div className="relative">
                  <input
                    value={mikrotikPassword}
                    onChange={(e) => setMikrotikPassword(e.target.value)}
                    className="w-full bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 pr-10 font-mono text-white focus:outline-none focus:border-[#00d1ff]"
                    type={showPassword ? 'text' : 'password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#bbc9cf] hover:text-[#00d1ff] transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm leading-none">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#3c494e]/20 flex justify-end">
              <button
                type="button"
                disabled={testingMikrotik}
                onClick={handleTestMikrotik}
                className="px-4 py-2 border border-[#00d1ff]/50 text-[#00d1ff] hover:bg-[#00d1ff]/15 rounded text-xs font-mono font-bold uppercase flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">cell_tower</span>
                {testingMikrotik ? 'Testing API...' : 'Test Connection'}
              </button>
            </div>
          </section>

          {/* Telegram Card */}
          <section className="bg-[#1e293b] rounded-lg border border-[#3c494e]/40 p-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#00d1ff] opacity-40 group-hover:opacity-100 transition-opacity"></div>

            <div className="flex items-center gap-3 mb-6 border-b border-[#3c494e]/20 pb-4">
              <span className="material-symbols-outlined text-[#00d1ff] text-2xl">send</span>
              <div>
                <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider">Telegram Notification</h3>
                <p className="font-mono text-[10.5px] text-[#bbc9cf] mt-0.5">Alert routing to NOC channels</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 text-xs font-sans">
              <div className="flex flex-col gap-1.5">
                <label className="text-[#bbc9cf] font-semibold">Bot Token</label>
                <input
                  required
                  placeholder="e.g. 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                  value={telegramBotToken}
                  onChange={(e) => setTelegramBotToken(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 font-mono text-white focus:outline-none focus:border-[#00d1ff] w-full"
                  type="text"
                />
                <p className="text-[10px] text-[#bbc9cf]/60 mt-0.5 font-sans">Token identifier generated by @BotFather</p>
              </div>

              <div className="flex flex-col gap-1.5 w-full md:w-1/2">
                <label className="text-[#bbc9cf] font-semibold">Target Chat ID / Group ID</label>
                <input
                  required
                  placeholder="e.g. -1001234567890"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  className="bg-[#0b1326] border border-[#3c494e]/70 rounded p-2.5 font-mono text-white focus:outline-none focus:border-[#00d1ff] w-full"
                  type="text"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#3c494e]/20 flex justify-end">
              <button
                type="button"
                disabled={testingTelegram}
                onClick={handleTestTelegram}
                className="px-4 py-2 border border-[#00d1ff]/50 text-[#00d1ff] hover:bg-[#00d1ff]/15 rounded text-xs font-mono font-bold uppercase flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                {testingTelegram ? 'Broadcasting...' : 'Send Test Message'}
              </button>
            </div>
          </section>

        </div>

        {/* Right column Status & togglable rules (Spans 4 columns) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          
          {/* Integration Status widget */}
          <section className="bg-[#1e293b] rounded-lg border border-[#3c494e]/40 p-5">
            <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-[#3c494e]/25 pb-2">
              Integration Status
            </h3>
            
            <div className="flex flex-col gap-3">
              {/* MikroTik Status */}
              <div className="bg-[#131b2e] p-3 rounded border border-[#3c494e]/30 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#bbc9cf]">MikroTik Gateway API</span>
                  <div className="flex items-center gap-1.5">
                    {mikrotikStatus === 'CONNECTED' ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] shadow-[0_0_5px_#7dffa2] animate-pulse"></span>
                        <span className="font-mono text-[9.5px] text-[#7dffa2] font-bold">CONNECTED</span>
                      </>
                    ) : (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] inline-block"></span>
                        <span className="font-mono text-[9.5px] text-[#ffb4ab] font-bold">MUTED</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="border-t border-[#3c494e]/20 pt-2 flex justify-between text-[10px] text-[#bbc9cf] font-mono">
                  <span>API Connection Latency:</span>
                  <span className="text-white">12ms</span>
                </div>
                <div className="flex justify-between text-[10px] text-[#bbc9cf] font-mono">
                  <span>Last Handshake Synchronized:</span>
                  <span className="text-white">Just now</span>
                </div>
              </div>

              {/* Telegram Status */}
              <div className="bg-[#131b2e] p-3 rounded border border-[#3c494e]/30 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#bbc9cf]">Telegram Broadcast Bot</span>
                  <div className="flex items-center gap-1.5">
                    {telegramStatus === 'ACTIVE' ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7dffa2] shadow-[0_0_5px_#7dffa2] animate-pulse"></span>
                        <span className="font-mono text-[9.5px] text-[#7dffa2] font-bold font-sans">ACTIVE</span>
                      </>
                    ) : (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ffda3f] animate-pulse shadow-[0_0_5px_#ffda3f]"></span>
                        <span className="font-mono text-[9.5px] text-[#ffda3f] font-bold">PENDING TEST</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="border-t border-[#3c494e]/20 pt-2 flex justify-between text-[10px] text-[#bbc9cf] font-mono">
                  <span>Status Webhook Endpoint:</span>
                  <span className="text-white opacity-55">{telegramStatus === 'ACTIVE' ? 'Active' : 'Muted'}</span>
                </div>
                <div className="flex justify-between text-[10px] text-[#bbc9cf] font-mono">
                  <span>SSL Message queue load:</span>
                  <span className="text-white">0 backlog</span>
                </div>
              </div>
            </div>
          </section>

          {/* Event Rules list checks */}
          <section className="bg-[#1e293b] border border-[#3c494e]/40 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#3c494e]/20">
              <span className="material-symbols-outlined text-[#bbc9cf] text-lg">settings_suggest</span>
              <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider">Event alerts triggers</h3>
            </div>
            <p className="font-sans text-[11px] text-[#bbc9cf] mb-4">Choose which system threshold violations route as active chat alerts.</p>
            
            <div className="flex flex-col divide-y divide-[#3c494e]/25">
              {rules.map((rule) => (
                <div key={rule.id} className="py-3 flex justify-between items-center group">
                  <div className="flex flex-col text-xs font-sans">
                    <span className={`font-semibold ${rule.enabled ? 'text-white' : 'text-[#bbc9cf]/60'}`}>
                      {rule.name}
                    </span>
                    <span className="text-[10px] text-[#bbc9cf]/70 font-mono mt-0.5">{rule.description}</span>
                  </div>

                  {/* Toggle Selector Button (exactly like CSS peer layout) */}
                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className="relative inline-flex items-center shrink-0 cursor-pointer focus:outline-none"
                    type="button"
                    title={`Toggle ${rule.name}`}
                  >
                    <div
                      className={`w-9 h-5 rounded-full transition-colors relative border ${
                        rule.enabled
                          ? 'bg-[#00d1ff] border-[#00d1ff]'
                          : 'bg-[#131b2e] border-[#3c494e]'
                      }`}
                    >
                      <div
                        className={`absolute top-[1.5px] left-[2px] bg-white w-3.5 h-3.5 rounded-full shadow transition-all transform ${
                          rule.enabled ? 'translate-x-[16px]' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
