# Source verification report

Last reviewed: **2026-12-03**. Registry version 6. The registry itself is in
[`backend/patientshield/core/sources/registry.py`](../backend/patientshield/core/sources/registry.py).

Federal regulations were read from the eCFR versioner API (text current as of 2026-10-15). Agency pages were read directly in a
browser. Excerpts in the registry are verbatim.

## Confirmed

| Topic | What was confirmed | Source |
| --- | --- | --- |
| ERISA claims procedure | At least 180 days to appeal; urgent claims decided within 72 hours | 29 CFR § 2560.503-1(h)(3)(i), (f)(2)(i) |
| ACA appeals & external review | 4 months to request external review; continued coverage pending appeal; not for grandfathered plans | 45 CFR § 147.136 |
| DOL guidance | Rules generally cover private-sector employer plans (exceptions for government and most religious plans); at least 180 days to appeal; non-grandfathered plans must offer independent external review | DOL EBSA, *Filing a Claim for Your Health Benefits* |
| HealthCare.gov | 180 days to file an internal appeal; 30/60-day decisions; 4 months for external review; insurer must accept the reviewer's decision | HealthCare.gov internal appeals and external review pages |
| NJ external appeal (IHCAP) | Not available for self-funded plans, Medicare or Medicare Advantage; internal appeal generally required first; standard decision within 45 calendar days; filed via Maximus | NJ DOBI IHCAP page |
| NJ DOBI consumer help | Consumer hotline 1-800-446-7467 | NJ DOBI consumer page |
| Medicaid managed care | 60 calendar days to appeal to the plan; 90–120 days to request a state fair hearing after the plan's decision | 42 CFR §§ 438.402(c)(2)(ii), 438.408(f)(2) |
| Medicare | Plan must explain in writing how to appeal; generally 5 appeal levels; MA reconsideration within 60 calendar days | Medicare.gov appeals page; 42 CFR § 422.582(b) |
| CMS-0057-F | Covers MA, Medicaid/CHIP FFS and managed care, and QHP issuers on the federal exchanges; from Jan 1, 2026 a denied prior authorization must include a specific reason in the response **to the provider**; drugs excluded | CMS fact sheet (Jan 17, 2024); 42 CFR 422.122(a), 431.80(a), 45 CFR 156.223(a) |

### Bills and EOBs (checked 2026-10-19, for the bill check)

Page text was fetched directly and every excerpt was checked word for word against it.

| Topic | What was confirmed | Source |
| --- | --- | --- |
| EOB basics | An EOB isn't a bill; your bill should not be higher than the EOB's patient balance (talk to your provider if it is); the EOB shows what you owe, not whether you already paid | CMS, *How to read a health insurance explanation of benefits* (page modified 10/05/2026) |
| Comparing bill and EOB | Compare services and the amount you owe before paying; if there's no EOB, ask your plan whether the provider sent a claim; contact the provider about errors | CMS, *How to read your medical bill* (10/05/2026) |
| Checking a bill | Ask for a list of each item's cost; check the EOB's "your share" matches the bill; check you weren't billed twice | CMS, *Check your medical bill for errors* (10/06/2026) |
| Balance billing | Definition; "A preferred provider may not balance bill you for covered services." | HealthCare.gov glossary |
| No Surprises Act | Emergency services: no more than in-network cost-sharing if the plan covers emergency care; protections can be lost by signing a notice and consent form; Help Desk 1-800-985-3059 | CMS, *Know your rights when using insurance* (10/01/2026) |
| NJ out-of-network law | Providers can't balance bill above in-network cost-sharing for inadvertent out-of-network or emergency/urgent services; report attempts to the carrier | NJ DOBI summary of P.L.2018, c.32 |

Caveats recorded in the registry: the No Surprises Act protections depend on the setting and exclude ground ambulance; the NJ
entry is DOBI's summary, not the statute text, and reaches self-funded plans only if they opted in. The app shows surprise-billing
rules only as "may apply" context, never as a conclusion.

### Denial reasons (checked 2026-12-03, for the reason decoder)

Regulation text was read from the eCFR versioner API (current as of 2026-12-01; unchanged from the earlier versions read).
HealthCare.gov and DOL pages were fetched directly and every excerpt was checked word for word against the page text.

| Topic | What was confirmed | Source |
| --- | --- | --- |
| Denial codes | The reason in a denial notice must include the denial code and its meaning, and the plan's standard used; diagnosis and treatment codes and their meanings on request, and asking is not an appeal | 45 CFR § 147.136(b)(2)(ii)(E)(2)-(3); DOL, *Filing a Claim for Your Health Benefits* |
| Denial notice contents | Specific plan provision; additional information needed and why; internal rule or a free copy on request; for medical necessity or experimental denials, the clinical judgment or a free explanation on request; free copies of documents relevant to the claim | 29 CFR § 2560.503-1(g)(1)(ii), (iii), (v)(A)-(B), (h)(2)(iii); DOL guide |
| What can be appealed | Benefit not offered, out-of-network provider, "not medically necessary"; send additional information such as a letter from the doctor | HealthCare.gov, *Internal appeals* |
| Plain meanings | Medically necessary; preauthorization (also prior authorization or precertification, not a promise to pay); non-preferred provider; coordination of benefits | HealthCare.gov glossary |

Not used: the X12 claim adjustment reason codes (CARC) and group codes. Their use in software needs an X12 license, so the
decoder recognizes them and points the reader to the plan, which must explain its own codes. The HealthCare.gov internal
appeals page has a stray control character inside "won’t" in its "What kinds of denials can be appealed?" sentence, so only
the next sentence is quoted. Not confirmed: a deadline for filing claims with private plans (plans set their own); the
decoder says only that the notice must name the plan provision it used.

### Uninsured New Jersey patients (checked 2026-10-19)

| Topic | What was confirmed | Source |
| --- | --- | --- |
| Limit on charges | A licensed NJ hospital shall charge an uninsured NJ resident with family gross income less than 500% of the federal poverty level no more than 115% of the applicable Medicare rate; the Department is to set an income-based sliding scale | P.L.2008, c.60 as enacted (N.J.S.A. 26:2H-12.52, -12.53), approved August 8, 2008, NJ Legislature |
| Charity Care | Free or reduced-charge care at NJ acute care hospitals; 0% at or below 200% of HHS guidelines, 20/40/60/80% up to 300%, 100% above; assets $7,500 individual / $15,000 family; apply within one year; hotline 1-866-588-5696 or 609-292-4709 | NJ Department of Health, *New Jersey Charity Care Fact Sheet* (May 2026) |
| Poverty guidelines | 2026, 48 states and DC: $15,960 for one person, $5,680 per additional person; effective January 13, 2026 | HHS ASPE poverty guidelines page; Federal Register notice 2026-00755 (91 FR 1797) |
| Good faith estimates | Uninsured or self-pay patients usually get a good faith estimate; a bill $400 or more above it may be disputed | CMS, *Medical bill rights* |

### Price context (checked 2026-10-19)

| Topic | What was confirmed | Source |
| --- | --- | --- |
| Medicare physician fee schedule amounts | Payment formula (non-facility and facility); facility rates apply in hospitals, emergency rooms, SNFs and ASCs; conversion factor 33.4009 (non-QP); NJ GPCIs (Northern NJ 1.063/1.160/1.068, rest of NJ 1.040/1.092/1.097); Northern NJ counties; RVUs for 16 codes; none capped in OPPSCAP | CMS RVU26D download (updated 08/26/2026): RVU26D.pdf, PPRRVU2026_Oct_nonQPP.csv, GPCI2026.csv, 26LOCCO.csv, OPPSCAP_Oct.csv |
| 2026 conversion factor | $33.40 for non-qualifying APM clinicians | CMS fact sheet, CY 2026 PFS final rule (CMS-1832-F), October 31, 2025 |
| Hospital price transparency | Hospitals must publish standard charges for all items and services; at least 300 shoppable services or a price estimator; definitions of gross charge and discounted cash price | 45 CFR §§ 180.20, 180.50(a)(1), 180.60(a) (eCFR, current as of 2026-10-15) |

Not used: hospital outpatient (OPPS Addendum B) payment rates. CMS serves that file only after accepting the AMA CPT license
on its download page, which needs the project owner's decision. Without it, the app shows physician fee schedule amounts
only and says that hospital facility payments are not included.

## Not confirmed (flagged for human review)

| Item | Why it is flagged |
| --- | --- |
| IHCAP filing deadline | The DOBI program page does not state one, and the underlying NJ statute has not been retrieved. The app will tell users to use the deadline in their final internal appeal decision. |
| CMS-0057-F and Get Covered New Jersey plans | The CMS fact sheet limits the QHP requirements to federal-exchange issuers. NJ runs its own state-based exchange, but 45 CFR 156.223(a) does not name an exchange type. Applicability to NJ marketplace plans is unconfirmed. |
| P.L.2008, c.60 current text and sliding scale | We read the law as enacted in 2008. The current codified text, any later amendments, and the Department of Health's sliding scale under N.J.S.A. 26:2H-12.53 were not retrieved; hospital policies we saw describe the 115% cap for incomes above the Charity Care limit, but they are not official sources. The app labels the limit "may apply" and tells users to ask the hospital how it applied the law. |
| Which year's poverty guideline a hospital uses | Programs may set their own effective date; NJ's Charity Care schedule is published separately. The app uses the 2026 HHS figures and says so. |
| NJ FamilyCare fair hearing deadline | DMAHS Medicaid Communication 26-06 (June 23, 2026) reinstates a 20-day rule (described to beneficiaries as 30 days) and ends automatic continuation of benefits from July 1, 2026, but is addressed to eligibility agencies. An older NJ FamilyCare FAQ says 120 days after a plan appeal decision, and federal rule allows 90–120 days. Which applies to a managed care denial needs review. Users are told to follow the deadline on their notice. |

## Research statistics (README)

KFF, *Claims Denials and Appeals in ACA Marketplace Plans in 2024* (Long, Lo, Pestaina; March 24, 2026): 19% of in-network claims
denied; at least 262,982 internal appeals, an appeal rate under 1%. Scope: HealthCare.gov non-group QHPs only.
