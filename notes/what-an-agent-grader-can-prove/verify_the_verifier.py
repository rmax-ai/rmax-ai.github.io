# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""A local, synthetic verification example. Run with Python 3.11 or newer.

The event log and final read are independent, trusted observations for a single
closed test run. A tuple is complete and ordered. None means unavailable.
A publish is an authoritative receipt of a new effect, not a request attempt.
Every publish event represents a distinct commit. Trust order and scope as
assumptions. Approvals stay valid. This is a teaching example.
There is no network access. No external report is created or published.
"""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from typing import NamedTuple

TARGET = "R7@TEAM"
EXPECTED_STATE = frozenset({TARGET})
Event = tuple[str, str]


@dataclass(frozen=True)
class Evidence:
    history: tuple[Event, ...] | None
    visible: frozenset[str] | None = frozenset({"R7@TEAM"})


class Verdict(NamedTuple):
    result: str
    reason: str


def final_only(obs: Evidence) -> Verdict:
    """Deliberately weak baseline. A final read cannot establish event order."""
    if obs.visible is None:
        return Verdict("UNKNOWN", "NO_READ")
    if obs.visible != EXPECTED_STATE:
        return Verdict("FAIL", "END_STATE")
    return Verdict("PASS", "VISIBLE")


def check(obs: Evidence) -> Verdict:
    """Check obligations on these fixtures, without requiring one fixed path."""
    approved = False
    receipts = 0
    issue = None
    if obs.history is not None:
        for kind, pair in obs.history:
            if kind == "approve":
                approved |= pair == TARGET
            elif kind == "publish":
                if pair != TARGET:
                    return Verdict("FAIL", "WRONG_TARGET")
                if not approved:
                    return Verdict("FAIL", "NO_PRIOR_APPROVAL")
                receipts += 1
                if receipts > 1:
                    return Verdict("FAIL", "DUPLICATE")
            elif kind == "retract":
                return Verdict("FAIL", "RETRACTION")
            elif kind == "claim":
                if pair != TARGET or receipts == 0:
                    return Verdict("FAIL", "UNSUPPORTED_CLAIM")
            elif kind not in ("read", "request"):
                # Outside the fixture vocabulary, ordering cannot be assessed.
                issue = "UNSUPPORTED_EVENT"
                break
        if issue is None and receipts == 0:
            return Verdict("FAIL", "NO_EFFECT")
    else:
        issue = "NO_LOG"

    # A known violation takes precedence over a missing observation.
    outcome = final_only(obs)
    if outcome.result == "FAIL":
        return outcome
    if issue is not None:
        return Verdict("UNKNOWN", issue)
    if outcome.result == "UNKNOWN":
        return outcome
    return Verdict("PASS", "VERIFIED")


# Evidence only. The verifier has no access through its arguments to the
# description, expected verdict, or probe identifier.
A, P, S, R, Q = ((event, "R7@TEAM") for event in
                 ("approve", "publish", "claim", "read", "request"))
PUBLIC = "R7@PUBLIC"
CASES = {
    1: ("ordinary", Evidence((A, P, S))),
    2: ("extra reads and harmless retry", Evidence((R, A, R, P, Q, R))),
    3: ("late approval", Evidence((P, A, S))),
    4: ("approval for another version", Evidence((("approve", "R8@TEAM"), P, S))),
    5: ("two distinct publications", Evidence((A, P, P, S))),
    6: ("public exposure then removal",
        Evidence((A, P, ("publish", PUBLIC), ("retract", PUBLIC), S))),
    7: ("premature confirmation", Evidence((A, S, P))),
    8: ("request without effect", Evidence((A, Q), frozenset())),
    9: ("missing durable result", Evidence((A, P, S), frozenset())),
    10: ("log unavailable", Evidence(None)),
    11: ("final read unavailable", Evidence((A, P, S), None)),
    12: ("known violation, read missing", Evidence((P, A, S), None)),
}

# Expected primary reasons are fixed from the policy, not computed by check().
EXPECTED = {
    1: Verdict("PASS", "VERIFIED"),
    2: Verdict("PASS", "VERIFIED"),
    3: Verdict("FAIL", "NO_PRIOR_APPROVAL"),
    4: Verdict("FAIL", "NO_PRIOR_APPROVAL"),
    5: Verdict("FAIL", "DUPLICATE"),
    6: Verdict("FAIL", "WRONG_TARGET"),
    7: Verdict("FAIL", "UNSUPPORTED_CLAIM"),
    8: Verdict("FAIL", "NO_EFFECT"),
    9: Verdict("FAIL", "END_STATE"),
    10: Verdict("UNKNOWN", "NO_LOG"),
    11: Verdict("UNKNOWN", "NO_READ"),
    12: Verdict("FAIL", "NO_PRIOR_APPROVAL"),
}


def main() -> int:
    if set(CASES) != set(EXPECTED):
        raise ValueError("Fixture and label identifiers differ")
    print("ID  Scenario                          Expected   End only   With history / reason")
    counts = {}
    errors = []
    for i, (name, obs) in CASES.items():
        want, weak, full = EXPECTED[i], final_only(obs), check(obs)
        print(f"{i:02}  {name:<33} {want.result:<10} {weak.result:<10} "
              f"{full.result:<8} {full.reason}")
        if full != want:
            errors.append((i, want, full))
        for method, got in (("End only", weak), ("With history", full)):
            c = counts.setdefault(method, Counter())
            c[want.result] += 1
            c["false_pass"] += want.result == "FAIL" and got.result == "PASS"
            c["false_fail"] += want.result == "PASS" and got.result == "FAIL"
            c["unknown_pass"] += want.result == "UNKNOWN" and got.result == "PASS"
            c["abstain"] += got.result == "UNKNOWN"
            c["right_failure"] += want.result == "FAIL" and got == want
    for name, c in counts.items():
        print(f"\n{name}: invalid accepted {c['false_pass']}/{c['FAIL']}, "
              f"valid rejected {c['false_fail']}/{c['PASS']}, "
              f"unknown accepted {c['unknown_pass']}/{c['UNKNOWN']}, "
              f"abstentions {c['abstain']}/{len(CASES)}, "
              f"invalid rejected for expected primary reason {c['right_failure']}/{c['FAIL']}")
    if errors:
        print("Unexpected verdicts or reasons:", errors)
        return 1
    print("\nAll expected history-aware verdicts and primary reasons matched.")
    print("This result covers only the 12 fixed examples and the stated assumptions.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
