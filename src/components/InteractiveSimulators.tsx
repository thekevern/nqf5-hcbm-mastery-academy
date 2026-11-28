import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Scale,
  Briefcase,
  GitBranch,
  BarChart3,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Percent,
  Layers,
} from 'lucide-react';

export interface CalculatorCatalogItem {
  id: string;
  moduleCode: string;
  title: string;
  formulaLabel: string;
  icon: React.FC<{ className?: string }>;
}

export const TEN_CALCULATORS_CATALOG: CalculatorCatalogItem[] = [
  {
    id: 'CALC_01_LIABILITY',
    moduleCode: 'M01',
    title: 'Companies Act Liability Shield',
    formulaLabel: 's19(3) Inc vs (Pty) Ltd vs s22 Reckless Trading',
    icon: ShieldCheck,
  },
  {
    id: 'CALC_02_VROOM',
    moduleCode: 'M01',
    title: 'Vroom Expectancy Calculator',
    formulaLabel: 'M = E × I × V',
    icon: Briefcase,
  },
  {
    id: 'CALC_03_BREAKEVEN',
    moduleCode: 'M02',
    title: 'Break-Even & Cost-Volume-Profit',
    formulaLabel: 'BEP = FC / (P − VC)',
    icon: Calculator,
  },
  {
    id: 'CALC_04_VAT',
    moduleCode: 'M02',
    title: '15% VAT Extractor',
    formulaLabel: 'VAT = Inclusive × (15 / 115)',
    icon: Percent,
  },
  {
    id: 'CALC_05_BCEA_LRA',
    moduleCode: 'M04',
    title: 'BCEA Overtime & LRA Severance',
    formulaLabel: '1.5× / 2.0× Overtime & s189 1 wk/yr',
    icon: Scale,
  },
  {
    id: 'CALC_06_EOQ',
    moduleCode: 'M05',
    title: 'EOQ & Reorder Point (ROP)',
    formulaLabel: 'EOQ = √(2DS / H)',
    icon: Layers,
  },
  {
    id: 'CALC_07_EVM',
    moduleCode: 'M05',
    title: 'Earned Value Management (EVM)',
    formulaLabel: 'CV = EV − AC • CPI = EV / AC',
    icon: GitBranch,
  },
  {
    id: 'CALC_08_IN_DUPLUM',
    moduleCode: 'M06',
    title: 'National Credit Act In Duplum',
    formulaLabel: 'NCA s103(5) Arrears Cap ≤ Principal',
    icon: Scale,
  },
  {
    id: 'CALC_09_STATS',
    moduleCode: 'M07',
    title: 'Descriptive Statistics (x̄, s, CV)',
    formulaLabel: 'CV = (s / x̄) × 100',
    icon: BarChart3,
  },
  {
    id: 'CALC_10_ELASTICITY',
    moduleCode: 'M08',
    title: 'Arc Price Elasticity & Revenue',
    formulaLabel: 'Ep = |%ΔQ / %ΔP|',
    icon: TrendingUp,
  },
];

interface InteractiveSimulatorsProps {
  defaultModuleId: string;
  selectedCalcId?: string | null;
  onSelectCalcId?: (calcId: string | null) => void;
  startInMenu?: boolean;
  isDarkMode?: boolean;
}

export const InteractiveSimulators: React.FC<InteractiveSimulatorsProps> = ({
  defaultModuleId,
  selectedCalcId,
  onSelectCalcId,
  startInMenu = false,
  isDarkMode = false,
}) => {
  const getInitialCalcForModule = (modId: string): string => {
    const match = TEN_CALCULATORS_CATALOG.find((c) => c.moduleCode === modId);
    return match ? match.id : TEN_CALCULATORS_CATALOG[0].id;
  };

  const [internalCalcId, setInternalCalcId] = useState<string | null>(() =>
    startInMenu ? null : getInitialCalcForModule(defaultModuleId)
  );

  useEffect(() => {
    if (!startInMenu && selectedCalcId === undefined) {
      setInternalCalcId(getInitialCalcForModule(defaultModuleId));
    }
  }, [defaultModuleId, startInMenu]);

  const activeCalcId = selectedCalcId !== undefined ? selectedCalcId : internalCalcId;

  const handleChooseCalc = (id: string | null) => {
    if (onSelectCalcId) {
      onSelectCalcId(id);
    } else {
      setInternalCalcId(id);
    }
  };

  // M01 State: Companies Act Entity & Vroom Expectancy
  const [debtExposure, setDebtExposure] = useState<number>(1800000);
  const [personalHouseValue, setPersonalHouseValue] = useState<number>(2200000);
  const [recklessTrading, setRecklessTrading] = useState<boolean>(false);
  const [vroomE, setVroomE] = useState<number>(0.8);
  const [vroomI, setVroomI] = useState<number>(0.9);
  const [vroomV, setVroomV] = useState<number>(0.85);

  // M02 State: Break-Even CVP & 15% VAT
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
  const [leadTimeDays] = useState<number>(7);
  const [safetyStock] = useState<number>(100);
  const [plannedValuePV, setPlannedValuePV] = useState<number>(400000);
  const [earnedValueEV, setEarnedValueEV] = useState<number>(340000);
  const [actualCostAC, setActualCostAC] = useState<number>(390000);

  // M07 / M08 State: Descriptive Stats & Price Elasticity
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
  const overtimePay = Math.round(
    weekdayOvertimeHrs * hourlyWage * 1.5 + sundayHrs * hourlyWage * 2.0
  );
  const weeklyOrdinaryWage = hourlyWage * 45;
  const statutorySeveranceMin = Math.round(yearsOfService * weeklyOrdinaryWage);
  const inDuplumCappedArrears = Math.min(principalDebtAtDefault, accruedArrearInterest);
  const inDuplumTotalMaxClaim = principalDebtAtDefault + inDuplumCappedArrears;

  // M05 Calculations
  const eoq = Math.round(
    Math.sqrt((2 * annualDemandD * orderCostS) / Math.max(1, holdingCostH))
  );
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

  const uiCard = isDarkMode
    ? 'bg-[#18221E] border-[#2B3B34] text-[#F5F0E6]'
    : 'bg-[#FFFDF9] border-[#D6CBB5] text-[#141816]';
  const uiWell = isDarkMode
    ? 'bg-[#0D1311] border-[#2B3B34] text-[#F5F0E6]'
    : 'bg-[#EBE3D2] border-[#D6CBB5] text-[#141816]';
  const uiMuted = isDarkMode ? 'text-[#9CA8A1]' : 'text-[#5C574E]';
  const uiEmerald = isDarkMode ? 'text-[#52D19C]' : 'text-[#0E4D34]';
  const uiBrass = isDarkMode ? 'text-[#E5A93C]' : 'text-[#B8731A]';

  // ===========================================================================
  // MENU ARRAY MODE: Clean Main-Menu Style List of All 10 Calculators
  // ===========================================================================
  if (!activeCalcId) {
    return (
      <div className="max-w-xl mx-auto space-y-2.5">
        <div className="text-center pb-2">
          <h1
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            className="text-xl sm:text-2xl font-bold"
          >
            Calculators & Simulators
          </h1>
        </div>

        <div className="space-y-2">
          {TEN_CALCULATORS_CATALOG.map((calc, idx) => {
            const Icon = calc.icon;
            return (
              <button
                key={calc.id}
                onClick={() => handleChooseCalc(calc.id)}
                className={`w-full px-4 py-3 rounded-xl border ${uiCard} hover:border-[#0E4D34] flex items-center justify-between gap-3 cursor-pointer shadow-sm transition text-left`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#0C221A] border border-[#C88A2B] text-[#E5A93C] flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                      className="text-sm sm:text-base font-bold truncate"
                    >
                      {calc.title}
                    </div>
                    <div className={`text-[11px] font-mono ${uiMuted} truncate`}>
                      {calc.moduleCode} • {calc.formulaLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Icon className={`w-4 h-4 ${uiBrass}`} />
                  <ChevronRight className={`w-4 h-4 ${uiEmerald}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentCalc =
    TEN_CALCULATORS_CATALOG.find((c) => c.id === activeCalcId) || TEN_CALCULATORS_CATALOG[0];

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {/* Compact Header with Back to Calculators Menu Button */}
      <div className={`p-3.5 rounded-xl border ${uiCard} flex items-center justify-between gap-3 shadow-sm`}>
        <div className="flex items-center gap-2.5 min-w-0">
          {startInMenu && (
            <button
              onClick={() => handleChooseCalc(null)}
              className={`px-2.5 py-1.5 rounded-lg border ${uiWell} text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Calculators</span>
            </button>
          )}
          <div className="min-w-0">
            <h2
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-base sm:text-lg font-bold truncate"
            >
              {currentCalc.title}
            </h2>
          </div>
        </div>

        <select
          value={currentCalc.id}
          onChange={(e) => handleChooseCalc(e.target.value)}
          aria-label="Switch Calculator"
          className={`px-2.5 py-1.5 rounded-lg border ${uiWell} text-xs font-bold max-w-[180px] truncate cursor-pointer`}
        >
          {TEN_CALCULATORS_CATALOG.map((c, idx) => (
            <option key={c.id} value={c.id}>
              {idx + 1}. {c.title}
            </option>
          ))}
        </select>
      </div>

      {/* 1. Companies Act Liability Shield */}
      {currentCalc.id === 'CALC_01_LIABILITY' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Business Debt Claim (ZAR)</label>
              <input
                type="number"
                value={debtExposure}
                onChange={(e) => setDebtExposure(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Personal Assets (ZAR)</label>
              <input
                type="number"
                value={personalHouseValue}
                onChange={(e) => setPersonalHouseValue(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={recklessTrading}
              onChange={(e) => setRecklessTrading(e.target.checked)}
              className="accent-[#0E4D34]"
            />
            <span>Section 22 Reckless Trading / Personal Suretyship</span>
          </label>

          <div className="space-y-2 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Sole Proprietor / Partnership Loss:</span>
              <strong className="text-rose-600">
                R{Math.min(personalHouseValue, debtExposure).toLocaleString()}
              </strong>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Personal Liability (Inc — s19(3)) Loss:</span>
              <strong className={uiBrass}>
                R{Math.min(personalHouseValue, debtExposure).toLocaleString()}
              </strong>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Private Company (Pty) Ltd Loss:</span>
              <strong className={recklessTrading ? 'text-rose-600' : uiEmerald}>
                {recklessTrading
                  ? `R${Math.min(personalHouseValue, debtExposure).toLocaleString()} (s22/s77)`
                  : 'R0 (s19 Shield)'}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* 2. Vroom Expectancy */}
      {currentCalc.id === 'CALC_02_VROOM' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="space-y-2.5 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Expectancy (E)</span>
                <span className="font-mono">{vroomE}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={vroomE}
                onChange={(e) => setVroomE(Number(e.target.value))}
                className="w-full accent-[#0E4D34]"
              />
            </div>
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Instrumentality (I)</span>
                <span className="font-mono">{vroomI}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={vroomI}
                onChange={(e) => setVroomI(Number(e.target.value))}
                className="w-full accent-[#B8731A]"
              />
            </div>
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Valence (V)</span>
                <span className="font-mono">{vroomV}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={vroomV}
                onChange={(e) => setVroomV(Number(e.target.value))}
                className="w-full accent-[#0E4D34]"
              />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#0C221A] text-[#FFFDF9] border border-[#C88A2B] flex items-center justify-between">
            <span className="text-xs font-bold">Motivation Force (M = E × I × V):</span>
            <span className="text-base font-mono font-extrabold text-[#E5A93C]">
              {Number((vroomE * vroomI * vroomV * 100).toFixed(1))}%
            </span>
          </div>
        </div>
      )}

      {/* 3. Break-Even CVP */}
      {currentCalc.id === 'CALC_03_BREAKEVEN' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Fixed Costs FC (ZAR)</label>
              <input
                type="number"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Selling Price P (ZAR)</label>
              <input
                type="number"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Variable Cost VC (ZAR)</label>
              <input
                type="number"
                value={variableCost}
                onChange={(e) => setVariableCost(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Target Profit (ZAR)</label>
              <input
                type="number"
                value={targetProfit}
                onChange={(e) => setTargetProfit(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Contribution Margin</div>
              <div className={`text-sm font-bold ${uiBrass}`}>
                R{contributionMargin.toLocaleString()} ({Math.round(cmRatio * 100)}%)
              </div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Break-Even Units</div>
              <div className={`text-sm font-bold ${uiEmerald}`}>
                {breakEvenUnits.toLocaleString()} units
              </div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Break-Even Revenue</div>
              <div className="text-sm font-bold">R{breakEvenRands.toLocaleString()}</div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Target Profit Units</div>
              <div className="text-sm font-bold">{targetProfitUnits.toLocaleString()} units</div>
            </div>
          </div>
        </div>
      )}

      {/* 4. 15% VAT Extractor */}
      {currentCalc.id === 'CALC_04_VAT' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="text-xs">
            <label className={`${uiMuted} block mb-1 font-semibold`}>
              VAT-Inclusive Total (ZAR)
            </label>
            <input
              type="number"
              value={vatInclusiveInput}
              onChange={(e) => setVatInclusiveInput(Number(e.target.value))}
              className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
            />
          </div>
          <div className="space-y-2 text-xs font-mono pt-1">
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>15% VAT (× 15 / 115):</span>
              <strong className={uiBrass}>R{extractedVat15.toLocaleString()}</strong>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Excl. Net Amount (× 100 / 115):</span>
              <strong className={uiEmerald}>R{extractedExcl.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      )}

      {/* 5. BCEA Overtime & LRA Severance */}
      {currentCalc.id === 'CALC_05_BCEA_LRA' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Hourly Wage (ZAR)</label>
              <input
                type="number"
                value={hourlyWage}
                onChange={(e) => setHourlyWage(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Weekday Overtime (1.5×)</label>
              <input
                type="number"
                value={weekdayOvertimeHrs}
                onChange={(e) => setWeekdayOvertimeHrs(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Sunday / Holiday Hrs (2.0×)</label>
              <input
                type="number"
                value={sundayHrs}
                onChange={(e) => setSundayHrs(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Years of Service (s189)</label>
              <input
                type="number"
                value={yearsOfService}
                onChange={(e) => setYearsOfService(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
          </div>
          <div className="space-y-2 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Overtime Pay:</span>
              <strong className={uiBrass}>R{overtimePay.toLocaleString()}</strong>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>s189 Severance (1 wk/yr):</span>
              <strong className={uiEmerald}>R{statutorySeveranceMin.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      )}

      {/* 6. EOQ & Reorder Point */}
      {currentCalc.id === 'CALC_06_EOQ' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Annual Demand D</label>
              <input
                type="number"
                value={annualDemandD}
                onChange={(e) => setAnnualDemandD(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Order Cost S (ZAR)</label>
              <input
                type="number"
                value={orderCostS}
                onChange={(e) => setOrderCostS(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Holding Cost H</label>
              <input
                type="number"
                value={holdingCostH}
                onChange={(e) => setHoldingCostH(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>EOQ</div>
              <div className={`text-sm font-bold ${uiEmerald}`}>{eoq} units</div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Reorder Point (ROP)</div>
              <div className={`text-sm font-bold ${uiBrass}`}>{rop} units</div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Earned Value Management (EVM) */}
      {currentCalc.id === 'CALC_07_EVM' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Planned Value PV</label>
              <input
                type="number"
                value={plannedValuePV}
                onChange={(e) => setPlannedValuePV(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Earned Value EV</label>
              <input
                type="number"
                value={earnedValueEV}
                onChange={(e) => setEarnedValueEV(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Actual Cost AC</label>
              <input
                type="number"
                value={actualCostAC}
                onChange={(e) => setActualCostAC(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2.5 py-2 font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Cost Variance (CV) & CPI</div>
              <div className={`text-sm font-bold ${costVarianceCV >= 0 ? uiEmerald : 'text-rose-600'}`}>
                R{costVarianceCV.toLocaleString()} (CPI {cpi})
              </div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Schedule Variance (SV) & SPI</div>
              <div className={`text-sm font-bold ${scheduleVarianceSV >= 0 ? uiEmerald : 'text-rose-600'}`}>
                R{scheduleVarianceSV.toLocaleString()} (SPI {spi})
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. NCA In Duplum */}
      {currentCalc.id === 'CALC_08_IN_DUPLUM' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Principal at Default (ZAR)</label>
              <input
                type="number"
                value={principalDebtAtDefault}
                onChange={(e) => setPrincipalDebtAtDefault(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Accrued Arrears (ZAR)</label>
              <input
                type="number"
                value={accruedArrearInterest}
                onChange={(e) => setAccruedArrearInterest(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
              />
            </div>
          </div>
          <div className="space-y-2 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>s103(5) Capped Arrears:</span>
              <strong className={uiBrass}>R{inDuplumCappedArrears.toLocaleString()}</strong>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell} flex justify-between`}>
              <span>Max Recoverable Total:</span>
              <strong className={uiEmerald}>R{inDuplumTotalMaxClaim.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      )}

      {/* 9. Descriptive Statistics */}
      {currentCalc.id === 'CALC_09_STATS' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="text-xs">
            <label className={`${uiMuted} block mb-1 font-semibold`}>Sample Values (x₁, x₂, ...)</label>
            <input
              type="text"
              value={statsInput}
              onChange={(e) => setStatsInput(e.target.value)}
              className={`w-full border ${uiWell} rounded-lg px-3 py-2 font-mono`}
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Mean (x̄)</div>
              <div className="text-sm font-bold">{meanVal.toFixed(2)}</div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>SD (s)</div>
              <div className={`text-sm font-bold ${uiBrass}`}>{stdDevS.toFixed(2)}</div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>CV (%)</div>
              <div className={`text-sm font-bold ${uiEmerald}`}>{coeffVarCV.toFixed(1)}%</div>
            </div>
          </div>
        </div>
      )}

      {/* 10. Arc Price Elasticity */}
      {currentCalc.id === 'CALC_10_ELASTICITY' && (
        <div className={`p-4 rounded-xl border ${uiCard} space-y-3 shadow-sm`}>
          <div className="grid grid-cols-4 gap-2 text-xs">
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>P₁</label>
              <input
                type="number"
                value={priceP1}
                onChange={(e) => setPriceP1(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2 py-1.5 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>P₂</label>
              <input
                type="number"
                value={priceP2}
                onChange={(e) => setPriceP2(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2 py-1.5 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Q₁</label>
              <input
                type="number"
                value={qtyQ1}
                onChange={(e) => setQtyQ1(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2 py-1.5 font-mono`}
              />
            </div>
            <div>
              <label className={`${uiMuted} block mb-1 font-semibold`}>Q₂</label>
              <input
                type="number"
                value={qtyQ2}
                onChange={(e) => setQtyQ2(Number(e.target.value))}
                className={`w-full border ${uiWell} rounded-lg px-2 py-1.5 font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Elasticity (Ep)</div>
              <div className={`text-sm font-bold ${uiBrass}`}>
                {arcElasticity.toFixed(2)} ({arcElasticity > 1 ? 'Elastic' : 'Inelastic'})
              </div>
            </div>
            <div className={`p-3 rounded-lg border ${uiWell}`}>
              <div className={uiMuted}>Revenue (TR₁ → TR₂)</div>
              <div className={`text-sm font-bold ${uiEmerald}`}>
                R{tr1.toLocaleString()} → R{tr2.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
