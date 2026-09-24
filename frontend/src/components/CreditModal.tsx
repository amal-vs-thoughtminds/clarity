// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import React, { useState, useEffect } from 'react';
// import { X, Zap, ArrowDownRight, PlusCircle, CheckCircle2, Info, Clock, Layers, Sparkles, ShieldCheck } from 'lucide-react';
// import { creditService } from '../services/creditService.js';
// import { CreditAccount } from '../types/index.js';
//
// interface CreditModalProps {
//   isOpen: boolean;
//   onClose: () => void;
// }
//
// export const CreditModal: React.FC<CreditModalProps> = ({ isOpen, onClose }) => {
//   const [account, setAccount] = useState<CreditAccount>(creditService.getAccount());
//   const [refillSuccess, setRefillSuccess] = useState(false);
//
//   useEffect(() => {
//     return creditService.subscribe((updated) => setAccount({ ...updated }));
//   }, []);
//
//   if (!isOpen) return null;
//
//   const rates = creditService.getRates();
//
//   const handleRefill = async () => {
//     await creditService.refill(1.0);
//     setRefillSuccess(true);
//     setTimeout(() => setRefillSuccess(false), 3000);
//   };
//
//   const percentageRemaining = Math.min(
//     100,
//     Math.max(0, account.total_granted > 0 ? (account.available_balance / account.total_granted) * 100 : 0),
//   );
//
//   return (
//     <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
//         {/* Header */}
//         <div className="p-5 sm:p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-white shrink-0">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#BFDBFE]">
//               <Zap className="w-5 h-5" />
//             </div>
//             <div>
//               <div className="flex items-center gap-2">
//                 <h2 className="text-lg font-bold text-[#0F172A]">AI Credit Wallet & Usage Ledger</h2>
//                 <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
//                   Enterprise Sandbox
//                 </span>
//               </div>
//               <p className="text-xs text-[#64748B]">Real-time token cost accounting per use case generation</p>
//             </div>
//           </div>
//           <button
//             onClick={onClose}
//             className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
//           >
//             <X className="w-5 h-5" />
//           </button>
//         </div>
//
//         {/* Content Body */}
//         <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
//           {/* Balance Overview Card */}
//           <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white rounded-xl p-5 border border-[#334155] relative overflow-hidden shadow-sm">
//             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
//               <div className="space-y-1">
//                 <span className="text-xs text-[#94A3B8] font-semibold uppercase tracking-wider">Available Balance</span>
//                 <div className="flex items-baseline gap-2">
//                   <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
//                     ${account.available_balance.toFixed(4)}
//                   </span>
//                   <span className="text-xs text-[#94A3B8]">/ ${account.total_granted.toFixed(2)} granted</span>
//                 </div>
//                 <p className="text-[11px] text-[#CBD5E1]">
//                   Total Spent: <span className="font-mono text-white font-semibold">${account.total_spent.toFixed(4)}</span> across {account.transactions.filter((t) => t.amount_deducted > 0).length} operations
//                 </p>
//               </div>
//
//               <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
//                 <button
//                   type="button"
//                   onClick={handleRefill}
//                   className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
//                 >
//                   <PlusCircle className="w-3.5 h-3.5" />
//                   <span>Top-Up +$1.00 Credit</span>
//                 </button>
//                 {refillSuccess && (
//                   <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
//                     <CheckCircle2 className="w-3 h-3" /> +$1.00 Added!
//                   </span>
//                 )}
//               </div>
//             </div>
//
//             {/* Gauge Progress Bar */}
//             <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5">
//               <div className="flex justify-between text-[11px] text-[#94A3B8]">
//                 <span>Usage Utilization</span>
//                 <span>{percentageRemaining.toFixed(1)}% remaining</span>
//               </div>
//               <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
//                 <div
//                   className={`h-full rounded-full transition-all duration-500 ${
//                     percentageRemaining < 20 ? 'bg-rose-500' : percentageRemaining < 50 ? 'bg-amber-400' : 'bg-[#60A5FA]'
//                   }`}
//                   style={{ width: `${percentageRemaining}%` }}
//                 />
//               </div>
//             </div>
//           </div>
//
//           {/* Pricing Rates Per Deliverable */}
//           <div className="space-y-2">
//             <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
//               <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
//               <span>Standard Operational Pricing (Per Generation)</span>
//             </h3>
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
//               <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-lg text-left">
//                 <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Discovery Chat Turn</span>
//                 <span className="text-sm font-bold font-mono text-[#0F172A]">${rates.DISCOVERY_TURN.toFixed(4)}</span>
//                 <span className="text-[10px] text-[#64748B] block">~1,500 tokens</span>
//               </div>
//
//               <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-lg text-left">
//                 <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Use Case Blueprint</span>
//                 <span className="text-sm font-bold font-mono text-[#0F172A]">${rates.USECASE_GEN.toFixed(4)}</span>
//                 <span className="text-[10px] text-[#64748B] block">Full architecture doc</span>
//               </div>
//
//               <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-lg text-left">
//                 <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Cost / Sales / Market</span>
//                 <span className="text-sm font-bold font-mono text-[#0F172A]">${rates.COST_MODEL_GEN.toFixed(4)}</span>
//                 <span className="text-[10px] text-[#64748B] block">Per artifact doc</span>
//               </div>
//
//               <div className="bg-[#EFF6FF] border border-[#BFDBFE] p-3 rounded-lg text-left">
//                 <span className="text-[10px] text-[#1E40AF] uppercase font-bold block">Full Solution Package</span>
//                 <span className="text-sm font-bold font-mono text-[#2563EB]">${rates.FULL_BLUEPRINT_GEN.toFixed(4)}</span>
//                 <span className="text-[10px] text-[#2563EB] block">All 5 deliverables</span>
//               </div>
//             </div>
//           </div>
//
//           {/* Transaction History Ledger */}
//           <div className="space-y-2">
//             <div className="flex items-center justify-between">
//               <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
//                 <Clock className="w-3.5 h-3.5 text-[#64748B]" />
//                 <span>Usage History & Deductions</span>
//               </h3>
//               <span className="text-[11px] text-[#64748B]">{account.transactions.length} entries</span>
//             </div>
//
//             <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
//               <div className="max-h-60 overflow-y-auto divide-y divide-[#E2E8F0]">
//                 {account.transactions.map((tx, idx) => {
//                   // Transactions are sorted newest-first; the credited amount for a
//                   // grant/refill is the balance delta versus the prior (older) entry.
//                   const priorBalance =
//                     idx < account.transactions.length - 1
//                       ? account.transactions[idx + 1].balance_after
//                       : 0;
//                   const creditedAmount = Math.max(0, tx.balance_after - priorBalance);
//
//                   return (
//                     <div key={tx.id} className="p-3 hover:bg-[#F8FAFC] transition-colors flex items-center justify-between text-xs">
//                       <div className="space-y-0.5 pr-2">
//                         <div className="flex items-center gap-2">
//                           <span className="font-semibold text-[#0F172A]">{tx.details}</span>
//                           {tx.project_title && (
//                             <span className="bg-[#F1F5F9] text-[#475569] text-[10px] px-1.5 py-0.5 rounded font-mono truncate max-w-[150px]">
//                               {tx.project_title}
//                             </span>
//                           )}
//                         </div>
//                         <div className="flex items-center gap-3 text-[10px] text-[#64748B]">
//                           <span>{new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
//                           {tx.input_tokens ? (
//                             <span>• ~{(tx.input_tokens + (tx.output_tokens || 0)).toLocaleString()} tokens</span>
//                           ) : null}
//                           <span>• Bal: ${tx.balance_after.toFixed(4)}</span>
//                         </div>
//                       </div>
//
//                       <div className="text-right shrink-0">
//                         {tx.amount_deducted > 0 ? (
//                           <span className="font-mono font-bold text-rose-600 flex items-center gap-0.5 justify-end">
//                             <ArrowDownRight className="w-3 h-3" />
//                             -${tx.amount_deducted.toFixed(4)}
//                           </span>
//                         ) : (
//                           <span className="font-mono font-bold text-emerald-600">+${creditedAmount.toFixed(4)}</span>
//                         )}
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//
//           <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
//             <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
//             <p className="text-[11px] leading-relaxed">
//               <strong>Enterprise Transparency Guarantee: </strong>
//               All token expenditures reflect direct model reasoning computation. Additional credits can be provisioned by workspace administrators or through enterprise tier commitments.
//             </p>
//           </div>
//         </div>
//
//         {/* Footer */}
//         <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
//           <span className="text-xs text-[#64748B]">
//             User Account: <strong>Trial Enterprise Tier</strong>
//           </span>
//           <button
//             type="button"
//             onClick={onClose}
//             className="px-4 py-2 bg-white hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
//           >
//             Close Ledger
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };
