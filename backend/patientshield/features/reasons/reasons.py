"""The reasons the decoder knows. Every statement shown for a reason is a claim from core/claims.py with its sources.

`says` only restates what such a letter is saying, in plain words. Anything about rights, rules or next steps is a claim.
`phrases` are matched in the browser as whole words, case-insensitively, after punctuation is turned into spaces.
"""

from typing import List, Literal

from pydantic import BaseModel

NextStep = Literal["appeal", "provider", "send-info"]


class Reason(BaseModel):
    id: str
    label: str
    says: str
    phrases: List[str]
    next_step: NextStep
    meaning_claim_ids: List[str]
    next_step_claim_ids: List[str]
    ask_claim_ids: List[str]
    related_claim_ids: List[str] = []


REASONS: List[Reason] = [
    Reason(
        id="not-medically-necessary",
        label="Not medically necessary",
        says="The plan decided the care wasn’t needed for your condition, or was experimental.",
        phrases=[
            "medically necessary",
            "medical necessity",
            "not necessary",
            "clinical criteria",
            "experimental",
            "investigational",
            "investigative",
        ],
        next_step="appeal",
        meaning_claim_ids=["medically_necessary_meaning"],
        next_step_claim_ids=["appealable_denials", "appeal_doctor_letter"],
        ask_claim_ids=["ask_clinical_judgment", "ask_rule_used"],
    ),
    Reason(
        id="prior-authorization",
        label="No prior authorization",
        says="The plan needed to approve the care before you got it, and says it wasn’t approved.",
        phrases=[
            "prior authorization",
            "prior auth",
            "preauthorization",
            "pre authorization",
            "precertification",
            "pre certification",
            "prior approval",
            "no authorization",
            "not authorized",
            "authorization was not",
        ],
        next_step="appeal",
        meaning_claim_ids=["preauthorization_meaning", "prior_auth_reason"],
        next_step_claim_ids=["internal_appeal_window", "appeal_doctor_letter"],
        ask_claim_ids=["ask_rule_used", "ask_plan_provision"],
    ),
    Reason(
        id="out-of-network",
        label="Out of network",
        says="The provider or facility isn’t in your plan’s network.",
        phrases=[
            "out of network",
            "non network",
            "not in network",
            "non participating",
            "nonparticipating",
            "not participating",
            "non preferred",
            "not contracted",
        ],
        next_step="appeal",
        meaning_claim_ids=["non_preferred_provider_meaning"],
        next_step_claim_ids=["appealable_denials"],
        ask_claim_ids=["ask_plan_provision"],
        related_claim_ids=["nsa_emergency", "nj_out_of_network"],
    ),
    Reason(
        id="not-covered",
        label="Not a covered benefit",
        says="The plan says your plan doesn’t cover this service.",
        phrases=["not covered", "non covered", "noncovered", "not a covered", "excluded", "exclusion", "not a benefit", "benefit limit"],
        next_step="appeal",
        meaning_claim_ids=[],
        next_step_claim_ids=["appealable_denials", "appeal_doctor_letter"],
        ask_claim_ids=["ask_plan_provision", "ask_rule_used"],
    ),
    Reason(
        id="filed-late",
        label="Filed too late",
        says="The plan says the claim reached it after its deadline for filing claims.",
        phrases=["timely filing", "filed late", "late filing", "filing limit", "filing deadline", "untimely", "time limit for filing"],
        next_step="provider",
        meaning_claim_ids=[],
        next_step_claim_ids=["billing_questions_contact_provider"],
        ask_claim_ids=["ask_plan_provision", "ask_claim_documents"],
    ),
    Reason(
        id="other-insurance",
        label="Other insurance should pay first",
        says="The plan thinks another health plan should pay before it does.",
        phrases=[
            "other insurance",
            "other coverage",
            "other health insurance",
            "primary insurance",
            "primary payer",
            "primary carrier",
            "secondary payer",
            "coordination of benefits",
            "cob",
        ],
        next_step="provider",
        meaning_claim_ids=["coordination_of_benefits_meaning"],
        next_step_claim_ids=["billing_questions_contact_provider"],
        ask_claim_ids=["ask_claim_documents"],
    ),
    Reason(
        id="coding-error",
        label="Coding or billing error",
        says="The plan found a problem with how the claim was coded or filled in.",
        phrases=[
            "coding",
            "invalid code",
            "incorrect code",
            "code is invalid",
            "billing error",
            "duplicate",
            "modifier",
            "inconsistent with",
        ],
        next_step="provider",
        meaning_claim_ids=[],
        next_step_claim_ids=["billing_questions_contact_provider"],
        ask_claim_ids=["ask_diagnosis_treatment_codes", "ask_itemized_bill"],
        related_claim_ids=["billed_twice"],
    ),
    Reason(
        id="missing-information",
        label="Missing information",
        says="The plan says it needs more information before it can decide.",
        phrases=[
            "more information",
            "additional information",
            "missing information",
            "lack of information",
            "information requested",
            "medical records",
            "records requested",
            "incomplete",
            "not received",
        ],
        next_step="send-info",
        meaning_claim_ids=["missing_information_notice"],
        next_step_claim_ids=["send_missing_information"],
        ask_claim_ids=["ask_claim_documents"],
    ),
]

# Shown when someone types an insurer code (CO-50, PR-1, N130 and the like): the plan must explain its own codes.
CODE_CLAIM_IDS = ["denial_code_meaning", "ask_diagnosis_treatment_codes"]
# Useful for every reason.
GENERAL_CLAIM_IDS = ["ask_claim_documents", "internal_appeal_window"]

SCOPE_NOTE = (
    "These are the rules for job-based and individual health plans. Medicare, Medicare Advantage and Medicaid plans have "
    "their own notices and appeal steps: follow the ones in your letter."
)
