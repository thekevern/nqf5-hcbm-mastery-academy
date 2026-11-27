import React, { useState } from 'react';
import {
  Calculator,
  Scale,
  TrendingUp,
  Briefcase,
  GitBranch,
  BarChart3,
  ShieldAlert,
  FileSpreadsheet,
} from 'lucide-react';

interface InteractiveSimulatorsProps {
  defaultModuleId: string;
}

export const InteractiveSimulators: React.FC<InteractiveSimulatorsProps> = ({
  defaultModuleId,
}) => {
  const [activeLab, setActiveLab] = useState<string>(defaultModuleId);

  // M01 State: Companies Act Entity & Vroom Expectancy
  const [debtExposure, setDebtExposure] = useState<number>(1800000);
  const [personalHouseValue, setPersonalHouseValue] = useState<number>(2200000);
  const [recklessTrading, setRecklessTrading] = useState<boolean>(false);
  const [vroomE, setVroomE] = useState<number>(0.8);
  const [vroomI, setVroomI] = useState<number>(0.9);
  const [vroomV, setVroomV] = useState<number>(0.85);

  // M02 State: Break-Even CVP, 15% VAT & DuPont
  const [fixedCosts, setFixedCosts] = useState<number>(120000);
  const [sellingPrice, setSellingPrice] = useState<number>(450);
  const [variableCost, setVariableCost] = useState<number>(250);
  const [targetProfit, setTargetProfit] = useState<number>(80000);
  const [vatInclusiveInput, setVatInclusiveInput] = useState<number>(115000);

  // M04 / M06 State: BCEA Overtime, LRA s189 Severance & NCA In Duplum
  const [hourlyWage, setHourlyWage] = useState<number>(140);
  const [weekdayOvertimeHrs, setWeekdayOvertimeHrs] = useState<number>(8);
  const [sundayHrs, setSundayHrs] = useState<number>(6);
  const [yearsOfService, setYearsOfService] = useState<number>(7);
  const [principalDebtAtDefault, setPrincipalDebtAtDefault] = useState<number>(50000);
  const [accruedArrearInterest, setAccruedArrearInterest] = useState<number>(68000);

  // M05 State: EOQ, ROP & Earned Value Management (EVM)
  const [annualDemandD, setAnnualDemandD] = useState<number>(12000);
  const [orderCostS, setOrderCostS] = useState<number>(450);
  const [holdingCostH, setHoldingCostH] = useState<number>(30);
  const [leadTimeDays, setLeadTimeDays] = useState<number>(7);
  const [safetyStock, setSafetyStock] = useState<number>(100);
  const [plannedValuePV, setPlannedValuePV] = useState<number>(400000);
  const [earnedValueEV, setEarnedValueEV] = useState<number>(340000);
  const [actualCostAC, setActualCostAC] = useState<number>(390000);

  // M07 / M08 State: Descriptive Stats, OLS Regression & Price Elasticity
  const [statsInput, setStatsInput] = useState<string>('120, 135, 150, 145, 190, 160');
  const [priceP1, setPriceP1] = useState<number>(100);
  const [priceP2, setPriceP2] = useState<number>(120);
  const [qtyQ1, setQtyQ1] = useState<number>(1000);
  const [qtyQ2, setQtyQ2] = useState<number>(700);

  // M02 Calculations
  const contributionMargin = Math.max(1, sellingPrice - variableCost);
  const cmRatio = contributionMargin / Math.max(1, sellingPrice);
  const breakEvenUnits = Math.ceil(fixedCosts / contributionMargin);
  const breakEvenRands = Math.round(fixedCosts / cmRatio);
  const targetProfitUnits = Math.ceil((fixedCosts + targetProfit) / contributionMargin);
  const extractedVat15 = Number(((vatInclusiveInput * 15) / 115).toFixed(2));
  const extractedExcl = Number(((vatInclusiveInput * 100) / 115).toFixed(2));

  // M04 / M06 Calculations
  const overtimePay = Math.round(weekdayOvertimeHrs * hourlyWage * 1.5 + sundayHrs * hourlyWage * 2.0);
  const weeklyOrdinaryWage = hourlyWage * 45;
  const statutorySeveranceMin = Math.round(yearsOfService * weeklyOrdinaryWage);
  const inDuplumCappedArrears = Math.min(principalDebtAtDefault, accruedArrearInterest);
  const inDuplumTotalMaxClaim = principalDebtAtDefault + inDuplumCappedArrears;

  // M05 Calculations
  const eoq = Math.round(Math.sqrt((2 * annualDemandD * orderCostS) / Math.max(1, holdingCostH)));
  const dailyDemand = Math.round(annualDemandD / 365);
  const rop = dailyDemand * leadTimeDays + safetyStock;
  const costVarianceCV = earnedValueEV - actualCostAC;
  const scheduleVarianceSV = earnedValueEV - plannedValuePV;
  const cpi = Number((earnedValueEV / Math.max(1, actualCostAC)).toFixed(2));
  const spi = Number((earnedValueEV / Math.max(1, plannedValuePV)).toFixed(2));

  // M07 / M08 Calculations
  const parsedNums = statsInput
    .split(',')
    .map((s) => parseFloat(s.trim()))
    .filter((n) => !isNaN(n));
  const nCount = parsedNums.length || 1;
  const meanVal = parsedNums.reduce((a, b) => a + b, 0) / nCount;
  const sampleVariance =
    nCount > 1
      ? parsedNums.reduce((acc, x) => acc + Math.pow(x - meanVal, 2), 0) / (nCount - 1)
      : 0;
  const stdDevS = Math.sqrt(sampleVariance);
  const coeffVarCV = meanVal !== 0 ? (stdDevS / meanVal) * 100 : 0;

  const pctDeltaQ = (qtyQ2 - qtyQ1) / ((qtyQ1 + qtyQ2) / 2);
  const pctDeltaP = (priceP2 - priceP1) / ((priceP1 + priceP2) / 2);
  const arcElasticity = pctDeltaP !== 0 ? Math.abs(pctDeltaQ / pctDeltaP) : 0;
  const tr1 = priceP1 * qtyQ1;
  const tr2 = priceP2 * qtyQ2;

  return (
    <div className="bg-[#0C221A] border-2 border-[#C88A2B] rounded-2xl p-6 space-y-5 text-[#FFFDF9] shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#285240] pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[#C88A2B]/20 text-[#E5A93C] border border-[#C88A2B]/40">
            INTERACTIVE QUANTITATIVE, FINANCIAL, OPERATIONS & STATUTORY WORKBENCH
          </span>
          <h3
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            className="text-lg font-bold text-white mt-1"
          >
            Manipulate Variables Live to Inspect Mathematical & Statutory Cause-and-Effect
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'M01', label: 'M01: Companies Act & Vroom Lab', icon: Briefcase },
            { id: 'M02', label: 'M02: Break-Even CVP & 15% VAT Lab', icon: Calculator },
            { id: 'M04', label: 'M04/M06: BCEA, LRA & NCA Law Lab', icon: Scale },
            { id: 'M05', label: 'M05: Project EVM, CPM & EOQ Lab', icon: GitBranch },
            { id: 'M07', label: 'M07/M08: Stats (s, CV) & Elasticity Lab', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isAct =
              activeLab === tab.id ||
              (tab.id === 'M04' && (activeLab === 'M06' || activeLab === 'M03')) ||
              (tab.id === 'M07' && (activeLab === 'M08' || activeLab === 'M09' || activeLab === 'M10'));
            return (
              <button
                key={tab.id}
                onClick={() => setActiveLab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isAct
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* LAB M01: Companies Act Liability Shield & Vroom Expectancy */}
      {activeLab === 'M01' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-300">
              1. Companies Act 71 of 2008 Personal Liability Shield Simulator
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Unpaid Business Debt Claim (ZAR)</label>
                <input
                  type="number"
                  value={debtExposure}
                  onChange={(e) => setDebtExposure(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Owner’s Personal Family Home (ZAR)</label>
                <input
                  type="number"
                  value={personalHouseValue}
                  onChange={(e) => setPersonalHouseValue(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-rose-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={recklessTrading}
                onChange={(e) => setRecklessTrading(e.target.checked)}
              />
              <span>Trigger Section 22 Reckless Trading / Personal Suretyship signed</span>
            </label>

            <div className="space-y-2 pt-2">
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs flex justify-between">
                <span>Sole Proprietor / General Partner Personal Loss:</span>
                <strong className="font-mono text-rose-300">
                  R{Math.min(personalHouseValue, debtExposure).toLocaleString()} (Personal House Attached!)
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs flex justify-between">
                <span>Personal Liability Company (Inc — s19(3)) Director Loss:</span>
                <strong className="font-mono text-amber-300">
                  R{Math.min(personalHouseValue, debtExposure).toLocaleString()} (Jointly & Severally Liable!)
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs flex justify-between">
                <span>Private Company (Pty) Ltd Personal Loss:</span>
                <strong className="font-mono text-emerald-300">
                  {recklessTrading
                    ? `R${Math.min(personalHouseValue, debtExposure).toLocaleString()} (Shield Pierced via s22/s77!)`
                    : 'R0 (Protected by Separate Juristic Personality s19!)'}
                </strong>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-sky-300">
              2. Vroom’s Multiplicative Expectancy Lab (M = E × I × V)
            </h4>
            <p className="text-xs text-slate-400">
              Drag any single slider to 0 to see why Vroom’s formula is multiplicative: if a worker
              believes the target is impossible (E=0), or management won’t pay the bonus (I=0), or
              hates the reward (V=0), total Motivation collapses to 0!
            </p>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between">
                  <span>Expectancy (E: Effort → Performance)</span>
                  <span className="font-mono text-amber-300">{vroomE}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={vroomE}
                  onChange={(e) => setVroomE(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <span>Instrumentality (I: Performance → Reward)</span>
                  <span className="font-mono text-sky-300">{vroomI}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={vroomI}
                  onChange={(e) => setVroomI(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <span>Valence (V: Personal Value of Reward)</span>
                  <span className="font-mono text-emerald-300">{vroomV}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={vroomV}
                  onChange={(e) => setVroomV(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-white">Total Workforce Motivation Force (M):</span>
              <span className="text-base font-mono font-extrabold text-amber-400">
                {Number((vroomE * vroomI * vroomV * 100).toFixed(1))}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* LAB M02: Break-Even CVP & 15% VAT Extractor */}
      {activeLab === 'M02' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-300">
              1. Cost-Volume-Profit (CVP) & Break-Even Quantity Calculator
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Total Fixed Costs FC (ZAR)</label>
                <input
                  type="number"
                  value={fixedCosts}
                  onChange={(e) => setFixedCosts(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Selling Price per Unit P (ZAR)</label>
                <input
                  type="number"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Variable Cost per Unit VC (ZAR)</label>
                <input
                  type="number"
                  value={variableCost}
                  onChange={(e) => setVariableCost(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Target Operating Profit (ZAR)</label>
                <input
                  type="number"
                  value={targetProfit}
                  onChange={(e) => setTargetProfit(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Contribution Margin (P - VC)</div>
                <div className="text-sm font-bold text-amber-300">
                  R{contributionMargin.toLocaleString()} ({Math.round(cmRatio * 100)}%)
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Break-Even Units (FC / CM)</div>
                <div className="text-sm font-bold text-emerald-400">
                  {breakEvenUnits.toLocaleString()} units
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Break-Even Turnover (ZAR)</div>
                <div className="text-sm font-bold text-sky-300">
                  R{breakEvenRands.toLocaleString()}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Units for R{targetProfit.toLocaleString()} Profit</div>
                <div className="text-sm font-bold text-indigo-300">
                  {targetProfitUnits.toLocaleString()} units
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-emerald-300">
              2. South African 15% VAT Extractor (15 / 115 Rule — VAT Act 89 of 1991)
            </h4>
            <div className="text-xs">
              <label className="text-slate-400 block mb-1">Enter VAT-Inclusive Invoice Total (ZAR)</label>
              <input
                type="number"
                value={vatInclusiveInput}
                onChange={(e) => setVatInclusiveInput(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 font-mono text-white"
              />
            </div>
            <div className="space-y-2 text-xs font-mono pt-1">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                <span>15% VAT Portion (Inclusive × 15 / 115):</span>
                <strong className="text-amber-300">R{extractedVat15.toLocaleString()}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                <span>VAT-Exclusive Net Price (Inclusive × 100 / 115):</span>
                <strong className="text-emerald-300">R{extractedExcl.toLocaleString()}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-200">
                Common Exam Error Trap: Never calculate 15% of an inclusive price (`115,000 × 0.15 = R17,250` is WRONG!). Always multiply by `15 / 115 = R15,000`!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB M04 / M06: BCEA Overtime, LRA Severance & NCA In Duplum */}
      {(activeLab === 'M04' || activeLab === 'M06' || activeLab === 'M03') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-300">
              1. BCEA 75 of 1997 Overtime & LRA Section 189 Retrenchment Severance Calculator
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Ordinary Hourly Wage (ZAR)</label>
                <input
                  type="number"
                  value={hourlyWage}
                  onChange={(e) => setHourlyWage(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Weekday Overtime Hours (max 10h)</label>
                <input
                  type="number"
                  value={weekdayOvertimeHrs}
                  onChange={(e) => setWeekdayOvertimeHrs(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Sunday / Public Holiday Hours (2.0x)</label>
                <input
                  type="number"
                  value={sundayHrs}
                  onChange={(e) => setSundayHrs(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Completed Years of Service (s189)</label>
                <input
                  type="number"
                  value={yearsOfService}
                  onChange={(e) => setYearsOfService(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
            </div>
            <div className="space-y-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                <span>Total Weekly Overtime Pay (1.5x Weekday + 2.0x Sunday):</span>
                <strong className="text-amber-300">R{overtimePay.toLocaleString()}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                <span>Minimum Statutory s189 Retrenchment Severance (1 wk/yr):</span>
                <strong className="text-emerald-300">R{statutorySeveranceMin.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-sky-300">
              2. National Credit Act 34 of 2005 Section 103(5) Statutory In Duplum Simulator
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Unpaid Principal Debt at Default (ZAR)</label>
                <input
                  type="number"
                  value={principalDebtAtDefault}
                  onChange={(e) => setPrincipalDebtAtDefault(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Bank’s Claimed Arrear Interest + Legal Fees</label>
                <input
                  type="number"
                  value={accruedArrearInterest}
                  onChange={(e) => setAccruedArrearInterest(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-white"
                />
              </div>
            </div>
            <div className="space-y-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                <span>NCA s103(5) Capped Arrear Interest & Costs:</span>
                <strong className="text-amber-300">R{inDuplumCappedArrears.toLocaleString()}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex justify-between">
                <span>Maximum Legally Recoverable Total Debt (2x Principal):</span>
                <strong className="text-emerald-300">R{inDuplumTotalMaxClaim.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB M05: EOQ, ROP & Earned Value Management (EVM) */}
      {activeLab === 'M05' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-300">
              1. Operations Inventory: Economic Order Quantity (EOQ) & Reorder Point (ROP)
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Annual Demand D</label>
                <input
                  type="number"
                  value={annualDemandD}
                  onChange={(e) => setAnnualDemandD(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Order Cost S (ZAR)</label>
                <input
                  type="number"
                  value={orderCostS}
                  onChange={(e) => setOrderCostS(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Holding Cost H/unit</label>
                <input
                  type="number"
                  value={holdingCostH}
                  onChange={(e) => setHoldingCostH(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Optimal Order Batch (EOQ)</div>
                <div className="text-sm font-bold text-emerald-400">{eoq} units / order</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Reorder Trigger (ROP)</div>
                <div className="text-sm font-bold text-amber-300">{rop} units on shelf</div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-sky-300">
              2. Project Earned Value Management (EVM: CV, SV, CPI, SPI)
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Planned Value (PV)</label>
                <input
                  type="number"
                  value={plannedValuePV}
                  onChange={(e) => setPlannedValuePV(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Earned Value (EV)</label>
                <input
                  type="number"
                  value={earnedValueEV}
                  onChange={(e) => setEarnedValueEV(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Actual Cost (AC)</label>
                <input
                  type="number"
                  value={actualCostAC}
                  onChange={(e) => setActualCostAC(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 font-mono text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Cost Variance (EV - AC) & CPI</div>
                <div className={`text-sm font-bold ${costVarianceCV >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  R{costVarianceCV.toLocaleString()} (CPI = {cpi})
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Schedule Variance (EV - PV) & SPI</div>
                <div className={`text-sm font-bold ${scheduleVarianceSV >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  R{scheduleVarianceSV.toLocaleString()} (SPI = {spi})
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB M07 / M08: Descriptive Statistics (Mean, SD, CV) & Arc Price Elasticity */}
      {(activeLab === 'M07' || activeLab === 'M08' || activeLab === 'M09' || activeLab === 'M10') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-300">
              1. Wegner Descriptive Statistics Lab (Sample Mean, Variance s², SD s, & CV%)
            </h4>
            <div className="text-xs">
              <label className="text-slate-400 block mb-1">
                Enter Comma-Separated Sample Values (x_1, x_2, ... x_n)
              </label>
              <input
                type="text"
                value={statsInput}
                onChange={(e) => setStatsInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 font-mono text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Sample Mean (x̄)</div>
                <div className="text-sm font-bold text-white">{meanVal.toFixed(2)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Sample SD (s)</div>
                <div className="text-sm font-bold text-amber-300">{stdDevS.toFixed(2)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Coeff. Variation (CV)</div>
                <div className="text-sm font-bold text-emerald-300">{coeffVarCV.toFixed(1)}%</div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-sky-300">
              2. Microeconomics Arc (Midpoint) Price Elasticity & Total Revenue Test
            </h4>
            <div className="grid grid-cols-4 gap-2 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Price P1</label>
                <input
                  type="number"
                  value={priceP1}
                  onChange={(e) => setPriceP1(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Price P2</label>
                <input
                  type="number"
                  value={priceP2}
                  onChange={(e) => setPriceP2(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Qty Q1</label>
                <input
                  type="number"
                  value={qtyQ1}
                  onChange={(e) => setQtyQ1(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Qty Q2</label>
                <input
                  type="number"
                  value={qtyQ2}
                  onChange={(e) => setQtyQ2(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Arc Price Elasticity (e_p)</div>
                <div className="text-sm font-bold text-amber-300">
                  {arcElasticity.toFixed(2)} ({arcElasticity > 1 ? 'ELASTIC > 1' : 'INELASTIC < 1'})
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-slate-400">Total Revenue (TR1 → TR2)</div>
                <div className="text-sm font-bold text-emerald-300">
                  R{tr1.toLocaleString()} → R{tr2.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
