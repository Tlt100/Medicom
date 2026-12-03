"""GET /api/reasons: the denial reasons the decoder explains, with the cited statements for each.

There is deliberately no endpoint that accepts letter text: matching runs in the browser.
"""

from typing import Dict, List

from fastapi import APIRouter
from pydantic import BaseModel

from patientshield.core.triage.models import ClaimOut
from patientshield.core.triage.service import claim_out
from patientshield.features.reasons.reasons import CODE_CLAIM_IDS, GENERAL_CLAIM_IDS, REASONS, SCOPE_NOTE, Reason

router = APIRouter(tags=["reasons"])


class ReasonsResponse(BaseModel):
    reasons: List[Reason]
    code_claim_ids: List[str]
    general_claim_ids: List[str]
    claims: Dict[str, ClaimOut]
    scope_note: str


def _claim_ids() -> List[str]:
    ids: List[str] = [*CODE_CLAIM_IDS, *GENERAL_CLAIM_IDS]
    for r in REASONS:
        ids += [*r.meaning_claim_ids, *r.next_step_claim_ids, *r.ask_claim_ids, *r.related_claim_ids]
    return list(dict.fromkeys(ids))


@router.get("/reasons", response_model=ReasonsResponse)
def reasons() -> ReasonsResponse:
    return ReasonsResponse(
        reasons=REASONS,
        code_claim_ids=CODE_CLAIM_IDS,
        general_claim_ids=GENERAL_CLAIM_IDS,
        claims={cid: claim_out(cid) for cid in _claim_ids()},
        scope_note=SCOPE_NOTE,
    )
