// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import React, { useEffect, useState } from 'react';
// import { Zap, ChevronRight, AlertCircle } from 'lucide-react';
// import { creditService } from '../services/creditService.js';
// import { CreditAccount } from '../types/index.js';
//
// interface CreditBadgeProps {
//   onClick: () => void;
// }
//
// export const CreditBadge: React.FC<CreditBadgeProps> = ({ onClick }) => {
//   const [account, setAccount] = useState<CreditAccount>(creditService.getAccount());
//
//   useEffect(() => {
//     return creditService.subscribe((updated) => setAccount({ ...updated }));
//   }, []);
//
//   const balance = account.available_balance;
//   const isLow = balance < 0.15;
//   const isDepleted = balance <= 0;
//
//   return (
//     <button
//       onClick={onClick}
//       type="button"
//       className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-2xs cursor-pointer ${
//         isDepleted
//           ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
//           : isLow
//           ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
//           : 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] hover:bg-[#DBEAFE]'
//       }`}
//       title="View AI Credit Balance & Token Consumption Details"
//     >
//       <div className={`p-1 rounded-md ${isDepleted ? 'bg-rose-200/60' : isLow ? 'bg-amber-200/60' : 'bg-[#2563EB]/15'}`}>
//         {isDepleted ? (
//           <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
//         ) : (
//           <Zap className={`w-3.5 h-3.5 ${isLow ? 'text-amber-600' : 'text-[#2563EB]'}`} />
//         )}
//       </div>
//
//       <div className="text-left leading-tight">
//         <span className="text-[10px] text-[#64748B] block font-semibold uppercase tracking-wider">AI Credit</span>
//         <span className="font-mono font-bold text-xs">
//           ${balance.toFixed(4)}
//         </span>
//       </div>
//
//       <ChevronRight className="w-3.5 h-3.5 text-[#64748B] group-hover:translate-x-0.5 transition-transform ml-0.5 opacity-60 group-hover:opacity-100" />
//     </button>
//   );
// };
