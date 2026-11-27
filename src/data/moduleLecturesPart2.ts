import { TextbookBlueprintSection, DualHostAudioLine } from '../types/curriculum';

/**
 * Exhaustive, minute-detail textbook lectures, comparison matrices, worked calculations,
 * and statutory breakdowns across Modules 06 to 10.
 */
export const MODULE_DEEP_LECTURES_PART2: Record<
  string,
  {
    sections: TextbookBlueprintSection[];
    lectureAudio: DualHostAudioLine[];
  }
> = {
  // MODULE 06: COMMERCIAL & BUSINESS LAW (Units 6.1 - 6.6)
  M06: {
    sections: [
      {
        heading: '1. Complete SA Legal System, 6 Contract Validity Pillars, Void vs. Voidable Defects & Contractual Terms (Schulze et al. Ch. 1–9)',
        textbookCitation: 'Schulze, Kelbrick, Manamela et al. (10th Ed., Juta), Ch. 1–9; Fouché (9th Ed., LexisNexis), Ch. 1–10',
        corePrinciple:
          'Under South African Roman-Dutch common law and the Constitution of the Republic of South Africa, 1996, a commercial contract is legally binding if and only if all 6 Essential Validity Requirements (C-C-L-P-F-C: Consensus, Capacity, Lawfulness, Possibility, Formalities, Certainty) are satisfied.',
        keyTableOrComparison: {
          headers: ['Legal Pillar / Concept', 'Minute Common-Law & Statutory Rule', 'Void ab initio vs. Voidable Consequence', 'Exam Case Diagnostic & Case Law Anchor'],
          rows: [
            ['1. Consensus & Formation Theories', 'Valid Offer (firm, complete, clear, communicated) + Valid Acceptance (unqualified, by offeree, while offer open).', 'Information Theory (general rule: when/where offeror hears acceptance); Expedition Theory (postal mail: when/where posted); Reception Theory (ECTA s22 email/WhatsApp: when acceptance enters offeror’s server/inbox!).', 'Counter-offer terminates and destroys the original offer! Option contract keeps an offer irrevocably open for a fixed time.'],
            ['2. Defects of Consensus (Mistake vs Misrep/Duress/Undue Influence)', 'Mistake (Error): Material mistake (in corpore [object], in negotio [nature of contract], in persona [identity]) that is reasonable (iustus error).\nImproperly Obtained Consensus: Misrepresentation (Intentional, Negligent, Innocent), Duress (Metus / unlawful threat), Undue Influence (abuse of special relationship).', 'Material Reasonable Mistake -> ZERO Consensus -> Contract is VOID AB INITIO (never existed; no rights pass).\nMisrepresentation, Duress, Undue Influence -> Consensus EXISTS but is defective -> Contract is VOIDABLE at innocent party’s election!', 'Motive mistake (error in motivo — e.g. buying a horse thinking your old horse died when it hadn’t) is NOT material and the contract remains 100% valid!'],
            ['3. Contractual Capacity', 'Infans (0–6 yrs: ZERO capacity; guardian must contract on their behalf). Minor (7–17 yrs: LIMITED capacity; requires parent/guardian assistance unless contract grants rights only with zero obligations). Major (>=18 yrs: full capacity).', 'Unassisted minor’s contract is "limping" (unenforceable against minor; minor can claim restitution unless emancipated or fraudulent).', 'Marriage In Community of Property requires spouse’s s15 Matrimonial Property Act written consent for alienating/mortgaging immovable property, suretyship, or credit agreements.'],
            ['4. Legality, Possibility & Formalities', 'Lawfulness: Must not violate Statute or Public Policy (contra bonos mores). Restraint of Trade is valid unless proven unreasonable (Magna Alloys v Ellis).\nPossibility: Initial objective impossibility -> VOID; Supervening impossibility (Vis Maior / Force Majeure) extinguishes obligations.', 'General Rule: NO formalities required (verbal contracts are valid!), EXCEPT where required by Statute (Alienation of Land Act 68 of 1981 s2(1); Suretyship s6; Antenuptial contracts) or Party Agreement (Shifren Non-Variation Clause).', 'Subjective inability to pay ("I ran out of money") is NOT impossibility—it is valid and leads to Breach of Contract!'],
            ['5. Terms & Conditions', 'Essentialia (distinguishing DNA of a specific contract, e.g. Merx + Pretium in Sale); Naturalia (implied by law automatically unless excluded, e.g. warranty against latent defects); Incidentalia (custom clauses added by parties).', 'Suspensive Condition: Contract suspended until uncertain future event occurs (e.g. bank bond approval).\nResolutive Condition: Operates immediately, terminates if uncertain future event happens.', 'Time Clause refers to a CERTAIN future event (e.g. "payable on 30 November"); Condition refers to an UNCERTAIN future event ("if bond is granted").'],
          ],
        },
        examMarkRubricTip:
          'Exam Gold: Whenever a question asks "Is the contract Void or Voidable?", immediately check if Consensus was completely absent (Material Mistake = VOID) or improperly obtained by a lie/threat/pressure (Misrepresentation/Duress/Undue Influence = VOIDABLE).',
      },
      {
        heading: '2. Complete Breach of Contract (5 Forms), Remedies (3), Sale/Lease/Agency & CPA / NCA / POPIA / ECTA (Schulze et al. Ch. 10–25)',
        textbookCitation: 'Schulze et al. Ch. 10–18, 25; CPA 68 of 2008; NCA 34 of 2005; POPIA 4 of 2013; ECTA 25 of 2002',
        corePrinciple:
          'When a contract is breached via any of the 5 recognised forms of breach, the innocent party pursues Specific Performance, Cancellation (if material/lex commissoria), and/or Contractual Damages, overlaid by statutory consumer, credit, and data privacy protections.',
        keyTableOrComparison: {
          headers: ['Contractual / Statutory Area', 'The 5 Breaches / Statutory Provisions', 'Legal Rules & Remedies', 'Practical Commercial Outcome'],
          rows: [
            ['5 Forms of Breach & 3 Remedies', '1. Mora Debitoris (debtor late: mora ex re if fixed date; mora ex persona requires letter of demand),\n2. Mora Creditoris (creditor fails to cooperate),\n3. Positive Malperformance (defective delivery),\n4. Repudiation (intent not to honour),\n5. Prevention of Performance.', '3 Remedies:\n1. Execution / Specific Performance (plus Exceptio non adimpleti contractus to withhold reciprocal payment),\n2. Cancellation (only for material breach or lex commissoria clause),\n3. Contractual Damages (positive interesse + duty to mitigate loss).', 'Prescription Act 68 of 1969: Ordinary contract debts prescribe (extinguish) after 3 YEARS if no summons is served and debt isn’t acknowledged!'],
            ['Contract of Sale (Merx + Pretium)', 'Passing of Accidental Risk vs Passing of Ownership: Risk passes as soon as contract is PERFECTA (merx & price agreed, suspensive conditions met), even BEFORE delivery! Ownership passes only upon Delivery (traditio) + Payment/Credit.', 'Implied Warranty against Latent Defects (hidden defects existing at sale date): Aedilitian Remedies = Actio Redhibitoria (cancel & full refund if defect so serious reasonable buyer wouldn’t have bought) vs Actio Quanti Minoris (price reduction).', 'A common-law Voetstoots ("as is") clause protects a private seller unless they knew of the latent defect and fraudulently concealed it—OR unless the CPA applies!'],
            ['Contract of Lease & Agency', 'Lease: Temporary use & enjoyment of property for rent in money. Huur gaat voor koop (lease survives sale of building to new owner). Landlord’s Tacit Hypothec attaches tenant’s movable goods on premises for arrear rent.', 'Agency: Agent concludes juristic acts on behalf of Principal with Third Party. Authority via Express/Implied Actual Authority, Ostensible Authority (Estoppel), or Ratification.', 'Agent owes strict fiduciary duty: good faith, care/skill, no secret commissions, no conflict of interest, and duty to account.'],
            ['CPA 68 of 2008 & NCA 34 of 2005', 'CPA applies to suppliers in the ordinary course of business where consumer is a natural person or juristic person < R2M turnover/assets. s16 (5-business-day direct marketing cooling-off); s55–56 (6-month implied warranty: Consumer chooses Repair, Replace, or Refund; abolishes Voetstoots!); s61 (Strict Product Liability).', 'NCA: s80–81 Reckless Credit prohibition (mandatory pre-agreement affordability check); s86 Debt Review; s103(5) Statutory In Duplum Rule (unpaid arrear interest + fees + legal costs during default can NEVER exceed unpaid principal debt at default!).', 'Statutory In Duplum under NCA s103(5) is much stronger than common-law in duplum because it includes legal fees/collection costs and does not restart when summons is issued!'],
            ['POPIA 4 of 2013 & ECTA 25 of 2002', 'POPIA 8 Conditions for Lawful Processing (Accountability, Processing Limitation, Purpose Spec, Further Processing, Info Quality, Openness, Security Safeguards s19, Data Subject Participation); s22 Mandatory Breach Notification.', 'ECTA: s11 legal validity of data messages; s13(1) Advanced Electronic Signature (when required by statute) vs s13(3) ordinary electronic signature (when agreed by parties); s22 Reception Theory.', 'Fines up to R10M under POPIA for failing to secure personal information of natural or juristic data subjects.'],
          ],
        },
        examMarkRubricTip:
          'Classic 10-Mark Sale Question: "X buys a specific car from Y for R150,000 cash, to be collected tomorrow. Tonight lightning destroys the car in Y’s garage. Must X still pay R150,000?" Answer: YES under Common Law because the sale was Perfecta (Passing of Risk Rule), UNLESS it was a CPA transaction (where CPA s19 keeps risk with the supplier until delivery!). Always state BOTH rules for 10/10!',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 6: Commercial and Business Law. Every contract question in an exam starts with the six pillars of validity—C-C-L-P-F-C: Consensus, Capacity, Lawfulness, Possibility, Formalities, and Certainty.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And the most heavily tested distinction in Contract Law is Void versus Voidable. If there is a material reasonable mistake—iustus error—there is zero consensus, so the contract is Void ab initio. If consensus was obtained by Misrepresentation, Duress, or Undue Influence, a valid contract exists until the innocent party elects to set it aside—it is Voidable!',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Then in the Contract of Sale, watch the Passing of Risk rule: under common law, accidental risk passes to the buyer the instant the contract is Perfecta—even before delivery—whereas under the Consumer Protection Act, risk stays with the retail supplier until the goods are physically delivered to you.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And under CPA Section 56, every consumer gets an automatic 6-month quality warranty where the consumer—not the shop—chooses Repair, Replace, or Refund, completely overriding any Voetstoots sign!',
      },
    ],
  },

  // MODULE 07: QUANTITATIVE METHODS, BUSINESS MATHEMATICS & STATISTICS (Units 7.1 - 7.8)
  M07: {
    sections: [
      {
        heading: '1. Complete Business Mathematics: Mark-up vs. Margin, Simultaneous Equations, Compound Interest, EAR & Annuities (BNU1501 / QMI1500)',
        textbookCitation: 'UNISA BNU1501 & QMI1500 Study Guides; Wegner (5th Ed., Juta), Ch. 1–3',
        corePrinciple:
          'Business Mathematics equips managers to convert between Cost Mark-ups and Selling Price Margins, solve linear simultaneous equations for multi-variable break-even and market equilibrium, and compute compound interest, Effective Annual Rates (EAR), annuities, and loan amortization tables.',
        keyTableOrComparison: {
          headers: ['Mathematical Tool', 'Exact Formula & Variable Definitions', 'Step-by-Step Worked Numerical Derivation', 'Exam Pitfall & Verification Rule'],
          rows: [
            ['Mark-up on Cost vs Gross Margin on Price', 'Mark-up % = ((P - C) / C) x 100 | Margin % = ((P - C) / P) x 100 | P = C x (1 + Mark-up) = C / (1 - Margin).', 'Item costs R400 (C) and sells for R500 (P). Profit = R100.\n• Mark-up on Cost = 100 / 400 = 25%.\n• Gross Margin on Selling Price = 100 / 500 = 20%.', 'If told "Mark-up on Cost is 25% and Selling Price is R500", Cost is NOT 500 x 0.75! Cost = 500 / 1.25 = R400!'],
            ['Simultaneous Linear Equations', 'Line 1: y = m_1 x + c_1 | Line 2: y = m_2 x + c_2 -> Set m_1 x + c_1 = m_2 x + c_2 and solve for x*.', 'Demand: P = 100 - 2Q | Supply: P = 20 + 2Q.\nSet equal: 100 - 2Q = 20 + 2Q -> 80 = 4Q -> Equilibrium Q* = 20 units.\nSubstitute Q*=20 back: Equilibrium P* = 20 + 2(20) = R60.', 'Always substitute (Q*, P*) back into BOTH original equations to verify left-hand side equals right-hand side!'],
            ['Compound Interest & Effective Annual Rate (EAR)', 'FV = PV(1 + r/m)^(n*m) | EAR = (1 + r_nom / m)^m - 1 (where m = compounding periods per year: 12 monthly, 4 quarterly, 2 semi-annual, 365 daily).', 'Invest R10,000 at 12% p.a. compounded monthly (m=12) for 3 years (n=3):\n• Periodic rate i = 0.12 / 12 = 0.01 (1%/month); Total periods N = 3 x 12 = 36.\n• FV = 10,000 x (1.01)^36 = R14,307.69.\n• EAR = (1.01)^12 - 1 = 12.6825%.', 'Whenever m > 1, the Effective Annual Rate (EAR) is ALWAYS strictly greater than the Nominal rate (r_nom).'],
            ['Annuities & Loan Amortization (PMT)', 'Ordinary Annuity FV = PMT x [ ((1+i)^N - 1) / i ] | Loan PV = PMT x [ (1 - (1+i)^(-N)) / i ] -> PMT = PV x [ i / (1 - (1+i)^(-N)) ].', 'Borrow R100,000 at 12% p.a. compounded monthly (i = 0.01) over 12 months (N = 12):\n• PMT = 100,000 x [ 0.01 / (1 - 1.01^(-12)) ] = R8,884.88/month.\n• Month 1 Interest = 100,000 x 0.01 = R1,000 -> Principal repaid = 8,884.88 - 1,000 = R7,884.88.', 'Ordinary Annuity payments occur at the END of each period; Annuity Due payments occur at the BEGINNING of each period (multiply Ordinary Annuity by (1 + i)).'],
          ],
        },
        examMarkRubricTip:
          'In Financial Math exams, never round intermediate decimal places (keep at least 6 decimals during calculation) and round only the final Rand answer to 2 decimal places!',
      },
      {
        heading: '2. Complete Applied Business Statistics: Stevens’s Scales, Descriptive Stats (s, CV, IQR), Normal Z-Scores, OLS Regression & Index Numbers (Wegner Ch. 1–13)',
        textbookCitation: 'Wegner, T. Applied Business Statistics (5th Ed., Juta), Ch. 1–7, 11–13',
        corePrinciple:
          'Business Statistics transforms raw sample data into actionable managerial intelligence by classifying measurement scales (N-O-I-R), computing central tendency and dispersion, standardizing probabilities via Normal Z-scores, fitting OLS Linear Regression lines, and deflating time series via Laspeyres/Paasche Price Indices.',
        keyTableOrComparison: {
          headers: ['Statistical Domain', 'Exact Formula & Mathematical Definition', 'Worked Step-by-Step Example', 'Diagnostic Interpretation Rule'],
          rows: [
            ['1. Stevens’s 4 Scales & Sampling', 'Nominal (unordered labels) < Ordinal (ranked order) < Interval (numeric, arbitrary zero) < Ratio (numeric, true absolute zero).\nProbability Sampling: Simple Random, Systematic (every k-th item), Stratified (proportional homogeneous strata), Cluster.', 'Survey asks: 1. Province (Nominal), 2. Service Rating 1–5 (Ordinal), 3. Temperature °C (Interval), 4. Monthly Spend in ZAR (Ratio).', 'You can only compute the Arithmetic Mean, Standard Deviation, and Coefficient of Variation on Interval or Ratio data! Nominal uses Mode; Ordinal uses Median.'],
            ['2. Central Tendency, Dispersion (s) & CV%', 'Mean x̄ = (Sum x_i)/n | Sample Variance s² = Sum(x_i - x̄)² / (n - 1) | Standard Deviation s = sqrt(s²) | Coeff. of Variation CV = (s / x̄) x 100%.', 'Sample n=3 delivery times: {4, 6, 8} hours.\n• Mean x̄ = (4+6+8)/3 = 6 hrs.\n• Squared deviations: (4-6)² + (6-6)² + (8-6)² = 4 + 0 + 4 = 8.\n• Sample Variance s² = 8 / (3 - 1) = 4 -> SD s = sqrt(4) = 2 hrs.\n• CV = (2 / 6) x 100 = 33.33%.', 'Always divide Sample Variance by (n - 1) (Bessel’s degrees-of-freedom correction), NOT by n! Use Median and IQR (Q3 - Q1) whenever outliers skew the data.'],
            ['3. Normal Distribution & Z-Scores', 'Z = (x - mu) / sigma (number of standard deviations a value x lies above/below the population mean mu).', 'Battery life is Normally distributed with mu = 500 hrs, sigma = 50 hrs. What is Z for x = 575 hrs?\n• Z = (575 - 500) / 50 = +1.50.\n• From Z-table, area below +1.50 is 0.9332 (93.32%), so 6.68% of batteries last >575 hrs.', 'Empirical Bell-Curve Rule: ±1 sigma = 68.26% of data; ±1.96 sigma = 95%; ±2.58 sigma = 99%; ±3 sigma = 99.73%.'],
            ['4. Correlation (r, R²) & OLS Regression', 'y_hat = b_0 + b_1 x | Slope b_1 = Sum(x_i - x̄)(y_i - ȳ) / Sum(x_i - x̄)² | Intercept b_0 = ȳ - b_1 x̄ | R² = r².', 'If Pearson r = +0.85 between Ad Spend (x) and Sales (y), then Coefficient of Determination R² = (0.85)² = 0.7225 -> 72.25% of variation in Sales is explained by Ad Spend!', 'r ranges strictly from -1.0 (perfect negative) to +1.0 (perfect positive). Correlation does not prove causation.'],
            ['5. Laspeyres vs Paasche Indices & CPI Deflation', 'Laspeyres Price Index = [ Sum(P_t Q_0) / Sum(P_0 Q_0) ] x 100 (holds Base quantities Q_0 fixed) | Paasche Price Index = [ Sum(P_t Q_t) / Sum(P_0 Q_t) ] x 100 (uses Current quantities Q_t).', 'Salary in 2020 (CPI = 100) was R30,000. Salary in 2026 (CPI = 135) is R37,800.\n• Real 2026 Salary (in 2020 Rands) = (37,800 / 135) x 100 = R28,000 (a 6.67% real purchasing-power drop!).', 'Time Series = Trend (T) + Cyclical (C) + Seasonal (S) + Irregular/Random (I).'],
          ],
        },
        examMarkRubricTip:
          'Memory Hook for Index Numbers: L-aspeyres Locks Base-Period quantities (Q_0 in both top and bottom); P-aasche Picks Present-Period quantities (Q_t in both top and bottom).',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 7: Business Mathematics and Applied Statistics. Let’s kill the #1 pricing mistake first: Mark-up divides profit by Cost Price, whereas Gross Margin divides profit by Selling Price. A 50% mark-up on cost is a 33.3% gross margin on selling price!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And in Statistics, start every problem by checking Stevens’s four scales—N-O-I-R: Nominal, Ordinal, Interval, and Ratio. Then, when calculating Sample Variance and Standard Deviation, never forget to divide by n minus 1!',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Why do we need the Coefficient of Variation—Standard Deviation divided by the Mean times 100? Because you can’t compare raw standard deviations between two datasets with wildly different averages or units. The project with the lower CV% is always more consistent and less risky!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Finally, in regression and index numbers, square Pearson’s r to get R-squared—the exact percentage of variation in Y explained by X—and use Laspeyres base-period weights versus Paasche current-period weights.',
      },
    ],
  },

  // MODULE 08: MICROECONOMICS & MACROECONOMICS (Units 8.1 - 8.8)
  M08: {
    sections: [
      {
        heading: '1. Complete Microeconomics: PPC, Demand & Supply Shifts, Price Controls, Elasticities & Production/Cost Curves (Mohr Ch. 1–9)',
        textbookCitation: 'Mohr, P. & Associates (6th Ed., Van Schaik), Ch. 1–9; UNISA ECS1501',
        corePrinciple:
          'Microeconomics analyzes how individual households and firms make choices under scarcity (Opportunity Cost along the Production Possibility Curve), interact in goods and factor markets to establish Equilibrium Price and Quantity, respond to Price/Income/Cross-Price Elasticities, and minimize short- and long-run production costs.',
        keyTableOrComparison: {
          headers: ['Microeconomic Concept', 'Exact Law, Equation & Graphical Behavior', 'Movement Along vs. Shift / Thresholds', 'Worked SA Market Example & Policy Impact'],
          rows: [
            ['1. Scarcity, Opportunity Cost & PPC', 'Opportunity Cost = Value of the best foregone alternative. PPC is concave (bowed outward from origin) because resources are not equally adaptable (Increasing Opportunity Cost).', 'Point INSIDE PPC = Unemployment / Inefficiency; Point ON PPC = Full Technical & Allocative Efficiency; Point OUTSIDE PPC = Unattainable without outward economic growth shift.', 'Moving along the PPC from Point A (100 guns, 500 butter) to Point B (120 guns, 420 butter) means the opportunity cost of 20 extra guns is 80 units of butter sacrificed (4 butter per gun).'],
            ['2. Demand, Supply & Equilibrium (Qd = Qs)', 'Law of Demand: As P rises, Qd falls (ceteris paribus) due to Substitution Effect + Real Income Effect. Law of Supply: As P rises, Qs rises.', 'Change in OWN PRICE (Px) causes a Movement ALONG the curve (change in Quantity Demanded/Supplied).\nChange in any NON-PRICE determinant (Income, Tastes, Substitutes/Complements, Input Costs, Tech) SHIFTS the entire curve!', 'Price Ceiling (Max price set BELOW Equilibrium Pe, e.g. bread/rent control) creates an artificial SHORTAGE (Qd > Qs) & black markets.\nPrice Floor (Min price set ABOVE Pe, e.g. minimum wage) creates a SURPLUS (Qs > Qd).'],
            ['3. Price, Income & Cross Elasticities', 'Arc Price Elasticity ep = [ (Q2-Q1)/((Q1+Q2)/2) ] / [ (P2-P1)/((P1+P2)/2) ].\nIncome Elasticity ey = %Delta Qd / %Delta Y.\nCross Elasticity ec = %Delta Qd_A / %Delta P_B.', 'Total Revenue Test (TR = P x Q):\n• If Inelastic (ep < 1: petrol, electricity, medicine): RAISE Price to increase Total Revenue!\n• If Elastic (ep > 1: luxury restaurant, takeaway brands): CUT Price to increase Total Revenue!\n• If Unitary (ep = 1): TR is maximized!', 'Keep the +/- sign for ey and ec:\n• ey > 0 = Normal good (0 < ey < 1 Necessity; ey > 1 Luxury); ey < 0 = Inferior good (paraffin/maize when income rises).\n• ec > 0 = Substitutes (Butter & Margarine); ec < 0 = Complements (Printers & Ink).'],
            ['4. Short-Run Production & Cost Curves', 'TP = Total Product; AP = TP / L; MP = Delta TP / Delta L (Law of Diminishing Marginal Returns in short run with fixed capital).\nTC = TFC + TVC; ATC = AFC + AVC; MC = Delta TC / Delta Q.', 'Geometry Rule: Marginal Cost (MC) ALWAYS intersects both Average Variable Cost (AVC) and Average Total Cost (ATC) at their exact MINIMUM points!', 'Economic Profit = Total Revenue - (Explicit Accounting Costs + Implicit Opportunity Costs). When Economic Profit = R0, the firm is still earning Normal Profit!'],
          ],
        },
        examMarkRubricTip:
          'The #1 Microeconomics exam trap: "If the price of coffee rises, the demand for coffee decreases (True/False?)." FALSE! The QUANTITY DEMANDED of coffee decreases (movement along the coffee curve); the DEMAND for tea (a substitute) shifts right!',
      },
      {
        heading: '2. Complete Market Structures (4) & Macroeconomics: Circular Flow, 5 Macro Objectives, SARB Monetary Policy & Treasury Fiscal Policy (Mohr Ch. 10–21)',
        textbookCitation: 'Mohr & Associates Ch. 10–21; Competition Act 89 of 1998',
        corePrinciple:
          'All firms maximize profit where Marginal Revenue equals Marginal Cost (MR = MC) across the 4 Market Structures, while macroeconomic policy coordinates Monetary Policy (SARB Repo Rate) and Fiscal Policy (National Treasury G & SARS T) to achieve South Africa’s 5 Macroeconomic Objectives.',
        keyTableOrComparison: {
          headers: ['Market Structure / Macro Pillar', 'Number of Firms, Product & Barriers', 'Pricing Power, Demand Curve & Long-Run Profit', 'South African Statutory & Policy Anchor'],
          rows: [
            ['1. Perfect Competition', 'Many buyers & sellers; homogeneous (identical) product; zero barriers; perfect info.', 'Price-Taker (horizontal perfectly elastic firm demand curve: P = MR = AR). Earns Normal Profit ONLY (Economic Profit = 0) in long run.', 'Agricultural commodity spot markets (SAFEX maize/wheat), JSE share trading. Achieves both Allocative (P=MC) & Productive (P=min ATC) efficiency.'],
            ['2. Monopolistic Competition', 'Many sellers; differentiated products (branding/quality); free entry/exit.', 'Downward-sloping elastic demand curve (some price power over loyal niche). Normal profit in long run with excess capacity.', 'Restaurants, hair salons, independent pharmacies, clothing boutiques, local hardware stores.'],
            ['3. Oligopoly', 'Few dominant interdependent firms; high barriers to entry; homogeneous (steel/cement/fuel) or differentiated (banks/cars/cell networks).', 'Kinked Demand Curve (rivals match price cuts but ignore price hikes -> price rigidity & heavy non-price advertising). Can earn sustained economic profit.', 'Vodacom/MTN/Telkom; Capitec/FNB/Standard/Absa/Nedbank; Shoprite/Pick n Pay/Spar/Woolworths. Cartel price-fixing & market division prosecuted under Competition Act 89 of 1998.'],
            ['4. Monopoly', 'Single seller (100% of market); unique product with no close substitutes; blocked entry (legal license, natural scale, patent, resource ownership).', 'Price-Maker facing downward-sloping market demand curve (P > MR). Can earn long-run supernormal economic profit & practice 1st/2nd/3rd-degree Price Discrimination.', 'Eskom transmission grid, Transnet freight rail infrastructure, Rand Water bulk pipelines (regulated by NERSA/regulators).'],
            ['5. Circular Flow & 5 Macro Objectives', 'Aggregate Spending AE = C + I + G + (X - Z). Leakages (Savings S + Taxes T + Imports Z) vs Injections (Investment I + Gov Spending G + Exports X).', '5 Macro Objectives (G-E-P-B-D):\n1. Economic Growth (Real GDP %),\n2. Full Employment (reducing SA Structural Unemployment),\n3. Price Stability (SARB 3%–6% CPI target),\n4. Balance of Payments / ZAR stability,\n5. Equitable Income Distribution (Gini Coefficient 0 to 1 & Lorenz Curve).', 'Keynesian Multiplier alpha = 1 / [1 - c(1 - t)] where c = Marginal Propensity to Consume (MPC) and t = tax rate.'],
            ['6. SARB Monetary vs Treasury Fiscal Policy', 'Monetary Policy (SARB MPC): Controls Repo Rate (benchmark rate at which SARB lends to commercial banks; Prime = Repo + 3.5%), Open-Market Operations & Cash Reserve Requirement.', 'Fiscal Policy (Minister of Finance / National Treasury & SARS): Controls Government Spending (G) and Taxes (T: Progressive PIT, Proportional CIT 27%, Regressive VAT 15%).', 'To fight high inflation (>6% CPI): SARB uses Contractionary Monetary Policy (HIKE Repo Rate) and Treasury uses Contractionary Fiscal Policy (cut G or raise T).'],
          ],
        },
        examMarkRubricTip:
          'Universal Micro Rule: Every firm in every market structure maximizes profit at the output level where Marginal Revenue equals Marginal Cost (MR = MC), and shuts down in the short run if Price falls below Average Variable Cost (P < AVC).',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 8: Microeconomics and Macroeconomics. Let’s lock in the three non-negotiable Microeconomics rules first: Scarcity forces Choice, and every Choice creates an Opportunity Cost—the value of the best alternative you gave up.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Next, in Demand and Supply, never confuse a movement along the curve with a shift of the curve! Only a change in the product’s OWN price causes a movement along the curve. Any change in consumer income, tastes, or the price of substitutes and complements shifts the entire curve left or right.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'And look at the Total Revenue test for Price Elasticity: if demand is Inelastic—like petrol or medicine where ep is under 1—raising your price increases Total Revenue. If demand is Elastic—where ep is over 1—raising your price scares buyers away to substitutes and crashes your Total Revenue!',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Finally, in Macroeconomics, remember the 5 Objectives—Growth in Real GDP, Full Employment, Price Stability inside the SARB 3% to 6% CPI band, Balance of Payments stability, and Equitable Distribution measured by the Gini Coefficient—steered by SARB’s Repo Rate and National Treasury’s Fiscal Budget.',
      },
    ],
  },

  // MODULE 09: BUSINESS COMMUNICATION & ACADEMIC LITERACY (Units 9.1 - 9.6)
  M09: {
    sections: [
      {
        heading: '1. Complete Communication Theory, 5 Noise Barriers, Organizational Channels, 6 Non-Verbal Codes & Correspondence Plans (Fielding Ch. 1–8)',
        textbookCitation: 'Fielding & Du Plooy-Cilliers (4th Ed., Juta), Ch. 1–8; Cleary (4th Ed., Juta), Ch. 1–9',
        corePrinciple:
          'Communication is a dynamic two-way transactional process in which a Sender encodes meaning through a Channel to a Receiver who decodes it and returns Feedback within a cultural and organizational context while overcoming 5 distinct categories of Noise.',
        keyTableOrComparison: {
          headers: ['Communication Dimension', 'Complete Sub-Categories & Definitions', 'Diagnostic Examples', 'Managerial Countermeasure & Exam Rule'],
          rows: [
            ['5 Categories of Communication Noise', '1. Physical / External Noise (environmental distraction),\n2. Physiological Noise (biological/sensory impairment),\n3. Psychological Noise (internal emotional bias/prejudice/anger),\n4. Semantic Noise (jargon, slang, ambiguous words),\n5. Cultural / Perceptual Barriers (stereotyping, ethnocentricity).', '• Jackhammer outside window or bad cell signal = Physical.\n• Migraine, hunger, or hearing loss = Physiological.\n• Distrusting the boss or defensive ego = Psychological.\n• Unexplained IT/legal acronyms = Semantic.', 'In exams, never label jargon as "Physical Noise"—jargon or language mismatch is ALWAYS Semantic Noise!'],
            ['Formal Flows vs Informal Grapevine', '4 Formal Flows:\n1. Downward (directives/policies from top),\n2. Upward (feedback/grievances/reports from bottom),\n3. Horizontal/Lateral (coordination between peers at same level),\n4. Diagonal (cross-functional across different levels & departments).', 'Informal Grapevine: Fast, 75%+ accurate on factual core but distorts emotional details via Cluster Chains when formal communication is secretive.', 'Never try to "ban" the Grapevine—neutralize rumours by increasing fast, honest Downward and Upward formal transparency.'],
            ['6 Non-Verbal Communication Codes', '1. Kinesics (facial expressions, eye contact, posture, gestures),\n2. Proxemics (use of personal space: Intimate <0.45m, Personal 0.45–1.2m, Social 1.2–3.6m, Public >3.6m),\n3. Paralanguage / Vocalics (tone, pitch, volume, pace, pauses),\n4. Chronemics (use of time/punctuality),\n5. Haptics (touch/handshakes),\n6. Artifacts (dress, office layout, status symbols).', 'In high-context diverse cultures (like South Africa), sustained direct eye contact with elders may signal disrespect, whereas in Western low-context culture it signals honesty.', 'When verbal words conflict with non-verbal Kinesics and Paralanguage, the receiver ALWAYS trusts the non-verbal cue.'],
            ['7 Cs & Direct vs Indirect Message Plans', '7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous.\nDirect (Deductive) Plan: Main point in Sentence #1 -> Details -> Goodwill close (use for Routine & Good News).', 'Indirect (Inductive) Plan for Bad News / Refusals:\n1. Neutral appreciative Buffer -> 2. Logical Reasons/Facts -> 3. Softened Refusal + Helpful Alternative -> 4. Forward-looking Goodwill Close.\nPersuasive Plan uses AIDA (Attention, Interest, Desire, Action).', 'Never put "We reject your claim" in Sentence #1 of a Bad-News letter—use the 4-step Indirect Plan so the reader hears your fair reasons before the refusal!'],
          ],
        },
        examMarkRubricTip:
          'Always verify which of the 5 Noises is tested in a case: headache/fatigue = Physiological; prejudice/stress = Psychological; jargon/language = Semantic; traffic/static = Physical.',
      },
      {
        heading: '2. Complete 10-Section Investigative Business Report, Meeting Governance Glossary, BATNA/ZOPA & Harvard Referencing (Fielding Ch. 4–5, 10–15)',
        textbookCitation: 'Fielding & Du Plooy-Cilliers Ch. 4–5, 10–12; Cleary Ch. 10–15; Siewierski Ch. 1–6',
        corePrinciple:
          'Formal corporate governance relies on the 10-Section Investigative Business Report (strictly separating factual Findings from deduced Conclusions and costed Recommendations), legally valid Meetings (Notice, Quorum, Chairperson, Action Minutes), integrative BATNA/ZOPA negotiations, and PEEL academic paragraphs with Harvard referencing.',
        keyTableOrComparison: {
          headers: ['Governance / Academic Pillar', 'Exact Structure & Mandatory Rules', 'Verbatim Definitions & Templates', 'Exam Marking Rubric Standard'],
          rows: [
            ['10-Section Formal Investigative Report', '1. Title Page -> 2. Executive Summary -> 3. Table of Contents -> 4. Terms of Reference (Who commissioned, scope, budget, due date) -> 5. Procedure / Methodology (How primary/secondary data was gathered) -> 6. Findings -> 7. Conclusions -> 8. Recommendations -> 9. References -> 10. Appendices.', 'The Iron Triad (Sections 6–7–8):\n• 6. Findings = Numbered objective facts & data gathered during Procedure (e.g. "6.1: 42% of forklifts failed brake tests").\n• 7. Conclusions = Logical diagnosis deduced strictly from Findings (NO new facts! e.g. "7.1: Lack of preventive maintenance causes safety downtime").\n• 8. Recommendations = Specific, costed action + Owner + Deadline ("8.1: Operations Manager to implement weekly brake checklist by 30 Nov at R12,000/m").', 'In report-writing questions, putting a recommendation inside "Findings" or introducing new statistics inside "Conclusions" loses 50% of section marks!'],
            ['Meeting Governance & 15 Essential Terms', '3 Validity Requirements: 1. Proper Notice (sent in required days), 2. Quorum (minimum voting members present throughout), 3. Properly appointed Chairperson.\n3 Documents: Notice + Agenda (sent BEFORE) + Minutes (Resolution vs Narrative vs Action Minutes).', 'Key Glossary:\n• Quorum = Min members for valid vote.\n• Motion = Proposal before vote; Resolution = Binding decision after vote passes.\n• Nem. con. = No one contradicting (some abstained) vs Unanimous = 100% voted Yes.\n• Ex officio = By virtue of office/position.\n• Ad hoc = For one specific purpose only.\n• In camera = Behind closed doors (confidential).\n• Ultra vires = Beyond legal authority (invalid) vs Intra vires = Within authority.\n• Sine die = Adjourned indefinitely without setting a next date.\n• Proxy = Authorized substitute voter.\n• Casting vote = Chairperson’s tie-breaker vote.', 'Action Minutes must always include an Action Column specifying the exact person responsible and completion deadline for every resolution.'],
            ['Negotiation (BATNA & ZOPA)', 'Distributive Bargaining (Win-Lose fixed pie over price) vs Integrative Bargaining (Win-Win expanding the pie by trading interests).', '• BATNA = Best Alternative to a Negotiated Agreement (your walk-away fallback power).\n• Reservation Price = Your absolute walk-away limit.\n• ZOPA (Zone of Possible Agreement) = Overlap where Buyer’s Maximum >= Seller’s Minimum.', 'If a Seller’s minimum walk-away is R100k and Buyer’s maximum limit is R120k, ZOPA is the R100k–R120k range. If Seller’s min is R130k, ZOPA does not exist!'],
            ['Academic Literacy: PEEL, Bloom’s Verbs & Harvard Citations', 'PEEL Paragraph:\n• P (Point / Topic sentence)\n• E (Evidence / Textbook theory + Harvard citation)\n• E (Explanation / Direct application to case study company & characters)\n• L (Link back to question).', 'Harvard Formats:\n• In-text Narrative: Erasmus et al. (2022:58) state that...\n• In-text Parenthetical: ...(Erasmus et al., 2022:58).\n• Reference List (Book): Erasmus, B., Rudansky-Kloppers, S. and Strydom, J. 2022. Introduction to Business Management. 12th ed. Cape Town: Oxford University Press.', 'Direct quotes MUST include the exact page number (e.g. 2022:58) and quotation marks. Reference list is sorted alphabetically by author surname, never numbered!'],
          ],
        },
        examMarkRubricTip:
          'When asked to draft a Formal Business Report in an exam, always include numbered headings for 1. Terms of Reference, 2. Procedure, 3. Findings, 4. Conclusions, 5. Recommendations, and sign off with Name, Title, and Date!',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 9: Business Communication and Academic Literacy. Let’s nail the three report sections that students mix up every semester: Findings, Conclusions, and Recommendations.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Think of a medical diagnosis: Findings are the raw thermometer and blood-test facts you observed during your Procedure. Conclusions are your diagnosis deduced strictly from those Findings, with zero new facts allowed. And Recommendations are the prescription: who must do what action, at what Rand cost, by what exact calendar deadline!',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'In Meeting Governance, keep your Latin terms razor-sharp: a Motion is just a proposal on the floor; once voted on and passed, it becomes a binding Resolution. Nem. con. means nobody voted against it even if someone abstained, while Unanimous means everyone voted yes. Sine die means adjourned without a next date, and Ultra vires means acting outside your legal authority.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And across every single module in this certificate, write your case answers using PEEL—Point, Evidence with a Harvard citation, Explanation applied directly to the case study names and numbers, and Link!',
      },
    ],
  },

  // MODULE 10: DIGITAL SYSTEMS, END-USER COMPUTING, DESIGN THINKING & WIL CAPSTONE (Units 10.1 - 10.5)
  M10: {
    sections: [
      {
        heading: '1. Complete Business Information Systems (DIKW, TPS/MIS/DSS/ERP), Cloud Models & Excel Formula Engineering (Stair & Reynolds Ch. 1–8)',
        textbookCitation: 'Stair, Reynolds & Chesney (Cengage SA), Ch. 1–8; UNISA EUC1501 / MANCOSA EUC5 Guide',
        corePrinciple:
          'Enterprise Information Systems transform raw Data into contextual Information, actionable Knowledge, and strategic Wisdom (DIKW) across operational (TPS), tactical (MIS/DSS/BI), and enterprise-wide (ERP/CRM/SCM) tiers while managers execute quantitative modeling via spreadsheet formula engineering.',
        keyTableOrComparison: {
          headers: ['IS Tier / Excel Category', 'Exact Architecture & Syntax Rules', 'Concrete Business Input -> Output', 'Exam & Practical Verification Rule'],
          rows: [
            ['DIKW & 4 Information System Tiers', '1. TPS (Transaction Processing System — operational staff: POS, payroll, stock scans; Batch vs Real-Time OLTP),\n2. MIS (Management Info System — middle managers: scheduled routine summary & exception reports),\n3. DSS & BI (Decision Support / Business Intelligence: what-if sensitivity, Goal Seek, OLAP data warehouse),\n4. ERP & CRM (Enterprise Resource Planning — SAP/Sage single unified database eliminating departmental silos).', 'A barcode scan at a till is a TPS transaction -> weekly branch sales variance report is MIS -> testing "What if we raise prices 8%?" is DSS -> automatic ledger, inventory, and procurement update in one database is ERP.', 'Exam Distinction: MIS answers structured "What happened?" questions using internal TPS data; DSS answers semi-structured "What if?" questions using internal + external models.'],
            ['Cloud Models (IaaS, PaaS, SaaS)', '1. IaaS (Infrastructure as a Service: rent virtual servers, storage, networking — AWS EC2, Azure VMs),\n2. PaaS (Platform as a Service: managed runtime/DB for developers — Google App Engine, Render),\n3. SaaS (Software as a Service: ready-to-use browser app — Google Workspace, Microsoft 365, Xero, Salesforce).', 'Shifting from upfront server room CAPEX to scalable monthly subscription OPEX across Public, Private, or Hybrid clouds.', 'SaaS gives the end-user zero server maintenance burden; IaaS gives the IT architect maximum OS and network control.'],
            ['Excel Cell Referencing ($A$1 vs A1 vs $A1)', '• Relative Reference (`A1`): Both column and row shift when copied.\n• Absolute Reference (`$A$1`): Padlocks BOTH column A and row 1 (never moves when dragged).\n• Mixed Reference (`$A1` locks column A only; `A$1` locks row 1 only).', 'If cell `C1` holds the `15%` VAT rate and column B holds 500 net prices (`B2:B501`), writing `=B2*$C$1` in `C2` and dragging down keeps `$C$1` locked while `B2` increments to `B3, B4...`', 'Pressing F4 in Excel cycles `A1 -> $A$1 -> A$1 -> $A1`. Missing the `$` padlock causes `#VALUE!` or zero-multiplication errors when dragging!'],
            ['Core Excel Business Formulas', '• Conditional Math: `=SUMIFS(sum_range, criteria_range1, criteria1)` | `=COUNTIFS(...)`\n• Logical: `=IF(B2>=75, "Distinction", IF(B2>=50, "Pass", "Fail"))`\n• Lookups: `=XLOOKUP(lookup_val, lookup_array, return_array, "Not Found")` | `=VLOOKUP(val, table, col_index, FALSE)`\n• Financial: `=PMT(rate/12, nper, -pv)` | `=NPV(discount_rate, CF1:CFn) - Initial_Outlay`.', 'In `VLOOKUP(A2, $D$2:$G$100, 3, FALSE)`, the fourth argument `FALSE` (or `0`) enforces an EXACT match (essential for SKU/Account codes!).', 'Excel’s `=NPV(k, range)` discounts from Period 1 onward—so ALWAYS keep Period 0 Initial Investment (`I_0`) outside the `NPV()` brackets and subtract it at the end!'],
          ],
        },
        examMarkRubricTip:
          'In End-User Computing exams, always check the 4th parameter of VLOOKUP: `FALSE` (or `0`) means Exact Match; `TRUE` (or `1`) means Approximate Match on a sorted range.',
      },
      {
        heading: '2. Complete Cybersecurity Governance (CIA Triad, RPO/RTO), 5-Stage Design Thinking & WIL Capstone Portfolio Blueprint (Stair Ch. 9–13; Milpark / IIE Guides)',
        textbookCitation: 'Stair & Reynolds Ch. 9–13; Cybercrimes Act 19 of 2020; Milpark DTBS01-5 & IIE XBMN5129 WIL Rubrics',
        corePrinciple:
          'Modern digital management secures enterprise assets across the CIA Triad and RPO/RTO disaster recovery targets, innovates customer solutions through the 5-Stage Design Thinking methodology, and integrates all 10 NQF Level 5 modules into the Summative Work-Integrated Learning (WIL) Portfolio of Evidence.',
        keyTableOrComparison: {
          headers: ['Capstone / Digital Pillar', 'Complete Stages & Statutory / Technical Definitions', 'Diagnostic Metrics & Rules', 'Summative PoE / Exam Execution Blueprint'],
          rows: [
            ['Cybersecurity CIA Triad & Disaster Recovery (RPO vs RTO)', 'CIA Triad:\n1. Confidentiality (only authorized users can read data: encryption, MFA, RBAC),\n2. Integrity (data cannot be altered/tampered with in transit or rest: hashing, digital signatures, audit logs),\n3. Availability (systems remain accessible when needed: redundant HA failover, UPS/generators, DDoS defense).', '• RPO (Recovery Point Objective) = Maximum acceptable age of lost data (dictates backup frequency, e.g. 1-hour RPO requires hourly backups).\n• RTO (Recovery Time Objective) = Maximum acceptable downtime duration before operations are restored (e.g. 15-minute RTO requires hot failover).', '3-2-1 Backup Rule: 3 copies of data, on 2 different media types, with 1 copy air-gapped/immutable offsite to defeat ransomware (governed by POPIA s19 & Cybercrimes Act 19 of 2020).'],
            ['5-Stage Design Thinking Process (Milpark Core)', '1. Empathize (immerse in users’ real pain via observation, interviews, empathy maps, zero judgment) ->\n2. Define (synthesize into a human-centered Point-of-View problem statement: "[User] needs a way to [verb] because [insight]") ->\n3. Ideate (divergent brainstorming, Crazy 8s, SCAMPER) ->\n4. Prototype (build fast, cheap, low-fidelity physical/wireframe mockups to learn) ->\n5. Test (put prototype in users’ hands, observe failures, iterate non-linearly).', 'Design Thinking is non-linear and iterative: testing a prototype in Stage 5 frequently reveals a deeper user insight that loops you back to Stage 2 (Define) or Stage 3 (Ideate).', 'Never jump to building a solution (Prototype) before completing Empathize and Define—solving the wrong problem efficiently is the #1 cause of product failure.'],
            ['Work-Integrated Learning (WIL) Summative Capstone PoE', 'Integrates all 10 Modules into a single Executive Turnaround / Feasibility Dossier for a real or simulated SA company:\n1. Macro/Market/Micro Scan (PESTLE + Porter 5 Forces + SWOT)\n2. Legal & Governance Audit (Companies Act entity + King IV E-G-E-L)\n3. Financial & CVP Diagnostic (18 Ratios + 15% VAT + Break-Even + NPV)\n4. Marketing STP & 7Ps Plan\n5. HR & Labour Audit (LRA Schedule 8 + BCEA + EEA/B-BBEE + OHS s37(2))\n6. Project Charter, WBS, Critical Path, EOQ & 10-Section Formal Report.', 'Grading Rubric Allocation:\n• 30% Theoretical accuracy & prescribed textbook definitions\n• 50% Direct quantitative & case-specific application\n• 20% 10-Section Formal Report format, PEEL structure & alphabetical Harvard Reference List.', 'Passing the WIL Capstone with >=75% seals your 120-credit NQF Level 5 Higher Certificate with Distinction (Cum Laude) and unlocks maximum 50% CAT exemptions into an NQF Level 7 BBA/BCom degree!'],
          ],
        },
        examMarkRubricTip:
          'Never confuse RPO and RTO: RPO looks BACKWARD in time to your last backup ("How much data can we afford to lose?"); RTO looks FORWARD in time to restoration ("How fast must we be back online?").',
      },
    ],
    lectureAudio: [
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'Welcome to Module 10: Digital Systems, End-User Computing, Design Thinking, and your Work-Integrated Learning Capstone. First, let’s make RPO and RTO unforgettable: when ransomware hits at noon, RPO looks backward at your last backup to ask "How many hours of data did we lose?", while RTO looks forward at your clock to ask "How many hours until our systems are back online?"',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'Next, in Information Systems, climb the pyramid from Operational TPS at the till point, up to Middle-Management MIS summary reports and DSS "What-If" models, all integrated inside a single Enterprise ERP database.',
      },
      {
        speaker: 'HOST_A_PRAGMATIST',
        speakerLabel: 'Sipho (Practical Business Coach)',
        text: 'In Design Thinking, walk the five stages in order—Empathize with the real human user, Define the core problem, Ideate wild solutions, Prototype fast and cheap on paper, and Test with real users before spending capital.',
      },
      {
        speaker: 'HOST_B_EXAMINER',
        speakerLabel: 'Prof. Van Der Merwe (Senior NQF 5 Examiner)',
        text: 'And finally, your WIL Capstone brings all 10 modules together into one 10-section Harvard-referenced investigative report—sealing your NQF Level 5 Higher Certificate in Business Management with zero gaps!',
      },
    ],
  },
};
