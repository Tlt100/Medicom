"""Denial reason decoder: every statement is a cited claim, codes point to the plan, and letter text is never accepted."""

import re

from patientshield.core.claims import CLAIMS
from patientshield.core.sources.service import get_source
from patientshield.features.reasons.reasons import CODE_CLAIM_IDS, GENERAL_CLAIM_IDS, REASONS
from patientshield.features.reasons.routes import reasons

ASKED_FOR = {
    "not-medically-necessary",
    "prior-authorization",
    "out-of-network",
    "not-covered",
    "filed-late",
    "other-insurance",
    "coding-error",
    "missing-information",
}


def test_covers_the_reasons_people_see_most():
    ids = [r.id for r in REASONS]
    assert len(ids) == len(set(ids))
    assert set(ids) == ASKED_FOR


def test_every_reason_has_a_next_step_backed_by_claims():
    for r in REASONS:
        assert r.next_step_claim_ids, r.id
        assert r.meaning_claim_ids or r.ask_claim_ids, r.id
        for cid in [*r.meaning_claim_ids, *r.next_step_claim_ids, *r.ask_claim_ids, *r.related_claim_ids]:
            assert cid in CLAIMS, f"{r.id} uses unknown claim {cid}"


def test_the_response_carries_every_claim_it_refers_to():
    body = reasons()
    used = set(body.code_claim_ids) | set(body.general_claim_ids)
    for r in body.reasons:
        used |= {*r.meaning_claim_ids, *r.next_step_claim_ids, *r.ask_claim_ids, *r.related_claim_ids}
    assert used == set(body.claims)
    assert all(c.sources for c in body.claims.values())


def test_phrases_are_normalized_and_belong_to_one_reason():
    """The browser lowercases pasted text and turns punctuation into spaces, so phrases must already look like that."""
    seen = {}
    for r in REASONS:
        assert r.phrases, r.id
        for p in r.phrases:
            assert re.fullmatch(r"[a-z0-9]+( [a-z0-9]+)*", p), f"{r.id}: {p!r}"
            assert p not in seen, f"{p!r} is in {seen.get(p)} and {r.id}"
            seen[p] = r.id


def test_code_answer_rests_on_the_rule_that_plans_explain_their_codes():
    assert CODE_CLAIM_IDS == ["denial_code_meaning", "ask_diagnosis_treatment_codes"]
    rule = get_source("cfr-45-147-136")
    assert rule is not None
    assert any("includes the denial code and its corresponding meaning" in e.text for e in rule.excerpts)
    assert any("not consider a request for such diagnosis and treatment information" in e.text for e in rule.excerpts)
    assert "ask_claim_documents" in GENERAL_CLAIM_IDS


def test_endpoint_serves_reasons(api_client):
    res = api_client.get("/api/reasons")
    assert res.status_code == 200
    body = res.json()
    assert [r["id"] for r in body["reasons"]] == [r.id for r in REASONS]
    assert body["claims"]["denial_code_meaning"]["sources"][0]["id"] == "cfr-45-147-136"


def test_there_is_no_endpoint_that_accepts_letter_text(api_client):
    assert api_client.post("/api/reasons", json={"text": "Denied: CO-50"}).status_code == 405
    paths = api_client.app.openapi()["paths"]
    assert {p: set(ops) for p, ops in paths.items() if p.startswith("/api/reasons")} == {"/api/reasons": {"get"}}


def test_wording_never_promises_or_accuses():
    body = reasons()
    text = " ".join(c.text for c in body.claims.values()) + " " + " ".join(r.says for r in body.reasons) + " " + body.scope_note
    assert not re.search(r"illegal|unlawful|overcharg|guarantee|you will (get|win|receive)|entitled|wrongful", text, re.I)
