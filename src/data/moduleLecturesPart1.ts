import { TextbookBlueprintSection, DualHostAudioLine } from '../types/curriculum';

/**
 * Exhaustive, minute-detail textbook lectures, comparison matrices, worked calculations,
 * and statutory breakdowns across Modules 01 to 05.
 */
export const MODULE_DEEP_LECTURES_PART1: Record<
  string,
  {
    sections: TextbookBlueprintSection[];
    lectureAudio: DualHostAudioLine[];
  }
> = {
  // MODULE 01: BUSINESS MANAGEMENT & ENVIRONMENT (Units 1.1 - 1.10)
  M01: {
    sections: [
      {
        heading: '1. Complete Master Breakdown: Economic Systems, Factors of Production & Enterprise Sectors (Erasmus Ch. 1)',
        textbookCitation: 'Erasmus, Rudansky-Kloppers & Strydom (12th Ed.), Ch. 1, pp. 3–31',
        corePrinciple:
          'Business Management studies how organizations combine scarce Factors of Production (Natural Resources, Labour, Capital, Entrepreneurship) under the Economic Principle (maximizing output satisfaction with minimum input cost) across Primary (extraction: mining/agriculture), Secondary (manufacturing/construction/utilities), Tertiary (retail/banking/transport/services), and Quaternary (knowledge/IT/R&D) sectors within South Africa’s Mixed Economy.',
        keyTableOrComparison: {
          headers: ['System / Factor', 'Ownership & Control', 'Allocation Mechanism & Remuneration', 'South African Statutory & Market Reality'],
          rows: [
            ['Natural Resources (Land)', 'Private title deeds + State mineral/water custodianship (MPRDA).', 'Remuneration: RENT. Fixed physical supply; non-renewable once depleted.', 'Gold, platinum, coal, arable land, water, solar/wind, ICASA radio spectrum.'],
            ['Labour (Human Resources)', 'Contracted employees protected by Constitution s23, LRA, BCEA & EEA.', 'Remuneration: WAGES & SALARIES. Governed by skills supply & productivity.', 'High youth/structural unemployment alongside acute senior artisan/engineering scarcity.'],
            ['Capital (Physical & Financial)', 'Shareholders, commercial banks, DFIs (IDC/DBSA), retained earnings.', 'Remuneration: INTEREST. Man-made machines, vehicles, plants & tools.', 'Priced off the SARB Repo Rate + 350 bps commercial Prime Lending Rate.'],
            ['Entrepreneurship', 'Private founders, SMME owners & corporate intrapreneurs.', 'Remuneration: PROFIT (or Loss). The risk-bearing catalyst combining the other 3.', 'Supported by National Small Enterprise Act 102 of 1996 & B-BBEE ESD scorecards.'],
            ['Free-Market Capitalism', '100% private ownership; minimal state intervention (laissez-faire).', 'Market Price Mechanism (invisible hand of Demand & Supply); pure profit motive.', 'High innovation & choice, but prone to monopoly abuse, externalities & inequality.'],
            ['Command / Communism', 'State owns all land, factories, and capital assets.', 'Central State Planning Committee quotas; zero private profit.', 'Eliminates private wealth gaps but suffers severe shortages, bureaucracy & low productivity.'],
            ['Socialism', 'State owns strategic key industries (energy, rail, healthcare); private SMMEs allowed.', 'State welfare planning + regulated market pricing for consumer goods.', 'High progressive taxation funds universal social safety nets.'],
            ['SA Mixed Economy', 'Dominant private sector (JSE/SMMEs) + State-Owned Companies (SOCs: Eskom, Transnet).', 'Market price mechanism regulated by Competition Act, CPA, NERSA, ICASA & SARB.', 'Balances private entrepreneurial profit with constitutional socio-economic transformation.'],
          ],
        },
        formulaOrStatuteBox: {
          title: 'The Economic Principle & Productivity Ratios',
          expression:
            'Total Productivity = Total Output Produced / Total Inputs Consumed | Multifactor Productivity = Output / (Labour + Capital + Materials)',
          interpretation:
            'Minute Exam Detail: Never confuse Profitability (Revenue / Cost in ZAR) with Physical Productivity (Units Out / Physical Inputs In). A mine can improve physical productivity (more tons per shift) while losing profitability if the global USD commodity price crashes!',
        },
        examMarkRubricTip:
          'Always distinguish the 4 Factors of Production by both their definition AND their exact economic reward (Rent, Wages/Salaries, Interest, Profit).',
      },
      {
        heading: '2. Complete Legal Forms of Ownership & Companies Act 71 of 2008 Matrix (Erasmus Ch. 2–3)',
        textbookCitation: 'Erasmus et al. (12th Ed.), Ch. 2–3, pp. 34–86; Companies Act 71 of 2008',
        corePrinciple:
          'Under the Companies Act 71 of 2008, every entrepreneur must evaluate 5 strict criteria (L-C-T-C-M: Legal Personality/Liability, Continuity, Taxation, Capital Acquisition, Management Compliance) when choosing between unincorporated entities (Sole Proprietor, Partnership) and incorporated juristic entities (CC, (Pty) Ltd, Inc, Ltd, SOC Ltd, NPC).',
        keyTableOrComparison: {
          headers: ['Entity Type', 'Members / Directors', 'Juristic Personality & Liability', 'Continuity & Founding Doc', 'Taxation & Audit Rules (SARS / CIPC)'],
          rows: [
            ['Sole Proprietorship', '1 owner', 'NO separate legal persona. Owner has UNLIMITED personal liability.', 'No continuity (dies with owner). No CIPC charter required.', 'Taxed on owner’s personal income tax table (18%–45%).'],
            ['Partnership', '2 to unlimited partners', 'NO separate legal persona. Partners are jointly and severally liable.', 'Dissolves whenever any partner dies/leaves. Written/verbal Partnership Agreement.', 'Conduit principle: each partner taxed personally on their % profit share.'],
            ['Close Corporation (CC)', '1–10 natural persons (no new CCs post-1 May 2011)', 'YES. Members enjoy limited liability unless reckless trading/surety.', 'Perpetual succession. Founding Statement (CK1/CK2).', '27% Corporate Tax (or Small Business Corporation SBC sliding scale: 0%–27%).'],
            ['Private Company — (Pty) Ltd', '1+ shareholders; >=1 director', 'YES (s19). Shareholders have LIMITED liability. Name ends in (Pty) Ltd.', 'Perpetual succession. Memorandum of Incorporation (MOI). Restricted share transfer; no public offer.', '27% Corporate Tax + 20% Dividends Tax (or SBC rates). Audit only if Public Interest Score (PIS) >= 350.'],
            ['Personal Liability Co — Inc', '1+ professionals (>=1 director)', 'YES, BUT current & past directors are JOINTLY & SEVERALLY LIABLE for debts contracted during office (s19(3))!', 'Perpetual succession. MOI with restrictive professional liability clause.', '27% Corporate Tax + 20% Dividends Tax. Used by lawyers, engineers, auditors.'],
            ['Public Company — Ltd', '1+ shareholders; >=3 directors', 'YES. Limited liability. Shares freely transferable to public / JSE.', 'Perpetual succession. MOI. Mandatory AGM, Company Secretary, Audit Committee & Social/Ethics Committee.', '27% Corporate Tax + 20% Dividends Tax. Mandatory annual statutory audit of AFS under IFRS.'],
            ['Non-Profit Company — NPC', 'With or without members; >=3 directors', 'YES. All assets/income must advance public benefit/cultural/social object; ZERO dividends to members.', 'Perpetual succession. MOI (Schedule 1 rules).', 'Tax-exempt if registered as a s30 Public Benefit Organisation (PBO) with SARS.'],
          ],
        },
        formulaOrStatuteBox: {
          title: 'Public Interest Score (PIS) Formula (Companies Regulations reg 26(2)) & Section 4 Solvency/Liquidity',
          expression:
            'PIS = (Average Employees) + (1 point per R1M Third-Party Liability) + (1 point per R1M Turnover) + (1 point per Shareholder/Beneficial Owner)',
          interpretation:
            'Minute Statutory Detail: If PIS >= 350 (or >= 100 with internally compiled AFS), the company MUST have its annual financial statements audited! Section 4 Solvency (Fair Value Assets >= Liabilities) AND Liquidity (can pay debts over next 12 months) must be passed before any dividend (s46) or share buyback (s48).',
        },
        examMarkRubricTip:
          'Never write that a Partnership is capped at 20 partners! The old Companies Act 61 of 1973 capped partnerships at 20, but the Companies Act 71 of 2008 abolished the 20-partner limit entirely.',
      },
      {
        heading: '3. The Three Environments (Micro, Market/Porter 5 Forces, Macro/PESTLE), King IV & The Full POLC Cycle (Erasmus Ch. 4–10)',
        textbookCitation: 'Erasmus et al. (12th Ed.), Ch. 4–10, pp. 89–298; King IV Report (2016)',
        corePrinciple:
          'Management executes the 4 interconnected functions of Planning, Organising, Leading, and Controlling (POLC) across 3 managerial levels (Top, Middle, First-Line) while steering the enterprise through the Micro (100% control), Market (partial influence), and Macro (0% control) environments under King IV ethical governance.',
        keyTableOrComparison: {
          headers: ['POLC Function / Framework', 'Exhaustive Textbook Sub-Components', 'Key Models, Theorists & Equations', 'Practical SA Operational Application'],
          rows: [
            ['Environmental Scanning (Ch. 4)', 'Micro (Vision, Mission, 8 Functions, Value Chain) -> Market (Customers, Suppliers, Intermediaries, Competitors) -> Macro (PESTLE).', 'Porter’s 5 Forces (New Entrants, Buyer Power, Supplier Power, Substitutes, Rivalry) + SWOT Matrix.', 'Mapping internal Strengths/Weaknesses (Micro) against external Opportunities/Threats (Market & Macro).'],
            ['King IV Governance & CSR (Ch. 5)', 'Apply AND Explain regime (17 Principles). Triple Context (Economy, Society, Environment) & 6 Capitals (Financial, Manufactured, Intellectual, Human, Social/Relationship, Natural).', '4 Governance Outcomes (E-G-E-L): Ethical Culture, Good Performance, Effective Control, Legitimacy.', 'Mandatory Social & Ethics Committee (s72) monitoring B-BBEE, anti-corruption, safety, and environmental impact.'],
            ['Management Levels & Schools (Ch. 6)', 'Top (Strategic 3–10y), Middle (Tactical 1–3y), First-Line (Operational <1y). Katz Skills (Conceptual, Human, Technical). Mintzberg 10 Roles (Interpersonal, Informational, Decisional).', 'Taylor (Scientific), Fayol (14 Admin Principles), Weber (Bureaucracy), Mayo (Hawthorne), McGregor (Theory X/Y), Systems (Synergy/Entropy), Contingency, TQM, Senge (Learning Org).', 'Matching Conceptual skill at EXCO level with Technical skill on the shop floor while keeping Human skill high across all levels.'],
            ['1. PLANNING (Ch. 7)', '8-Step Planning Process; SMART Goals; Drucker’s Management by Objectives (MBO); Single-Use Plans (Programs, Projects, Budgets) vs Standing Plans (Policies, SOPs, Rules).', 'Ansoff Matrix (Market Penetration, Market Dev, Product Dev, Diversification); Porter Generic Strategies (Cost Leadership, Differentiation, Focus); BCG Matrix (Stars, Cash Cows, ? Marks, Dogs); 7-Step Rational Decision Model.', 'Using Cash Cows (high share, low growth) to fund Stars/Question Marks; using NGT & Delphi for uncertain group decisions.'],
            ['2. ORGANISING (Ch. 8)', 'Specialization; 6 Departmentalization forms (Functional, Product, Location, Customer, Matrix, Network); Chain of Command, Unity of Command, Span of Control (Tall vs Flat).', 'Authority (Line, Staff, Functional, Project) vs Responsibility (duty to act) vs Accountability (ultimate answerability — CANNOT be delegated!).', 'In a Matrix project structure, Unity of Command is intentionally broken because an engineer reports to both a Functional boss and a Project boss.'],
            ['3. LEADING (Ch. 9)', '5 Power Bases (Legitimate, Reward, Coercive, Referent, Expert); Blake & Mouton Grid (1,1 to 9,9); Fiedler LPC; Hersey-Blanchard Situational (S1 Telling, S2 Selling, S3 Participating, S4 Delegating); House Path-Goal; Transactional vs Transformational (4 I’s).', 'Maslow (5 Needs), Alderfer (ERG + Frustration-Regression), Herzberg (Hygiene prevents dissatisfaction vs Motivators drive satisfaction), McClelland (nAch, nAff, nPow), Vroom (M = E x I x V), Adams Equity (O/I ratios).', 'Using S1 Telling for an inexperienced R1 apprentice vs S4 Delegating for a senior R4 master artisan; ensuring Herzberg motivators exist beyond mere hygiene pay.'],
            ['4. CONTROLLING (Ch. 10)', '4-Step Control Loop (1. Set Standards -> 2. Measure Actual -> 3. Evaluate Deviations -> 4. Take Corrective Action); 3 Timings (Feedforward, Concurrent, Feedback); 4 Focal Areas (Physical, Financial, Info, Human).', 'Kaplan & Norton Balanced Scorecard (Financial, Customer, Internal Processes, Learning & Growth); Economic Order Quantity (EOQ), JIT, MRP & TQM.', 'Feedforward inspects raw materials/cables before work starts; Concurrent monitors live telemetry; Feedback audits final monthly AFS and client sign-offs.'],
          ],
        },
        examMarkRubricTip:
          'In any POLC case question, always identify WHICH of the 4 functions is failing, name the exact sub-tool (e.g., "Feedforward Control" or "Herzberg Hygiene vs Motivator"), and state the corrective action.',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to the complete master lecture for Module 1: Business Management. Everything in business starts with one physical reality: human beings have unlimited needs, but we have limited resources—land, labour, capital, and entrepreneurship.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And in the exam, we immediately test how you connect those four factors to their rewards—Rent for land, Wages for labour, Interest for capital, and Profit for entrepreneurship—inside South Africa’s Mixed Economy.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Once you spot a gap in the market, you check Feasibility—can we physically build it?—and Viability—will it make sustainable cash profit? Then you register the right legal entity under the Companies Act 71 of 2008 so a business lawsuit doesn’t take your family house.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Remember the Section 19(3) exam trap: a Private Company (Pty) Ltd shields shareholders and directors unless they trade recklessly under Section 22, whereas a Personal Liability Company (Inc) holds directors jointly and severally liable for debts contracted during office!',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'And once the doors open, you scan the three concentric rings—Micro inside your walls, Market with Porter’s 5 Forces, and Macro with PESTLE—while running the four daily engines of POLC: Planning, Organising, Leading, and Controlling under King IV’s four outcomes: Ethical Culture, Good Performance, Effective Control, and Legitimacy.',
      },
    ],
  },

  // MODULE 02: FINANCIAL MANAGEMENT & ACCOUNTING (Units 2.1 - 2.10)
  M02: {
    sections: [
      {
        heading: '1. Complete Double-Entry Accounting, 15% SA VAT, Subsidiary Journals & Year-End Adjustments (Dempsey Ch. 1–9)',
        textbookCitation: 'Dempsey et al. (10th Ed.), Ch. 1–9; Cloete & Marimuthu (3rd Ed.), Ch. 1–6; VAT Act 89 of 1991',
        corePrinciple:
          'Financial Accounting records every transaction on the Accrual Basis under IFRS using the Double-Entry Equation (Assets = Equity + Liabilities) governed by DEAD CLIC (Debit increases Expenses, Assets, Drawings; Credit increases Liabilities, Income, Capital) while accounting accurately for 15% South African VAT.',
        keyTableOrComparison: {
          headers: ['Accounting Stage / VAT Category', 'Exact Mechanism & Source Documents', 'General Ledger Debit / Credit Rule', 'Minute Exam Trap & SARS Rule'],
          rows: [
            ['Standard-Rated VAT (15%)', 'Tax Invoice issued/received by registered VAT vendor (compulsory >R1M/12m; voluntary >R50k).', 'Credit Sales: Dr Debtors (Incl), Cr Sales (Excl), Cr Output VAT (15/115). Credit Purchases: Dr Purchases/Asset (Excl), Dr Input VAT, Cr Creditors (Incl).', 'Output VAT is a Current Liability owed to SARS; Input VAT is a Current Asset/Deduction claimed from SARS.'],
            ['Zero-Rated Supplies (0% — s11)', '19 basic foodstuffs (brown bread, maize meal, milk, eggs, pilchards, fresh fruit/veg, dried beans), exports, illuminating paraffin.', 'Output VAT = R0 (0%), BUT vendor CAN claim 100% of Input VAT paid on business expenses!', 'Never confuse Zero-Rated with Exempt! Zero-rated vendors stay inside the VAT system and get full Input VAT refunds.'],
            ['Exempt Supplies (s12) & Denied Inputs (s17(2))', 'Exempt: Financial services/interest, residential rental, public passenger road/rail transport, education. Denied Inputs: Entertainment, passenger motor cars, club fees.', 'Zero Output VAT charged AND ZERO Input VAT claimable (VAT paid becomes part of cost price).', 'If a business buys coffee/lunches for clients (entertainment) or a passenger sedan, Input VAT is strictly denied! Commercial bakkies/vans ARE allowed.'],
            ['8 Subsidiary Journals', 'CRJ (Cash Receipts), CPJ (Cash Payments), PCJ (Petty Cash), DJ (Credit Sales), DAJ (Sales Returns/Credit Notes), CJ (Credit Purchases), CAJ (Purchase Returns), GJ (Adjustments).', 'Posted monthly to General Ledger Control Accounts (Debtors Control & Creditors Control) and reconciled to Individual Lists.', 'Settlement discount granted reduces Sales & Output VAT; settlement discount received reduces Cost of Sales & Input VAT.'],
            ['7 Year-End Adjustments', '1. Accrued Expense (+Exp, +Current Liab), 2. Prepaid Expense (-Exp, +Current Asset), 3. Accrued Income (+Inc, +Current Asset), 4. Income Received in Advance (-Inc, +Current Liab), 5. Consumables on Hand, 6. Bad Debts & Allowance for Credit Losses, 7. Depreciation.', 'Straight-Line Depr = (Cost - Residual) / Life; Diminishing-Balance Depr = (Cost - Accum Depr) x Rate%. Dr Depreciation (Exp), Cr Accumulated Depreciation (Negative Asset).', 'In the Balance Sheet, PPE is shown at Carrying Value = Historical Cost minus Accumulated Depreciation.'],
            ['IAS 2 Inventory (FIFO vs Weighted Avg)', 'Perpetual (continuous COGS update) vs Periodic (COGS = Opening + Net Purchases + Carriage on Purchases - Closing Stock).', 'FIFO assumes oldest batch sells first (Closing Stock valued at NEWEST unit prices). Weighted Avg = Total Cost Available / Total Units Available.', 'Carriage on Purchases (delivery inwards) is added to Inventory/COGS; Carriage on Sales (delivery outwards) is an Operating Distribution Expense!'],
          ],
        },
        formulaOrStatuteBox: {
          title: 'Worked Example: FIFO vs. Weighted Average Inventory Valuation (IAS 2)',
          expression:
            'Opening: 100 units @ R10 (R1,000) | Purchase 1: 200 units @ R15 (R3,000) | Sold: 220 units -> Closing Stock = 80 units',
          interpretation:
            '1. Under FIFO: The 220 sold units come from the 100 @ R10 + 120 @ R15 (COGS = R1,000 + R1,800 = R2,800). The 80 remaining units in Closing Stock come from the newest R15 batch = 80 x R15 = R1,200.\n2. Under Weighted Average: Total Cost = R4,000 / 300 units = R13.33/unit -> Closing Stock = 80 x R13.33 = R1,066.67; COGS = 220 x R13.33 = R2,933.33.',
        },
        examMarkRubricTip:
          'During inflation (rising prices), FIFO always gives a HIGHER Closing Inventory value, a LOWER Cost of Sales, and a HIGHER Gross Profit than Weighted Average.',
      },
      {
        heading: '2. Complete Financial Ratio Bible (18 Ratios), CVP Break-Even, Master Budgets & Capital Budgeting (Correia Ch. 2–8)',
        textbookCitation: 'Correia, Flynn, Uliana & Wormald (Juta), Ch. 2–8; Atrill & McLaney Ch. 3–10',
        corePrinciple:
          'Management Accounting and Financial Management use the 3 financial statements to diagnose enterprise health across 5 Ratio Pillars, compute Cost-Volume-Profit (CVP) break-even thresholds, forecast monthly Cash Budgets, and appraise long-term CAPEX investments using Time Value of Money (NPV & IRR).',
        keyTableOrComparison: {
          headers: ['Ratio / Decision Pillar', 'Exact Mathematical Formula', 'SA Norm / Benchmark', 'What a Deteriorating Ratio Means & Action'],
          rows: [
            ['1. Gross Profit Margin', '(Gross Profit / Revenue) x 100', 'Industry specific (25%–60%)', 'Drop means supplier input costs rose without price pass-through, or excessive discounting/stock theft occurred.'],
            ['2. Operating & Net Profit Margin', 'Operating = (EBIT / Revenue) x 100 | Net = (NPAT / Revenue) x 100', '10%–25% EBIT; 5%–18% NPAT', 'High GP% but low NP% proves bloated SG&A operating overheads or crushing debt interest costs.'],
            ['3. ROA & 3-Factor DuPont ROE', 'ROA = EBIT / Total Assets | ROE = (NPAT/Sales) x (Sales/Assets) x (Assets/Equity)', 'ROE > WACC / >15%–20%', 'DuPont reveals if ROE is driven by Margin (pricing power), Turnover (asset velocity), or Leverage (debt risk).'],
            ['4. Current & Acid-Test (Quick) Ratios', 'Current = CA / CL | Acid-Test = (CA - Inventory) / CL', 'Current 1.5:1–2:1 | Quick >= 1:1', 'Current = 2.2:1 but Quick = 0.4:1 proves cash is trapped in obsolete/slow-moving inventory!'],
            ['5. Working Capital & CCC', 'Inv Days = (Inv/COGS)x365 | Rec Days = (Debtors/Credit Sales)x365 | Pay Days = (Creditors/Credit Purch)x365', 'CCC = Inv Days + Rec Days - Pay Days (Lower is better)', 'Shorten CCC by turning stock faster (JIT), enforcing 30-day debtor terms (2/10 net 30), and stretching supplier credit without losing discounts.'],
            ['6. Solvency & Gearing', 'Debt Ratio = Total Debt / Total Assets | Debt-to-Equity = Debt / Equity | Interest Cover = EBIT / Interest', 'Debt Ratio < 50% | Interest Cover >= 3x–5x', 'High gearing magnifies ROE in good times (positive financial leverage) but causes insolvency when SARB hikes interest rates.'],
            ['7. CVP Break-Even & DOL', 'CM = P - VC | Q_BE = FC / (P - VC) | Q_Target = (FC + Target EBIT) / (P - VC) | Margin of Safety = Actual - BE', 'DOL = Total CM / EBIT', 'High Fixed Costs create high Operating Leverage (DOL): small sales drops trigger massive profit collapses.'],
            ['8. Capital Budgeting (NPV, IRR, Payback, ARR)', 'NPV = Sum[ CF_t / (1 + k)^t ] - I_0 | Payback = Years to recover I_0 | ARR = Avg Profit / Avg Investment', 'Accept if NPV > 0 and IRR > Cost of Capital k', 'NPV is the gold standard because it uses all cash flows, accounts for Time Value of Money, and measures exact Rand wealth added.'],
          ],
        },
        formulaOrStatuteBox: {
          title: 'Worked Example: 3-Month Cash Budget & NPV Capital Appraisal',
          expression:
            'Machine Cost I_0 = R200,000 | Annual Net Cash Inflows: Yr 1 = R90,000, Yr 2 = R90,000, Yr 3 = R90,000 | Discount Rate k = 12%',
          interpretation:
            '1. Present Value Factor at 12%: Yr 1 = 90,000 / 1.12^1 = R80,357 | Yr 2 = 90,000 / 1.12^2 = R71,748 | Yr 3 = 90,000 / 1.12^3 = R64,060.\n2. Total PV of Inflows = R216,165 -> NPV = R216,165 - R200,000 = +R16,165. Decision: ACCEPT the project because NPV > 0 (it earns more than the 12% cost of capital).\n3. Note on Cash Budgets: Never include non-cash items like Depreciation or Bad Debts Written Off inside a Cash Budget!',
        },
        examMarkRubricTip:
          'Exam Trap: Depreciation is an Income Statement expense that reduces taxable profit, so it NEVER appears as a cash outflow line in a Cash Budget!',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to the Module 2 Accounting and Finance master lecture. Why do businesses with record sales still go bankrupt? Because Profit is an accounting opinion on the accrual basis, whereas Cash is physical oxygen!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And to track both, you need two non-negotiable foundations: the Accounting Equation—Assets equal Equity plus Liabilities—and the DEAD CLIC rule: Debit increases Expenses, Assets, and Drawings; Credit increases Liabilities, Income, and Capital.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Next comes SARS and 15% VAT. Whenever a price already includes VAT, never multiply by 15%—multiply by 15 over 115! And remember: Zero-rated goods like brown bread or exports charge 0% Output VAT while letting you claim back 100% of your Input VAT, whereas Exempt supplies like residential rent or bus fare block you from claiming any Input VAT at all.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'In Management Accounting, master the Contribution Margin: Selling Price minus Variable Cost per unit. Every unit you sell first pays into the Fixed Cost bucket. The moment that bucket is full, you hit Break-Even, and every unit after that drops straight into pure operating profit!',
      },
    ],
  },

  // MODULE 03: MARKETING MANAGEMENT (Units 3.1 - 3.8)
  M03: {
    sections: [
      {
        heading: '1. Complete Marketing Orientations, Research Process, SA Consumer Behaviour (LSM/SEM) & STP Strategy (Cant & Strydom Ch. 1–5)',
        textbookCitation: 'Cant & Strydom (Juta), Ch. 1–5; Boshoff et al. (2nd Ed., Oxford SA), Ch. 1–6',
        corePrinciple:
          'Modern marketing rejects inward-looking Production, Product, and hard-sell Sales orientations in favour of the 4-Pillar Marketing Concept (Customer Orientation, Profit Orientation, Systems Integration, Social Responsibility), using systematic 7-step Marketing Research to segment South African consumers and position a distinct value proposition.',
        keyTableOrComparison: {
          headers: ['Marketing Pillar', 'Complete Sub-Categories & Definitions', 'South African Application & Frameworks', 'Exam Diagnostic Rule'],
          rows: [
            ['6 Marketing Orientations', '1. Production (cheap mass volume), 2. Product (obsessed with features), 3. Sales (aggressive push), 4. Marketing Concept (customer need + profit + integration + CSR), 5. Societal (green/long-term welfare), 6. Relationship (lifetime loyalty).', 'Moving from pushing unwanted inventory (Sales) to solving verified customer problems profitably (Marketing Concept).', 'If a case says "We built the best widget, now hire 20 salespeople to push it," that is Sales/Product Orientation, NOT the Marketing Concept!'],
            ['7-Step Marketing Research Process', '1. Define Problem -> 2. Set Objectives -> 3. Research Design (Exploratory/Descriptive/Causal) -> 4. Collect Secondary then Primary Data -> 5. Design Questionnaire & Sample -> 6. Fieldwork -> 7. Analyze & Report.', 'Always exhaust Secondary Data (Stats SA, internal ERP sales logs, BMR reports) before paying for Primary Data (focus groups, surveys).', 'Qualitative (Focus groups/Depth interviews = "Why" insights, small non-prob sample) vs Quantitative (Surveys/Experiments = statistically generalizable numbers).'],
            ['Consumer Behaviour & Perceptual Filters', 'Individual (Motivation, Perception, Learning, Attitude [Cognitive/Affective/Behavioural], Personality, Lifestyle) vs Group (Culture, Subculture, SA SEM 1–10 socioeconomic clusters, Reference Groups, Family Roles).', '4 Selective Perception Barriers: Selective Exposure -> Selective Attention -> Selective Interpretation -> Selective Retention.', '5-Stage Buyer Process: Need Recognition -> Info Search -> Evaluation of Alternatives -> Purchase -> Post-Purchase Behaviour (Cognitive Dissonance).'],
            ['Segmentation, Targeting & Positioning (STP)', '4 Segmentation Bases: Geographic, Demographic, Psychographic, Behavioural (benefits sought, usage rate, loyalty). 5 Validity Criteria: Measurable, Substantial, Accessible, Differentiable, Actionable.', '4 Targeting Strategies: Undifferentiated (Mass), Differentiated (Multi-segment), Concentrated (Niche), Micromarketing/Local.', 'Positioning constructs a clear competitive advantage in the buyer’s mind using a 2D Perceptual Map (e.g., Price vs Quality/Speed).'],
          ],
        },
        examMarkRubricTip:
          'When asked to segment a market for a case business, never list only one variable—give a concrete profile across all 4 bases (Geographic + Demographic + Psychographic + Behavioural).',
      },
      {
        heading: '2. The Extended 7Ps Marketing Mix, Product Life Cycle (PLC) & SERVQUAL Matrix (Cant & Strydom Ch. 6–12)',
        textbookCitation: 'Cant & Strydom Ch. 6–12; Boshoff et al. Ch. 7–14',
        corePrinciple:
          'Tactical marketing translates STP strategy into a cohesive 4Ps mix for tangible goods (Product, Price, Place, Promotion) and extends to 7Ps (adding People, Process, Physical Evidence) for services to overcome Intangibility, Inseparability, Variability, and Perishability (I-I-V-P).',
        keyTableOrComparison: {
          headers: ['Marketing Mix Element', 'Core Theory, Layers & Models', 'Strategic Choices & Formulas', 'PLC / Service Stage Transformation'],
          rows: [
            ['P1: Product & PLC', '3 Layers: Core Benefit, Actual Product (brand/packaging/features), Augmented Product (warranty/SLA/credit). Goods: Convenience, Shopping, Specialty, Unsought.', '7-Stage NPD Process; Rogers Diffusion Curve (Innovators 2.5%, Early Adopters 13.5%, Early Majority 34%, Late Majority 34%, Laggards 16%).', 'PLC: Introduction (zero/neg profit, high promo) -> Growth (rising profit, competitors enter) -> Maturity (peak sales, price war, modify product/market) -> Decline (harvest/divest).'],
            ['P2: Price', 'Floor = Unit Cost; Ceiling = Customer Perceived Value. Cost-Plus, Mark-up, Break-Even, Target-Return, Value-Based, Competition Going-Rate/Tender.', 'New Product: Market Skimming (high initial price, inelastic tech/luxury, rapid margin recovery) vs Market Penetration (low price, elastic mass market, volume scale barrier).', 'Adjustments: Cash discount (2/10 net 30), Quantity, Trade, Seasonal, Captive-product (printer + ink), Bundle, Odd-Even Psychological (R99.95).'],
            ['P3: Place (Distribution)', 'Direct (0-level) vs Indirect Channels (Wholesalers, Retailers, Brokers/Agents). Vertical Marketing Systems (VMS) & Franchising.', 'Coverage Intensity: Intensive (convenience staples everywhere), Selective (appliances/clothing in chosen outlets), Exclusive (luxury/heavy industrial single dealer).', 'Eliminating Horizontal Conflict (two franchisees encroaching) and Vertical Conflict (manufacturer bypassing distributor direct to end-client).'],
            ['P4: Promotion (IMC)', '5 IMC Tools: Advertising, Personal Selling (7-Step Sales Cycle), Sales Promotion (coupons/samples/contests), Public Relations & Publicity, Direct/Digital Marketing.', 'AIDA Model (Attention -> Interest -> Desire -> Action). Push Strategy (incentivizing trade dealers to stock) vs Pull Strategy (consumer advertising pulling demand).', 'B2C FMCG relies heavily on Advertising + Pull; complex B2B engineering relies heavily on Personal Selling + Push/Relationship management.'],
            ['P5–P7: Services & SERVQUAL', '4 Service Traits (I-I-V-P): Intangibility, Inseparability, Variability, Perishability. Extended Ps: People (staff training/empowerment), Process (blueprint/queue speed), Physical Evidence (uniforms/vehicles/reports).', 'SERVQUAL 5 Dimensions (R-A-T-E-R): Reliability, Assurance, Tangibles, Empathy, Responsiveness.', 'Service Perishability countermeasure: Differential off-peak pricing and reservation systems to smooth demand peaks and valleys.'],
          ],
        },
        examMarkRubricTip:
          'Whenever a case involves a service business (bank, hotel, ISP, airline, clinic, consultancy), you MUST discuss all 7Ps and the 4 I-I-V-P service characteristics to earn full marks.',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to the Module 3 Marketing Management master lecture. Marketing is not advertising or tricking people into buying junk. Marketing starts long before you build the product—by researching what problem the customer is willing to pay to solve.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'In the exam, always check how the company thinks: if they focus only on factory efficiency, that’s Production Orientation; if they focus on aggressive cold-calling to move unsold stock, that’s Sales Orientation; only when they integrate customer needs, long-term profit, all departments, and social responsibility do they practice the Marketing Concept.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Once you segment the market using Geographic, Demographic, Psychographic, and Behavioural variables, you pick your target segment and build your 4Ps—or 7Ps if you deliver a service: Product, Price, Place, Promotion, plus People, Process, and Physical Evidence.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And never forget the contrast between Market Skimming—launching high to cream off early adopters—and Market Penetration—launching low to capture massive market share and lock out competitors!',
      },
    ],
  },

  // MODULE 04: HUMAN RESOURCE MANAGEMENT & SA LABOUR LAW (Units 4.1 - 4.8)
  M04: {
    sections: [
      {
        heading: '1. Complete Strategic HRM Lifecycle, Personal Mastery (EQ/Conflict) & Skills Laws (Nel et al. Ch. 1–12)',
        textbookCitation: 'Nel, Werner, Poisat et al. (11th Ed., Oxford SA), Ch. 1, 3–6, 9–12; SDA 97 of 1998 & SDLA 9 of 1999',
        corePrinciple:
          'Strategic HRM aligns human capability with corporate goals through Personal Mastery (Goleman’s 5 EQ pillars & Thomas-Kilmann conflict modes), workforce planning, Job Analysis (Job Description vs Job Specification), EEA-compliant selection, ADDIE/SETA skills development, 360-degree performance management, and Paterson Decision-Band job grading.',
        keyTableOrComparison: {
          headers: ['HRM Stage / Law', 'Exact Textbook Components & Statutory Rules', 'Core Frameworks & Formulas', 'Exam Application & Compliance Rule'],
          rows: [
            ['Personal Mastery & Conflict (Unit 4.1)', 'Goleman 5 EQ Pillars: Self-Awareness, Self-Regulation, Internal Motivation, Empathy, Social Skills. Covey/Eisenhower Time Matrix (Q1 Urgent+Imp, Q2 Not Urgent+Imp [Strategic Zone!], Q3 Urgent+Not Imp, Q4 Waste).', 'Thomas-Kilmann 5 Conflict Modes (Assertiveness x Cooperativeness): Competing (Win-Lose), Collaborating (Win-Win), Compromising (50/50 split), Avoiding (Lose-Lose), Accommodating (Lose-Win).', 'Use Collaborating for complex strategic alignment; use Competing ONLY for non-negotiable emergency safety/ethical rules.'],
            ['Job Analysis & Job Design (Unit 4.2)', 'Job Analysis yields: 1. Job Description (JD = tasks, duties, responsibilities, reporting line, KPIs) and 2. Job Specification (JS = minimum NQF qualification, skills, experience, physical/psychometric traits).', 'Hackman & Oldham 5 Job Characteristics: Skill Variety, Task Identity, Task Significance (-> Meaningfulness), Autonomy (-> Responsibility), Feedback (-> Knowledge of results).', 'Job Rotation (moving between desks), Job Enlargement (adding more tasks at same level), Job Enrichment (adding vertical decision authority).'],
            ['Recruitment & Selection (Unit 4.3)', 'Internal (promotions/transfers: boosts morale, cheaper, known track record, but causes inbreeding/ripple vacancy) vs External (fresh blood, wider pool, but costly & cultural risk).', '8-Step Selection Funnel; Behavioural STAR Interviews; EEA Section 8 Psychometric Rule (must be Valid, Reliable, Fairly Applied, Unbiased, & HPCSA-certified).', 'Under EEA s7, medical/HIV testing of job applicants is strictly prohibited unless inherently required by the job or authorized by the Labour Court.'],
            ['Training & Skills Laws (Unit 4.4)', 'ADDIE Cycle (Analyze, Design, Develop, Implement, Evaluate). Kirkpatrick 4 Evaluation Levels: 1. Reaction, 2. Learning, 3. Behaviour transfer, 4. Results/ROI.', 'Skills Development Act 97 of 1998 & SDLA 9 of 1999: Mandatory 1% SDL levy on payroll > R500,000/yr paid to SARS -> distributed to SETAs.', 'Employer appoints a Skills Development Facilitator (SDF) to submit annual Workplace Skills Plan (WSP) & Annual Training Report (ATR) by 30 April to reclaim Mandatory (20%) & Discretionary PIVOTAL grants.'],
            ['Performance & Paterson Grading (Units 4.5–4.6)', 'Appraisal Methods: Graphic Rating Scales, BARS, MBO, 360-Degree Feedback. 7 Rater Biases: Halo, Horn, Central Tendency, Leniency, Strictness, Recency, Similarity.', 'Paterson Decision-Band Job Evaluation: Band A (Basic/Defined) -> B (Operative) -> C (Skilled Artisan/Specialist) -> D (Middle Mgmt) -> E (Senior Mgmt) -> F (Top Executive).', 'EEA s6(4) Equal Pay for Work of Equal Value: pay differences within the same Paterson grade must be justified by objective seniority, performance, or scarce-skill factors.'],
          ],
        },
        examMarkRubricTip:
          'Exam favourite: "Differentiate between a Job Description and a Job Specification with two examples of items found in each (6 marks)." Remember: JD = the JOB (duties/KPIs); JS = the PERSON (qualifications/experience).',
      },
      {
        heading: '2. Complete South African Labour Law Pentagon: BCEA, LRA, EEA, B-BBEE, OHS Act & COIDA (Nel et al. Ch. 2, 7–8, 13)',
        textbookCitation: 'BCEA 75 of 1997; LRA 66 of 1995 (Schedule 8); EEA 55 of 1998; B-BBEE Act 53 of 2003; OHS Act 85 of 1993',
        corePrinciple:
          'Every South African manager operates within five interlocking labour statutes: the BCEA sets the floor of working hours and leave; the LRA governs unions, strikes, and the Substantive + Procedural Fairness of dismissals; the EEA & B-BBEE govern workplace equity; and the OHS Act & COIDA enforce occupational safety.',
        keyTableOrComparison: {
          headers: ['Statute', 'Mandatory Numerical Thresholds & Sections', 'Procedural & Substantive Legal Test', 'CCMA / Court Remedy & Penalty'],
          rows: [
            ['BCEA 75 of 1997', 'Max 45 ordinary hrs/wk (9h x 5d or 8h x 6d). Overtime max 10h/wk by agreement @ 1.5x wage (2.0x Sundays/Public Holidays). Meal break: 60m after 5h.', 'Leave: 21 consecutive days Annual (15 work days); 30/36 days Sick per 36m cycle (med cert if >2 consecutive days or >2 times in 8 wks); 4m Maternity (UIF); 10d Parental; 3d Family Resp.', 'Notice (s37): 1 wk (<=6m service), 2 wks (6–12m), 4 wks (>12m). Severance (s41): min 1 week per completed year of continuous service.'],
            ['LRA 66 of 1995 — Strikes (s64–68)', 'Protected Strike Procedure: 1. Refer dispute to CCMA/Council -> 2. 30-day conciliation window OR certificate of non-resolution -> 3. 48 hours written notice to employer (7 days for State).', 'Prohibited in Essential Services (police, hospitals, air traffic), Maintenance Services, or where bound by collective agreement/arbitration.', 'Protected strikers have immunity from dismissal & civil damages ("no work, no pay" applies), but CAN be dismissed for strike violence/intimidation or s189 retrenchment.'],
            ['LRA 66 of 1995 — Dismissals (s185–197 & Sch 8)', '1. Automatically Unfair (s187: pregnancy, union membership, protected strike, whistleblowing, arbitrary discrimination) -> NEVER fair!\n2. 3 Potentially Fair Grounds (s188): Misconduct, Incapacity (Poor Performance or Ill Health), Operational Requirements (s189 Retrenchment).', 'EVERY s188 dismissal requires BOTH:\n(a) Substantive Fairness (valid, proven reason; rule existed, employee knew rule, rule consistently applied, dismissal appropriate sanction) AND\n(b) Procedural Fairness (written charge, time to prepare, hearing, representation, interpreter, impartial chair, appeal).', 'Unfair Dismissal must be referred to CCMA within 30 DAYS (Unfair Labour Practice = 90 days). Max compensation: 12 months salary (s188) or 24 months salary (s187 Automatically Unfair), or Reinstatement.'],
            ['EEA 55 of 1998 & B-BBEE 53 of 2003', 'EEA Ch II (All employers: no unfair discrimination; only 2 defences = Affirmative Action or Inherent Job Requirement). EEA Ch III (Designated Employers >=50 staff: EE Plan for Black people [African, Coloured, Indian], Women, People with Disabilities).', 'B-BBEE 5 Elements: Ownership, Management Control, Skills Development, Enterprise & Supplier Development (ESD), Socio-Economic Development (SED). EME (<R10M), QSE (R10M–R50M), Generic (>R50M).', 'Missing the 40% sub-minimum on any Priority Element (Ownership, Skills Dev, ESD) drops the enterprise’s B-BBEE status by 1 full level (Discounting Principle).'],
            ['OHS Act 85 of 1993 & COIDA 130 of 1993', 'OHS s8 (Employer duty to provide safe environment, risk assessment, PPE), s14 (Employee duty to obey safety rules & report hazards), s17 (H&S Reps: 1 per 20 office or 1 per 50 factory/field when >20 staff), s37(2) Mandatory Contractor Agreement.', 'COIDA provides no-fault statutory compensation for occupational injuries/diseases funded by employer assessments; bars civil delictual lawsuits by employees against their employer.', 'Without a signed OHS s37(2) agreement and valid COIDA Letter of Good Standing, the client/employer is vicariously liable for sub-contractor site accidents.'],
          ],
        },
        examMarkRubricTip:
          'In EVERY LRA dismissal question, divide your answer into two explicit headings: "1. Substantive Fairness (Reason)" and "2. Procedural Fairness (Process under Schedule 8)." Never merge them!',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 4: Human Resource Management and South African Labour Law. This is where untrained managers lose hundreds of thousands of Rands at the CCMA because they let their temper override the Labour Relations Act!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And the golden rule of LRA Section 188 and Schedule 8 is simple: apart from Section 187 Automatically Unfair Dismissals—like firing a woman because she is pregnant, which carries up to 24 months compensation—there are only three recognised grounds for dismissal: Misconduct, Incapacity, and Section 189 Operational Requirements.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'And on all three grounds, having a valid reason—Substantive Fairness—is only half the battle! Even if you catch an employee red-handed on camera, if you fire them in the parking lot without a written charge sheet, notice, and an impartial disciplinary hearing, you lose at the CCMA for Procedural Unfairness!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Pair that with your BCEA numbers—45 ordinary hours, max 10 hours overtime at 1.5x, 21 consecutive days annual leave, 30 or 36 days sick leave per 3-year cycle, and minimum 1 week per year severance pay—and you can solve any labour law case study with 100% precision.',
      },
    ],
  },

  // MODULE 05: PROJECT, OPERATIONS & SUPPLY CHAIN MANAGEMENT (Units 5.1 - 5.7)
  M05: {
    sections: [
      {
        heading: '1. Complete Project Management Lifecycle, PID, WBS, RACI, Critical Path Method (CPM/PERT) & Earned Value (Burke Ch. 1–14)',
        textbookCitation: 'Burke, R. Fundamentals of Project Management (Juta), Ch. 1–14',
        corePrinciple:
          'A project is a temporary, unique endeavour undertaken to create a specific deliverable within the Quadruple Constraint (Scope, Time, Cost, Quality) across 5 PMBOK Lifecycle Phases (Initiation, Planning, Execution, Monitoring & Control, Closure).',
        keyTableOrComparison: {
          headers: ['Project Tool / Phase', 'Exact Mechanics & Mathematical Formulas', 'Step-by-Step Worked Execution Rule', 'Exam Diagnostic & Risk Countermeasure'],
          rows: [
            ['1. Initiation & PID / Charter', 'Business Case -> Feasibility Study (Technical, Economic NPV/IRR, Legal, Operational, Schedule) -> Stakeholder Power-Interest Grid -> Project Charter (PID).', 'Power-Interest Grid: High Power + High Interest = Manage Closely; High Power + Low Interest = Keep Satisfied; Low Power + High Interest = Keep Informed; Low/Low = Monitor.', 'The Project Charter formally authorizes the Project Manager to spend budget and commit organizational resources.'],
            ['2. Scope, WBS & RACI Matrix', 'Work Breakdown Structure (WBS) decomposes project into hierarchical Deliverables -> Work Packages (100% Rule). RACI assigns Responsible (Doer), Accountable (Single Boss), Consulted (2-way expert), Informed (1-way notified).', 'Every row in a RACI matrix MUST have exactly ONE "A" (Accountable owner) so buck-passing is impossible.', 'Scope Creep (unauthorized expansion of scope without budget/time increase) is prevented via a formal Change Control Board & written Variation Orders.'],
            ['3. Critical Path Method (CPM) & PERT', 'Forward Pass (Early Start ES, Early Finish EF = ES + Duration; take MAX EF at merge nodes) -> Backward Pass (Late Finish LF, Late Start LS = LF - Duration; take MIN LS at burst nodes).', 'Total Float (Slack) = LS - ES = LF - EF. The Critical Path is the longest duration chain through the network and has ZERO Float (Float = 0).', 'PERT 3-Point Estimate: Expected Duration t_e = (t_o + 4t_m + t_p) / 6; Standard Deviation sigma = (t_p - t_o) / 6. Schedule compression: Crashing (adding resources/cost to critical path) vs Fast-Tracking (overlapping sequential tasks in parallel = high rework risk).'],
            ['4. Risk Matrix & Earned Value (EVM)', 'Risk Score = Probability x Impact. 4 Threat Responses: Avoid (eliminate cause), Mitigate (reduce P or I), Transfer (insurance/fixed-price subcontract), Accept (contingency reserve).', 'EVM: Cost Variance CV = EV - AC (<0 over budget); Schedule Variance SV = EV - PV (<0 behind schedule); CPI = EV / AC; SPI = EV / PV; Estimate at Completion EAC = BAC / CPI.', 'Memory Trick: In every Earned Value formula, EV (Earned Value) ALWAYS comes first! (EV - AC, EV - PV, EV / AC, EV / PV).'],
          ],
        },
        formulaOrStatuteBox: {
          title: 'Worked Example: Critical Path Method (CPM) & PERT Calculation',
          expression:
            'Task A (4d, no pred) -> Task B (6d, after A) & Task C (3d, after A) -> Task D (5d, after both B & C)',
          interpretation:
            '1. Forward Pass: Task A: ES=0, EF=4. Task B: ES=4, EF=10. Task C: ES=4, EF=7. Task D waits for BOTH B and C, so ES_D = max(10, 7) = 10, EF_D = 10 + 5 = 15 days total project duration.\n2. Backward Pass: Task D: LF=15, LS=10 (Float=0). Task B: LF=10, LS=4 (Float = 4-4 = 0 -> CRITICAL!). Task C: LF=10, LS = 10-3 = 7 (Float = LS - ES = 7 - 4 = 3 days of Float!).\n3. Critical Path = A -> B -> D (15 days, zero float). Task C can be delayed by up to 3 days without delaying the project!',
        },
        examMarkRubricTip:
          'When asked how to shorten a project schedule by 4 days, ONLY crash activities that sit on the Critical Path (Float = 0), starting with the critical activity that has the lowest crash cost per day!',
      },
      {
        heading: '2. Complete Operations Management (4Vs, Layouts), Inventory (EOQ/ROP), Purchasing (7 Rights) & TQM/Lean (Pycraft Ch. 1–17)',
        textbookCitation: 'Pycraft, Singh, Phihlela, Slack et al. (Pearson SA), Ch. 1–17; Erasmus Ch. 11 & 15',
        corePrinciple:
          'Operations Management transforms Inputs (Transformed resources: materials/info/customers + Transforming resources: facilities/staff) into Outputs across the 4Vs profile to achieve the 5 Performance Objectives (Quality, Speed, Dependability, Flexibility, Cost) while optimizing Supply Chain inventory via EOQ, JIT, and TQM.',
        keyTableOrComparison: {
          headers: ['Operations Domain', 'Complete Sub-Categories & Definitions', 'Formulas & Quantitative Rules', 'Practical SA Industrial Application'],
          rows: [
            ['Process Types & Facility Layouts', '5 Process Types: Project (bridge/ship), Jobbing (custom toolmaker), Batch (bakery/clothing), Mass (auto assembly), Continuous (oil refinery/power station).', '4 Layouts: Fixed-Position (product stays still; workers/tools move to it), Process/Functional (grouped by machine/department), Cellular (U-shaped family work cells), Product/Line (dedicated assembly line).', 'High Volume + Low Variety uses Mass/Continuous with Product Layout; Low Volume + High Variety uses Jobbing with Process Layout.'],
            ['Inventory Control (EOQ, ROP & ABC)', '3 Inventory Costs: Holding/Carrying Cost (storage, insurance, spoilage, tied-up capital), Ordering Cost (admin, transport, receiving), Stockout Cost (lost sales, production halt).', 'EOQ = sqrt( (2 x Annual Demand D x Order Cost S) / Annual Holding Cost H ) | Reorder Point ROP = (Daily Demand d x Lead Time L) + Safety Stock.', 'ABC Pareto Rule: Class A (top 15–20% of items = 75–80% of Rand value -> tight daily control); Class B (30% items = 15% value); Class C (50% items = 5% value -> bulk two-bin reorder).'],
            ['Purchasing (7 Rights) & Lean / JIT', '7 Rights of Purchasing: Right Quality, Right Quantity, Right Time, Right Place, Right Source/Supplier, Right Price, Right Service.', 'Lean 7 Wastes (TIMWOOD): Transport, Inventory, Motion, Waiting, Overproduction, Overprocessing, Defects. JIT delivers parts exactly as needed (zero buffer stock).', 'JIT requires ultra-reliable local suppliers and zero defects; vulnerable to port/rail disruptions (requiring strategic buffer safety stock in SA).'],
            ['Total Quality Management (TQM) & Six Sigma', '4 Costs of Quality: Prevention Costs (training, preventive maintenance) + Appraisal Costs (inspection/testing) vs Internal Failure (scrap/rework) + External Failure (warranty claims, recalls, lost reputation).', 'Deming PDCA Cycle (Plan-Do-Check-Act); ISO 9001 Quality Management System; Six Sigma DMAIC (Define, Measure, Analyze, Improve, Control -> <=3.4 defects per million).', 'Spending R1 on Prevention (Feedforward quality design) saves R10 to R100 in External Failure warranty and legal liability costs.'],
          ],
        },
        examMarkRubricTip:
          'In EOQ exam calculations, always check that Demand (D) and Holding Cost (H) use the SAME time period (both Annual!). If monthly demand is given as 1,000 units, multiply by 12 to get Annual Demand D = 12,000 before plugging into the EOQ square root!',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 5: Project, Operations, and Supply Chain Management. Remember the core difference: Operations is repetitive ongoing work to keep the business running; a Project is a temporary, unique mission with a fixed start, fixed end, and the Quadruple Constraint of Scope, Time, Cost, and Quality.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'In Project Scheduling, master the Forward Pass and Backward Pass on your network diagram. The sequence of activities with Zero Float is your Critical Path. If any activity on the Critical Path is delayed by one day, the entire project handover is delayed by one day!',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'And in Earned Value Management, use the golden memory rule: Earned Value (EV) always comes first in the formula! Cost Variance is EV minus Actual Cost; Schedule Variance is EV minus Planned Value; CPI is EV divided by AC; and SPI is EV divided by PV.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Finally, in Operations and Supply Chain, pair the Economic Order Quantity square-root formula with the 7 Rights of Purchasing, the 7 Wastes of Lean TIMWOOD, and ISO 9001 Total Quality Management.',
      },
    ],
  },
};
