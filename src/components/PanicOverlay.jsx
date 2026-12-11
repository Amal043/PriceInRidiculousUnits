import React from 'react';

const SPREADSHEET_ROWS = [
  ['Cost Center / Metric', 'Q1 Actual', 'Q2 Actual', 'Q3 Forecast', 'Q4 Target', 'Variance %'],
  ['Operating Margin (Net)', '14.2%', '14.8%', '15.1%', '16.0%', '+0.9%'],
  ['Q3 Variance Adjustment', '₹1,42,800', '₹1,39,450', '₹1,48,200', '₹1,55,000', '+4.6%'],
  ['Logistics Overhead', '₹84,210', '₹81,900', '₹79,400', '₹76,500', '-3.7%'],
  ['Cloud Infrastructure CapEx', '₹2,15,000', '₹2,18,400', '₹2,22,100', '₹2,10,000', '-5.4%'],
  ['EBITDA (Normalized)', '₹9,40,500', '₹9,85,200', '₹10,12,000', '₹11,05,000', '+9.2%'],
  ['Vendor SLA Compliance', '99.1%', '99.4%', '99.2%', '99.8%', '+0.6%'],
  ['Tax Provision (Sec 115BAA)', '25.17%', '25.17%', '25.17%', '25.17%', '0.0%'],
  ['Working Capital Ratio', '1.42x', '1.45x', '1.49x', '1.55x', '+4.0%'],
  ['Depreciation & Amort.', '₹48,900', '₹48,900', '₹49,200', '₹49,200', '0.0%'],
  ['R&D Allocation (FY26)', '₹3,10,000', '₹3,25,000', '₹3,40,000', '₹3,60,000', '+5.9%'],
  ['Compliance Audit Reserve', '₹65,000', '₹65,000', '₹70,000', '₹70,000', '0.0%'],
  ['Total Consolidated', '₹18,06,410', '₹18,63,850', '₹19,20,900', '₹20,25,700', '+5.5%'],
];

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function PanicOverlay({ onExit }) {
  return (
    <div className="fixed inset-0 z-[9999] bg-white text-zinc-900 font-sans flex flex-col select-none overflow-hidden">
      {/* Classic Excel Green Top Bar */}
      <div className="bg-[#217346] text-white px-4 py-1.5 flex items-center justify-between text-xs font-medium">
        <div className="flex items-center gap-3">
          <span className="font-bold">AutoSave On</span>
          <span className="opacity-70">|</span>
          <span className="font-semibold">Q4_Financial_Forecast_Final_v3.xlsx - Excel</span>
        </div>
        <div className="text-[11px] opacity-85 hidden sm:block">
          Press Shift + P to return
        </div>
      </div>

      {/* Ribbon Toolbar */}
      <div className="bg-[#F3F2F1] border-b border-zinc-300 px-4 py-1.5 flex items-center gap-5 text-xs text-zinc-700 overflow-x-auto">
        <span className="font-semibold text-[#217346]">File</span>
        <span className="font-semibold border-b-2 border-[#217346] pb-0.5">Home</span>
        <span>Insert</span>
        <span>Page Layout</span>
        <span>Formulas</span>
        <span>Data</span>
        <span>Review</span>
        <span>View</span>
      </div>

      {/* Formula Bar */}
      <div className="bg-white border-b border-zinc-300 px-3 py-1 flex items-center gap-2 text-xs font-mono">
        <span className="px-2 py-0.5 bg-zinc-100 border border-zinc-300 text-zinc-600 w-12 text-center">
          C13
        </span>
        <span className="text-zinc-400 italic font-serif px-1">fx</span>
        <span className="text-zinc-800 flex-1 truncate">=SUM(C2:C14)*1.18</span>
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-auto bg-white">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#F3F2F1] text-zinc-600">
              <th className="w-10 border border-zinc-300 py-1 font-normal" />
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className="border border-zinc-300 py-1 px-2 font-medium text-center min-w-[110px]"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SPREADSHEET_ROWS.map((row, rIdx) => (
              <tr key={rIdx} className={rIdx === 0 ? 'bg-zinc-100 font-semibold' : ''}>
                <td className="bg-[#F3F2F1] border border-zinc-300 text-center text-zinc-500 py-1.5">
                  {rIdx + 1}
                </td>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`border border-zinc-300 px-2.5 py-1.5 ${
                      cIdx === 0 ? 'text-left font-medium' : 'text-right font-mono'
                    } ${rIdx === SPREADSHEET_ROWS.length - 1 ? 'font-bold bg-zinc-50' : ''}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
            {Array.from({ length: 8 }).map((_, emptyIdx) => (
              <tr key={`empty-${emptyIdx}`}>
                <td className="bg-[#F3F2F1] border border-zinc-300 text-center text-zinc-500 py-1.5">
                  {SPREADSHEET_ROWS.length + emptyIdx + 1}
                </td>
                {COLUMNS.map((col) => (
                  <td key={col} className="border border-zinc-200 px-2.5 py-1.5" />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Sheet Tabs */}
      <div className="bg-[#F3F2F1] border-t border-zinc-300 px-3 py-1 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1">
          <span className="px-3 py-1 bg-white border-t-2 border-t-[#217346] border-x border-zinc-300 font-semibold text-[#217346]">
            Summary
          </span>
          <span className="px-3 py-1 text-zinc-600 hover:bg-zinc-200">Raw_Data</span>
          <span className="px-3 py-1 text-zinc-600 hover:bg-zinc-200">Tax_Audit_2026</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="px-3 py-1 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 rounded cursor-pointer"
          title="Exit Camouflage (Shift + P)"
        >
          Sheet4 (Exit)
        </button>
      </div>
    </div>
  );
}
