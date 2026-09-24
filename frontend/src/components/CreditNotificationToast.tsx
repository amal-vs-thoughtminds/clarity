// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import React, { useEffect, useState } from 'react';
// import { Zap, X, ArrowDownRight, ExternalLink } from 'lucide-react';
// import { CreditTransaction } from '../types/index.js';
//
// interface CreditNotificationToastProps {
//   transaction: CreditTransaction | null;
//   onOpenLedger: () => void;
//   onClose: () => void;
// }
//
// export const CreditNotificationToast: React.FC<CreditNotificationToastProps> = ({
//   transaction,
//   onOpenLedger,
//   onClose,
// }) => {
//   const [visible, setVisible] = useState(false);
//
//   useEffect(() => {
//     if (transaction && transaction.amount_deducted > 0) {
//       setVisible(true);
//       const timer = setTimeout(() => {
//         setVisible(false);
//         onClose();
//       }, 5000);
//       return () => clearTimeout(timer);
//     } else {
//       setVisible(false);
//     }
//   }, [transaction]);
//
//   if (!visible || !transaction) return null;
//
//   return (
//     <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
//       <div className="bg-[#0F172A] text-white rounded-xl p-3.5 shadow-xl border border-[#334155] flex items-center gap-3.5 max-w-md">
//         <div className="w-8 h-8 rounded-lg bg-[#2563EB]/20 border border-[#2563EB]/40 flex items-center justify-center text-[#60A5FA] shrink-0">
//           <Zap className="w-4 h-4" />
//         </div>
//
//         <div className="text-xs space-y-0.5 pr-1">
//           <div className="flex items-center gap-2">
//             <span className="font-semibold text-slate-100">{transaction.details}</span>
//             <span className="bg-rose-500/20 text-rose-300 font-mono text-[10px] font-bold px-1.5 py-0.2 rounded flex items-center">
//               <ArrowDownRight className="w-3 h-3" />
//               -${transaction.amount_deducted.toFixed(4)}
//             </span>
//           </div>
//           <div className="flex items-center gap-2 text-[11px] text-slate-400">
//             <span>Remaining balance:</span>
//             <span className="font-mono font-bold text-white">${transaction.balance_after.toFixed(4)}</span>
//             <button
//               onClick={onOpenLedger}
//               className="text-[#60A5FA] hover:text-[#93C5FD] underline font-medium cursor-pointer ml-1 inline-flex items-center gap-0.5"
//             >
//               Ledger <ExternalLink className="w-2.5 h-2.5" />
//             </button>
//           </div>
//         </div>
//
//         <button
//           onClick={() => {
//             setVisible(false);
//             onClose();
//           }}
//           className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors ml-auto cursor-pointer"
//         >
//           <X className="w-3.5 h-3.5" />
//         </button>
//       </div>
//     </div>
//   );
// };
