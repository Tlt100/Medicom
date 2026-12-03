"""Denial reason decoder: what common denial reasons mean, the usual next step, and what to ask for.

The browser matches pasted text against each reason's phrases, so what a person pastes never reaches the server.
Insurer codes (such as claim adjustment reason codes) are recognized but not decoded: that code list is licensed, and
federal rules require the plan to explain its own codes.
"""

from patientshield.features.reasons.routes import router

ROUTERS = [router]
