export interface SAStatuteReference {
  id: string;
  shortTitle: string;
  fullCitation: string;
  moduleIds: string[];
  corePurpose: string;
  keyExamSections: {
    section: string;
    rule: string;
    realWorldImpact: string;
  }[];
  mnemonicHook: string;
}

export interface PrescribedTextbookReference {
  id: string;
  moduleId: string;
  moduleCode: string;
  title: string;
  authors: string;
  edition: string;
  publisher: string;
  isbnOrNote: string;
  completeChapterList: string[];
}

export const SA_STATUTORY_CANON: SAStatuteReference[] = [
  {
    id: 'COMPANIES_ACT_71_2008',
    shortTitle: 'Companies Act 71 of 2008',
    fullCitation: 'Companies Act 71 of 2008 (as amended, effective 1 May 2011)',
    moduleIds: ['M01', 'M02', 'M06'],
    corePurpose: 'Governs the incorporation, juristic personality, governance, solvency/liquidity, director fiduciary duties, and business rescue of all companies in South Africa.',
    mnemonicHook: 'J-M-S-F-B: Juristic Person (s19), MOI (s15), Solvency & Liquidity (s4), Fiduciary Duty (s76/77), Business Rescue (Ch 6 s128).',
    keyExamSections: [
      {
        section: 'Section 8 & 19 (Juristic Personality & Categories)',
        rule: 'Distinguishes Profit Companies — Private (Pty) Ltd, Personal Liability (Inc), Public (Ltd), State-Owned (SOC Ltd) — from Non-Profit Companies (NPC). Upon CIPC registration, a company becomes a separate juristic person distinct from its shareholders.',
        realWorldImpact: 'Shareholders of a (Pty) Ltd enjoy limited liability; personal assets cannot be attached for company debts unless pierced under s20(9) or reckless trading (s22). Directors of an Inc are jointly and severally liable for debts contracted during office (s19(3)).',
      },
      {
        section: 'Section 15 (Memorandum of Incorporation — MOI)',
        rule: 'Single founding constitutional document replacing legacy Memorandum and Articles of Association. Contains unalterable provisions, alterable default provisions, and optional restrictive conditions (RF).',
        realWorldImpact: 'Any internal rule or shareholder agreement inconsistent with the Act or MOI is void to the extent of the inconsistency.',
      },
      {
        section: 'Section 4 (Solvency and Liquidity Test)',
        rule: 'Mandatory 2-limbed test before any dividend distribution (s46), share buy-back (s48), or financial assistance (s44/45): (1) Fair value of Total Assets >= Total Liabilities (Solvency), AND (2) Company can pay its debts as they become due in the ordinary course of business for the next 12 months (Liquidity).',
        realWorldImpact: 'Directors who authorize a dividend without passing and minuting the s4 Solvency & Liquidity Test are personally liable under s77.',
      },
      {
        section: 'Section 22, 76 & 77 (Reckless Trading & Director Fiduciary Liability)',
        rule: 'Section 22 prohibits carrying on business recklessly, with gross negligence, or with intent to defraud. Section 76 codifies the fiduciary duty of good faith, proper purpose, best interests of the company, and reasonable care/skill/diligence (Business Judgment Rule s76(4)).',
        realWorldImpact: 'Pierces the corporate shield and imposes personal financial liability on directors for losses suffered by the company or creditors.',
      },
      {
        section: 'Chapter 6 (Sections 128–154 — Business Rescue)',
        rule: 'Rehabilitative procedure for a "financially distressed" company (unlikely to pay debts within 6 months or likely to become insolvent within 6 months). Imposes a temporary moratorium (s133) on legal claims while a Business Rescue Practitioner (BRP) develops a turnaround plan.',
        realWorldImpact: 'Preserves jobs and returns a higher dividend to creditors than immediate liquidation.',
      },
    ],
  },
  {
    id: 'KING_IV_2016',
    shortTitle: 'King IV Report on Corporate Governance (2016)',
    fullCitation: 'King IV Report on Corporate Governance for South Africa, 2016 (Institute of Directors in South Africa — IoDSA)',
    moduleIds: ['M01', 'M02', 'M06'],
    corePurpose: 'Establishes ethical leadership, stakeholder inclusivity, integrated thinking across the 6 capitals, and corporate citizenship across all SA entities.',
    mnemonicHook: 'E-G-E-L Outcomes: Ethical Culture, Good Performance, Effective Control, Legitimacy (via Apply AND Explain across 17 Principles).',
    keyExamSections: [
      {
        section: 'Apply AND Explain Regime (vs. King III Apply OR Explain)',
        rule: 'Assumes application of all 17 principles (16 general + 1 for institutional investors) and requires the Governing Body to explain the specific practices implemented to achieve the principles proportionally.',
        realWorldImpact: 'Moves corporate governance from mindless "tick-box" compliance to mindful outcomes-based governance.',
      },
      {
        section: 'The 4 Governance Outcomes (E-G-E-L)',
        rule: '1. Ethical Culture, 2. Good Performance (value creation), 3. Effective Control, 4. Legitimacy (trust and licence to operate).',
        realWorldImpact: 'Standard 4-mark or 8-mark exam question across MANCOSA, Regenesys, Milpark, IIE, and UNISA.',
      },
      {
        section: 'The 6 Capitals & Triple Context',
        rule: 'Organizations operate in a Triple Context (Economy, Society, Environment) and transform 6 Capitals: Financial, Manufactured, Intellectual, Human, Social & Relationship, and Natural Capital.',
        realWorldImpact: 'Forms the foundation of Integrated Annual Reporting.',
      },
    ],
  },
  {
    id: 'LRA_66_1995',
    shortTitle: 'Labour Relations Act 66 of 1995 (LRA)',
    fullCitation: 'Labour Relations Act 66 of 1995 (as amended)',
    moduleIds: ['M01', 'M04', 'M06'],
    corePurpose: 'Gives effect to Section 23 of the Constitution (fair labour practices), regulating trade unions, collective bargaining, strikes/lockouts, unfair dismissals, and the CCMA/Labour Court.',
    mnemonicHook: 'M-I-O Dismissal Triad: Misconduct, Incapacity (Performance/Health), Operational Requirements (s189 Retrenchment) — each requires Substantive + Procedural Fairness.',
    keyExamSections: [
      {
        section: 'Sections 12–16 (Trade Union Organizational Rights)',
        rule: 'Sufficiently representative unions gain Access to workplace (s12), Stop-order fee deductions (s13), and Leave for union activities (s15). Majority unions (50%+1) also gain Trade Union Representatives / Shop Stewards (s14) and Disclosure of Information (s16).',
        realWorldImpact: 'Employers cannot refuse statutory organizational rights to qualifying registered trade unions.',
      },
      {
        section: 'Section 64–68 (Protected vs. Unprotected Strikes & Lockouts)',
        rule: 'For a strike to be Protected: (1) Issue in dispute must be referred to CCMA/Bargaining Council for conciliation, (2) Certificate of non-resolution issued OR 30 days elapsed, AND (3) At least 48 hours written notice given to employer (7 days if State is employer). prohibited in Essential & Maintenance Services.',
        realWorldImpact: 'Protected strikers cannot be dismissed for striking (immunized against civil claims, "no work no pay" applies) but CAN be dismissed for strike misconduct (violence/intimidation) or s189 operational requirements.',
      },
      {
        section: 'Sections 185–188 & Schedule 8 (Fair vs. Unfair Dismissal)',
        rule: 'Every employee has the right not to be unfairly dismissed (s185). Apart from Automatically Unfair Dismissals (s187: pregnancy, union activity, protected strike, whistleblowing, discrimination — up to 24 months compensation), a dismissal is fair ONLY if the employer proves BOTH: (1) Substantive Fairness (a valid and fair reason under Misconduct, Incapacity, or Operational Requirements), AND (2) Procedural Fairness (a fair inquiry/consultation process per Schedule 8).',
        realWorldImpact: 'Firing a thief on the spot without a disciplinary hearing is Substantively Fair but Procedurally Unfair, resulting in CCMA compensation awards against the employer!',
      },
      {
        section: 'Section 189 & 189A (Operational Requirements / Retrenchment)',
        rule: 'No-fault dismissal for economic, technological, or structural needs. Requires written s189(3) notice and joint consensus-seeking consultation on: avoiding dismissals, minimizing numbers, timing, mitigating effects, selection criteria (LIFO + key skills), and statutory severance pay (min 1 week remuneration per completed year of continuous service under BCEA s41).',
        realWorldImpact: 'Treating a retrenchment consultation as a mere "announcement" of a pre-made decision violates s189 procedural fairness.',
      },
    ],
  },
  {
    id: 'BCEA_75_1997',
    shortTitle: 'Basic Conditions of Employment Act 75 of 1997 (BCEA)',
    fullCitation: 'Basic Conditions of Employment Act 75 of 1997 (as amended)',
    moduleIds: ['M04', 'M06'],
    corePurpose: 'Sets the statutory floor of minimum working conditions (hours, overtime, meal breaks, leave, notice periods, and remuneration particulars) for all South African employees.',
    mnemonicHook: '45-10-21-30-4-10-3: 45h Max Ordinary Week, 10h Max Overtime (1.5x/2x), 21d Annual Leave, 30/36d Sick Leave (36m), 4m Maternity, 10d Parental, 3d Family Responsibility.',
    keyExamSections: [
      {
        section: 'Sections 9–18 (Working Time, Overtime, Sundays & Night Work)',
        rule: 'Max 45 ordinary hours/week (<=9h/day if working <=5 days; <=8h/day if working >5 days). Overtime only by agreement, max 10h/week (max 12h total on any day), paid at 1.5x normal wage (or paid time off by agreement). Sunday/Public Holiday work paid at 2.0x (1.5x if Sunday is ordinary working day). Meal interval of 60 min after 5 continuous hours (reducible to 30 min by written agreement).',
        realWorldImpact: 'Employees earning above the Minister’s BCEA Annual Earnings Threshold are exempt from the Working Time chapter sections (s9–18).',
      },
      {
        section: 'Sections 20–27 (Statutory Leave Entitlements)',
        rule: 'Annual Leave: 21 consecutive days (15 working days) full pay per annual cycle (or 1 day per 17 days worked). Sick Leave: Days worked in a 6-week period (30 days for 5-day worker; 36 days for 6-day worker) over a 36-month cycle (1 day per 26 days worked in first 6 months); medical certificate required if absent >2 consecutive days or >2 occasions in 8 weeks. Maternity Leave: 4 consecutive months (unpaid, claimed via UIF; no work for 6 weeks after birth). Parental Leave: 10 consecutive days. Family Responsibility Leave: 3 paid days/year (for employee working >4 months and >=4 days/week: child sick, death of spouse/parent/child/sibling/grandparent).',
        realWorldImpact: 'Annual leave cannot be exchanged for cash except upon termination of employment.',
      },
      {
        section: 'Section 37 (Notice of Termination)',
        rule: 'Minimum written notice: 1 week (if employed <=6 months), 2 weeks (if employed >6 months but <=1 year), 4 weeks (if employed >1 year, or farm/domestic worker >6 months).',
        realWorldImpact: 'Notice may not be given during any period of statutory leave and cannot run concurrently with annual leave.',
      },
    ],
  },
  {
    id: 'EEA_55_1998_BBBEE_53_2003',
    shortTitle: 'Employment Equity Act 55 of 1998 & B-BBEE Act 53 of 2003',
    fullCitation: 'Employment Equity Act 55 of 1998 & Broad-Based Black Economic Empowerment Act 53 of 2003',
    moduleIds: ['M01', 'M04', 'M06'],
    corePurpose: 'Eliminates unfair workplace discrimination (Chapter II — all employers), implements Affirmative Action for Designated Groups (Chapter III — designated employers), and scores broad-based economic transformation.',
    mnemonicHook: 'EEA 2-Chapter Split + B-BBEE O-M-S-E-S (Ownership, Management Control, Skills Development, Enterprise & Supplier Development, Socio-Economic Development).',
    keyExamSections: [
      {
        section: 'EEA Chapter II (Sections 5–11 — Prohibition of Unfair Discrimination)',
        rule: 'Applies to ALL employers and job applicants (s9). Prohibits direct and indirect unfair discrimination on 19 listed grounds (race, gender, sex, pregnancy, marital status, family responsibility, ethnic/social origin, colour, sexual orientation, age, disability, religion, HIV status, conscience, belief, political opinion, culture, language, birth) or any other arbitrary ground. Includes Equal Pay for Work of Equal Value (s6(4)).',
        realWorldImpact: 'Only two valid statutory defences to discrimination exist under s6(2): (a) Affirmative Action consistent with the Act, or (b) Inherent requirements of the job.',
      },
      {
        section: 'EEA Chapter III (Sections 12–27 — Affirmative Action)',
        rule: 'Applies to Designated Employers (>=50 employees or sector schedule). Benefits Designated Groups: Black people (Africans, Coloureds, Indians who are SA citizens by birth/descent or naturalised prior to 27 April 1994), Women, and People with Disabilities. Requires Workforce Consultation (s16), Barrier Analysis (s19), an Employment Equity Plan (s20), and annual EEA2/EEA4 reporting (s21).',
        realWorldImpact: 'Under s15(3), Affirmative Action includes preferential treatment and numerical goals, but excludes rigid quotas.',
      },
      {
        section: 'B-BBEE Generic Scorecard (5 Elements)',
        rule: '1. Ownership, 2. Management Control, 3. Skills Development, 4. Enterprise and Supplier Development (ESD — Preferential Procurement + Supplier/Enterprise Development), 5. Socio-Economic Development (SED). Tiered into EMEs (<R10M turnover: automatic Level 4, or Level 1/2 if 100%/51% Black-owned), QSEs (R10M–R50M), and Generic Enterprises (>R50M).',
        realWorldImpact: 'Priority elements (Ownership, Skills Development, ESD) carry a 40% sub-minimum threshold; missing a sub-minimum drops the B-BBEE status by 1 level (Discounting Principle).',
      },
    ],
  },
  {
    id: 'CPA_68_2008_NCA_34_2005',
    shortTitle: 'Consumer Protection Act 68 of 2008 & National Credit Act 34 of 2005',
    fullCitation: 'Consumer Protection Act 68 of 2008 (CPA) & National Credit Act 34 of 2005 (NCA)',
    moduleIds: ['M01', 'M03', 'M06'],
    corePurpose: 'Protects consumers against unfair trade practices, defective goods, and reckless credit extension.',
    mnemonicHook: 'CPA s16 (5-day cooling off), s55–56 (6-month implied warranty: Repair/Replace/Refund at CONSUMER choice, kills Voetstoots), s61 (Strict Product Liability); NCA s80 (Reckless Credit) & s103(5) (In Duplum).',
    keyExamSections: [
      {
        section: 'CPA Sections 5, 16, 49, 55, 56 & 61',
        rule: 'Applies to all suppliers acting in the ordinary course of business where the consumer is a natural person OR a juristic person with asset value and annual turnover BELOW R2 million. Section 16 gives a 5-business-day cooling-off right on transactions resulting from direct marketing. Section 55–56 creates an automatic 6-month implied warranty of quality (consumer chooses Repair, Replace, or Refund if defective within 6 months, abolishing the common-law voetstoots defence for CPA sales). Section 61 imposes Strict No-Fault Liability on producers, importers, distributors, and retailers for harm caused by unsafe/defective goods.',
        realWorldImpact: 'A private once-off sale of a used car by a non-dealer is NOT in the ordinary course of business, so the CPA does not apply and a common-law voetstoots clause remains valid there.',
      },
      {
        section: 'NCA Sections 80–86 & 103(5) (Reckless Credit & Statutory In Duplum Rule)',
        rule: 'Credit provider must conduct a pre-agreement affordability assessment (s81). Credit is reckless if no assessment was done, or if the consumer did not understand the risks/costs, or if granting the credit rendered the consumer over-indebted. Section 103(5) Statutory In Duplum rule caps all unpaid arrear interest, fees, and legal collection costs from exceeding the unpaid principal debt at the time of default.',
        realWorldImpact: 'Courts can suspend or set aside reckless credit agreements and refer over-indebted consumers to Debt Counselling (s86).',
      },
    ],
  },
  {
    id: 'VAT_ACT_89_1991',
    shortTitle: 'Value-Added Tax Act 89 of 1991 & Income Tax Act 58 of 1962',
    fullCitation: 'Value-Added Tax Act 89 of 1991 & Income Tax Act 58 of 1962 (SARS)',
    moduleIds: ['M01', 'M02', 'M07', 'M08'],
    corePurpose: 'Governs South African 15% Value-Added Tax (Output minus Input Tax), Corporate Income Tax (27%), Small Business Corporation (SBC) tiered rates, and PAYE/SDL/UIF payroll levies.',
    mnemonicHook: '15/115 Inclusive Extraction; Standard (15%) vs. Zero-Rated (0% — Input VAT claimable!) vs. Exempt (No Output, NO Input VAT claimable!).',
    keyExamSections: [
      {
        section: 'Standard (15%), Zero-Rated (0%, s11) & Exempt Supplies (s12)',
        rule: 'Compulsory VAT registration at >R1,000,000 taxable supplies in 12 months (voluntary >R50,000). Zero-rated supplies (19 basic foodstuffs like brown bread, maize meal, milk, eggs, fresh fruit/veg, exports, illuminating paraffin) are taxable at 0%, so the vendor CAN claim full Input VAT on associated costs. Exempt supplies (financial services, residential rental, passenger road/rail transport, educational services) are outside the VAT system—NO Output VAT is charged and NO Input VAT may be claimed.',
        realWorldImpact: 'Denied Input VAT items under s17(2): Entertainment (food/drinks/hospitality for clients or staff), acquisition of a "motor car" (passenger vehicle), and club subscriptions.',
      },
    ],
  },
  {
    id: 'POPIA_4_2013_ECTA_25_2002',
    shortTitle: 'POPIA Act 4 of 2013 & ECTA Act 25 of 2002',
    fullCitation: 'Protection of Personal Information Act 4 of 2013 & Electronic Communications and Transactions Act 25 of 2002',
    moduleIds: ['M06', 'M09', 'M10'],
    corePurpose: 'Governs data privacy, the 8 conditions for lawful processing of personal information, electronic contracts (Reception Theory), electronic signatures, and digital evidence.',
    mnemonicHook: 'POPIA 8 Conditions (Accountability, Processing Limitation, Purpose Spec, Further Processing, Info Quality, Openness, Security Safeguards, Data Subject Participation) + ECTA s22 Reception Theory.',
    keyExamSections: [
      {
        section: 'POPIA Sections 8–22 (8 Conditions & Breach Notification)',
        rule: 'Applies to Responsible Parties processing Personal Information of natural AND juristic persons in SA. Requires lawful justification/consent, minimal collection for a specific purpose, appropriate technical/organizational security safeguards (s19), and immediate notification to the Information Regulator and Data Subjects upon any data compromise (s22).',
        realWorldImpact: 'Administrative fines up to R10 million and civil damages liability for data breaches.',
      },
      {
        section: 'ECTA Sections 11–15 & 22 (Electronic Contracts & Reception Theory)',
        rule: 'Data messages have full legal validity (s11). Where law requires a signature by statute, an Advanced Electronic Signature (AES) is required (s13(1)); where parties require a signature by agreement, any ordinary electronic signature suffices (s13(3)). Under s22(2), an electronic contract (email/WhatsApp/web) is concluded at the time and place where the acceptance data message enters the offeror’s information system and is capable of being retrieved (Reception Theory), EVEN IF the offeror has not yet read it!',
        realWorldImpact: 'Critical exam distinction: Postal contracts use Expedition Theory; telephone/face-to-face use Information Theory; email/WhatsApp/online use ECTA s22 Reception Theory.',
      },
    ],
  },
  {
    id: 'OHS_85_1993_COIDA_130_1993',
    shortTitle: 'OHS Act 85 of 1993 & COIDA 130 of 1993',
    fullCitation: 'Occupational Health and Safety Act 85 of 1993 & Compensation for Occupational Injuries and Diseases Act 130 of 1993',
    moduleIds: ['M04', 'M05', 'M06'],
    corePurpose: 'Enforces workplace health and safety governance, risk assessments, mandatory contractor agreements, and no-fault occupational injury/disease compensation.',
    mnemonicHook: 'OHS s8 (Employer Duty), s14 (Employee Duty), s17 (H&S Reps 1:20 / 1:50), s37(2) (Mandatory Contractor Agreement) + COIDA Letter of Good Standing.',
    keyExamSections: [
      {
        section: 'OHS Act Sections 8, 14, 17, 19 & 37(2)',
        rule: 'Section 8 requires every employer to provide and maintain, as far as is reasonably practicable, a working environment that is safe and without risk to health (hazard identification, risk assessment, PPE, training). Section 14 requires employees to take reasonable care for their own and others’ safety and report unsafe conditions immediately. Section 37(2) allows a client/employer to enter a written Mandatory Agreement with an independent contractor allocating OH&S compliance accountability on site.',
        realWorldImpact: 'Without a signed s37(2) agreement and valid COIDA Letter of Good Standing, the principal employer is vicariously liable for contractor safety violations.',
      },
    ],
  },
];

export const PRESCRIBED_TEXTBOOK_CATALOGUE: PrescribedTextbookReference[] = [
  {
    id: 'TB_ERASMUS_12E',
    moduleId: 'M01',
    moduleCode: 'BMN501',
    title: 'Introduction to Business Management',
    authors: 'Erasmus, B., Rudansky-Kloppers, S., & Strydom, J. (Eds.)',
    edition: '11th / 12th Edition',
    publisher: 'Oxford University Press Southern Africa (Cape Town)',
    isbnOrNote: 'ISBN 9780190745776 — Primary SA NQF 5 Bible across UNISA, MANCOSA, IIE, Regenesys, STADIO & Boston',
    completeChapterList: [
      'Ch 1: The Business World and Business Management',
      'Ch 2: Entrepreneurship',
      'Ch 3: Establishing a Business (Forms of Ownership & Companies Act 71 of 2008)',
      'Ch 4: The Business Environment (Micro, Market/Porter 5 Forces, Macro/PESTLE)',
      'Ch 5: Corporate Social Responsibility & Corporate Governance (King IV)',
      'Ch 6: Introduction to General Management (Levels, Skills, Roles & Management Schools)',
      'Ch 7: Planning (SMART, MBO, Strategic/Tactical/Operational Plans & Decision-Making)',
      'Ch 8: Organising (Departmentalization, Authority/Responsibility/Accountability, Delegation)',
      'Ch 9: Leading (Power Bases, Leadership Models & Motivation Theories)',
      'Ch 10: Controlling the Management Process (4-Step Loop, Control Timings, Focal Points & Balanced Scorecard)',
      'Ch 11: Operations Management',
      'Ch 12: Human Resource Management and the SA Labour Legislative Framework',
      'Ch 13: Marketing Management',
      'Ch 14: Financial Management',
      'Ch 15: Purchasing and Supply Chain Management',
    ],
  },
  {
    id: 'TB_CORREIA_DEMPSEY_FIN',
    moduleId: 'M02',
    moduleCode: 'FIN502',
    title: 'Basic Financial Management & Introduction to Financial Accounting',
    authors: 'Correia, C., Flynn, D., Uliana, E., & Wormald, M. / Dempsey, A. et al. / Cloete, M. & Marimuthu, F.',
    edition: 'Latest SA Editions',
    publisher: 'Juta / LexisNexis SA / Van Schaik',
    isbnOrNote: 'Covers IFRS Conceptual Framework, Double-Entry Ledger, 15% SA VAT, Financial Statements, Ratios, CVP Break-Even, Budgeting & TVM/NPV',
    completeChapterList: [
      'Unit 2.1: Accounting Environment, Users & IFRS Conceptual Framework',
      'Unit 2.2: The Accounting Equation (A = E + L) & Double-Entry Bookkeeping (DEAD CLIC)',
      'Unit 2.3: South African 15% VAT Mechanics (Output, Input, Standard, Zero-Rated, Exempt)',
      'Unit 2.4: Source Documents, 8 Subsidiary Journals, General Ledger & Trial Balance',
      'Unit 2.5: Year-End Adjustments, Inventory Valuation (FIFO vs Weighted Avg), Depreciation & Bank Recon',
      'Unit 2.6: Preparing the Income Statement, Balance Sheet & Statement of Cash Flows',
      'Unit 2.7: Financial Ratio Analysis (5 Pillars & 3-Factor DuPont Identity)',
      'Unit 2.8: Management Accounting — Cost Classification & Cost-Volume-Profit (Break-Even) Analysis',
      'Unit 2.9: Master Budgets, Cash Flow Forecasting & Variance Analysis',
      'Unit 2.10: Working Capital Management (CCC), Time Value of Money & Capital Budgeting (Payback, ARR, NPV, IRR)',
    ],
  },
  {
    id: 'TB_CANT_BOSHOFF_MKT',
    moduleId: 'M03',
    moduleCode: 'MKT503',
    title: 'Principles of Marketing: A South African Perspective',
    authors: 'Cant, M.C., & Strydom, J.W. / Boshoff, C. et al.',
    edition: 'Latest SA Editions',
    publisher: 'Juta / Oxford University Press Southern Africa',
    isbnOrNote: 'Covers Marketing Orientations, MIS & Research, SA Consumer Behaviour (LSM/SEM), STP, 4Ps, and Services 7Ps + SERVQUAL',
    completeChapterList: [
      'Unit 3.1: Nature & Evolution of Marketing Orientations',
      'Unit 3.2: Marketing Information Systems (MIS) & The 7-Step Marketing Research Process',
      'Unit 3.3: Consumer & B2B Buyer Behaviour (SA LSM & SEM 1–10 Supergroups)',
      'Unit 3.4: Market Segmentation, Targeting & Positioning (STP)',
      'Unit 3.5: Product & Branding Decisions (3 Product Layers, PLC, NPD & Rogers Diffusion)',
      'Unit 3.6: Pricing Decisions (Cost/Value/Competition, Skimming vs Penetration, Adjustments)',
      'Unit 3.7: Distribution / Place Decisions (Channels, Intensive/Selective/Exclusive Intensity)',
      'Unit 3.8: Integrated Marketing Communications (AIDA, Promotional Mix) & Services Marketing (7Ps & SERVQUAL R-A-T-E-R)',
    ],
  },
  {
    id: 'TB_NEL_WARNICH_HRM',
    moduleId: 'M04',
    moduleCode: 'HRM504',
    title: 'Human Resources Management in South Africa',
    authors: 'Nel, P.S., Werner, A., Poisat, P. et al. / Warnich, S., Carrell, M.R. et al.',
    edition: '11th Edition / 6th SA Edition',
    publisher: 'Oxford University Press SA / Cengage Learning',
    isbnOrNote: 'Covers SHRM, Personal Mastery (EQ/SQ), Job Design, Recruitment/Selection, Training (ADDIE/SDA/SETA), Appraisals, Paterson Grading & LRA/BCEA/EEA/OHS',
    completeChapterList: [
      'Unit 4.1: Strategic HRM & Personal Mastery (Goleman EQ, Thomas-Kilmann Conflict, Eisenhower Matrix)',
      'Unit 4.2: HR Planning, Job Analysis (JD vs JS) & Job Design (Hackman & Oldham)',
      'Unit 4.3: Talent Acquisition — EEA-Compliant Recruitment, Selection Funnel & Onboarding',
      'Unit 4.4: Training & Development (ADDIE, Kirkpatrick 4 Levels, SDA/SDLA 1% Levy, SETAs, WSP/ATR)',
      'Unit 4.5: Performance Management, KPIs, 360-Appraisals & 7 Rater Biases',
      'Unit 4.6: Compensation, Paterson Job Grading (Bands A–F), Benefits & Employee Wellness',
      'Unit 4.7: SA Labour Law I — BCEA 75 of 1997, EEA 55 of 1998 & B-BBEE Act 53 of 2003',
      'Unit 4.8: SA Labour Law II — LRA 66 of 1995 (Strikes, Schedule 8 Dismissals, CCMA), OHS Act 85 of 1993 & COIDA',
    ],
  },
  {
    id: 'TB_BURKE_PYCRAFT_POM',
    moduleId: 'M05',
    moduleCode: 'POM505',
    title: 'Fundamentals of Project Management & Operations Management (Southern African Perspectives)',
    authors: 'Burke, R. / Pycraft, M., Singh, H., Phihlela, K., Slack, N. et al.',
    edition: 'Latest SA Editions',
    publisher: 'Juta / Pearson South Africa',
    isbnOrNote: 'Covers 5 PMBOK Lifecycle Phases, PID, WBS, RACI, Critical Path Method (CPM/PERT), EVM, 4Vs Operations, EOQ/ROP, JIT & TQM/ISO 9001',
    completeChapterList: [
      'Unit 5.1: Project Management Foundations, Quadruple Constraint & 5 Lifecycle Phases',
      'Unit 5.2: Project Initiation, Feasibility Analysis, Stakeholder Grid & Project Charter (PID)',
      'Unit 5.3: Project Scope Management, Work Breakdown Structure (WBS) & RACI Matrix',
      'Unit 5.4: Project Scheduling, Network Diagrams, Critical Path Method (CPM), PERT & Crashing',
      'Unit 5.5: Project Cost Baseline, Risk Matrix (P x I), Earned Value Management (EVM) & Closure',
      'Unit 5.6: Operations Management — Transformation Model, 4Vs, Process Types & Facility Layouts',
      'Unit 5.7: Inventory Control (EOQ & ROP), Purchasing (7 Rights), Supply Chain, Lean/JIT & TQM',
    ],
  },
  {
    id: 'TB_SCHULZE_FOUCHE_LAW',
    moduleId: 'M06',
    moduleCode: 'LAW506',
    title: 'General Principles of Commercial Law & Legal Principles of Contracts',
    authors: 'Schulze, H., Kelbrick, R., Manamela, T. et al. / Fouché, M.A.',
    edition: '9th / 10th Edition',
    publisher: 'Juta / LexisNexis South Africa',
    isbnOrNote: 'Covers SA Legal System, 6 Contract Validity Pillars, Breach & Remedies, Sale, Lease, Agency, CPA, NCA, POPIA & ECTA',
    completeChapterList: [
      'Unit 6.1: The South African Legal System, Sources of Law & Hierarchy of Courts',
      'Unit 6.2: Law of Contract I — Consensus, Offer & Acceptance (Reception Theory) & Defects (Void vs Voidable)',
      'Unit 6.3: Law of Contract II — Capacity, Legality, Possibility, Formalities & Terms (Essentialia/Naturalia/Incidentalia)',
      'Unit 6.4: The 5 Forms of Breach of Contract, 3 Remedies & Termination of Obligations (Prescription)',
      'Unit 6.5: Specific Contracts — Sale (Risk vs Ownership, Latent Defects), Lease (Huur gaat voor koop), Agency & Insurance',
      'Unit 6.6: Statutory Commercial Compliance — CPA 68 of 2008, NCA 34 of 2005, POPIA 4 of 2013 & ECTA 25 of 2002',
    ],
  },
  {
    id: 'TB_WEGNER_QUANT',
    moduleId: 'M07',
    moduleCode: 'QMT507',
    title: 'Applied Business Statistics: Methods and Excel-Based Applications & Business Mathematics',
    authors: 'Wegner, T. / UNISA BNU1501 & QMI1500 Canon',
    edition: '5th Edition',
    publisher: 'Juta',
    isbnOrNote: 'Covers Business Arithmetic, Linear Equations, Compound Interest/Annuities/Amortization, Stevens 4 Scales, Descriptive Stats, Probability/Z-Scores, OLS Regression & Index Numbers',
    completeChapterList: [
      'Unit 7.1: Business Arithmetic, Percentages, Ratios, Mark-ups vs Margins & 15% VAT Math',
      'Unit 7.2: Algebra, Linear Functions (y = mx + c) & Simultaneous Equations in Business',
      'Unit 7.3: Financial Mathematics — Simple/Compound Interest, EAR, Annuities & Loan Amortization Schedules',
      'Unit 7.4: Data Types, Stevens’s 4 Measurement Scales (Nominal, Ordinal, Interval, Ratio) & Sampling Design',
      'Unit 7.5: Frequency Distributions, Histograms, Frequency Polygons & Ogives',
      'Unit 7.6: Descriptive Statistics — Mean, Median, Mode, Quartiles (IQR), Variance, Standard Deviation, CV & Skewness',
      'Unit 7.7: Probability Rules, Conditional Probability, Expected Value & The Standard Normal Distribution (Z-Scores)',
      'Unit 7.8: Correlation (Pearson r, R²), OLS Simple Linear Regression, Laspeyres/Paasche Index Numbers & Time Series',
    ],
  },
  {
    id: 'TB_MOHR_ECON',
    moduleId: 'M08',
    moduleCode: 'ECO508',
    title: 'Economics for South African Students',
    authors: 'Mohr, P., & Associates',
    edition: '6th Edition',
    publisher: 'Van Schaik Publishers (Pretoria)',
    isbnOrNote: 'ISBN 9780627037054 — Standard SA Economics Bible covering Micro & Macroeconomics',
    completeChapterList: [
      'Unit 8.1: Scarcity, Choice, Opportunity Cost & The Production Possibility Curve (PPC)',
      'Unit 8.2: The Circular Flow of Economic Activity (Injections I+G+X vs Leakages S+T+Z)',
      'Unit 8.3: Demand, Supply, Market Equilibrium & Government Price Ceilings / Price Floors',
      'Unit 8.4: Price, Income & Cross-Price Elasticities of Demand (Arc Midpoint Formula & Total Revenue Test)',
      'Unit 8.5: Short-Run Production (Diminishing Marginal Returns) & Short/Long-Run Cost Curves (MC, ATC, AVC, Economies of Scale)',
      'Unit 8.6: The 4 Market Structures (Perfect Competition, Monopolistic Competition, Oligopoly & Competition Act 89 of 1998, Monopoly)',
      'Unit 8.7: The 5 Macroeconomic Objectives in SA (Real GDP Growth, Unemployment, SARB 3–6% CPI Inflation, BoP, Gini Coefficient)',
      'Unit 8.8: Monetary Policy (SARB Repo Rate Transmission), Fiscal Policy (National Treasury & SARS) & Keynesian Multiplier',
    ],
  },
  {
    id: 'TB_FIELDING_CLEARY_COMM',
    moduleId: 'M09',
    moduleCode: 'COM509',
    title: 'Effective Business Communication in Organisations & The Communication Handbook',
    authors: 'Fielding, M., & Du Plooy-Cilliers, F. / Cleary, S. (Ed.)',
    edition: '4th Edition',
    publisher: 'Juta',
    isbnOrNote: 'Covers Transactional Model, Noise, Non-Verbal Codes, Correspondence, 10-Section Formal Reports, Meeting Governance, BATNA/ZOPA & Harvard Referencing',
    completeChapterList: [
      'Unit 9.1: Communication Theory, Transactional Model & The 5 Categories of Barriers/Noise',
      'Unit 9.2: Organizational Communication Channels, Grapevine, Non-Verbal Codes & Intercultural Competence',
      'Unit 9.3: Professional Written Correspondence (7 Cs, Direct vs Indirect Plans, Routine, Refusal & AIDA Persuasive Messages)',
      'Unit 9.4: The 10-Section Formal Investigative Business Report Blueprint & Executive Presentations',
      'Unit 9.5: Meeting Governance (Notice, Quorum, Agenda, Minutes, Terminology) & Negotiation (BATNA & ZOPA)',
      'Unit 9.6: Academic Literacy, SQ3R, Bloom’s Exam Action Verbs, PEEL Paragraphs & Complete Harvard Referencing Rules',
    ],
  },
  {
    id: 'TB_STAIR_DIS_WIL',
    moduleId: 'M10',
    moduleCode: 'DIS510',
    title: 'Principles of Business Information Systems, End-User Computing, Design Thinking & WIL Guide',
    authors: 'Stair, R., Reynolds, G., & Chesney, T. / Institutional EUC & WIL Guides',
    edition: 'Latest SA Adaptation',
    publisher: 'Cengage Learning SA',
    isbnOrNote: 'Covers Hardware/Cloud, Excel Formula Engineering, DIKW, TPS/MIS/DSS/ERP/CRM, Cybersecurity CIA Triad, Design Thinking & WIL PoE',
    completeChapterList: [
      'Unit 10.1: Computer Architecture, Operating Systems, Enterprise Networks & Cloud Service Models (IaaS, PaaS, SaaS)',
      'Unit 10.2: End-User Computing & Spreadsheet Formula Engineering for Business Managers (Excel / Sheets)',
      'Unit 10.3: Business Information Systems Architecture (DIKW, TPS, MIS, DSS/BI, ERP & CRM)',
      'Unit 10.4: Digital Transformation, E-Commerce, Cybersecurity Governance (CIA Triad, RPO/RTO, Cybercrimes Act) & 5-Stage Design Thinking',
      'Unit 10.5: Work-Integrated Learning (WIL) & Summative Applied Business Portfolio of Evidence (PoE) Capstone',
    ],
  },
];
