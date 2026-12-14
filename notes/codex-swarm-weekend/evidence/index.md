# Codex Swarm experiment evidence

Run measurements and artifact identifiers for December 12–13, 2026. This appendix records the observations behind [the weekend retrospective](../). Revisions and mission numbers identify artifacts from the lab runs.

## Monday

- **Live steering.** Early five-worker batches took 7.36 and 6.50 seconds. The first recorded two mismatches, and the original replies are unavailable. The second retained intermediate replies and passed all five terminal reply checks. The instrumented batch returned five of five exact terminal replies in 5,296.57 ms wall time and reported 209,751 tokens, including 103,680 cached input tokens. Swarm’s bootstrap revision `0e1bb4f` contains the first runner and mock transport test.
- **Live missions.** Missions 1 and 11 completed with steering/follow-up and review/synthesis respectively. Mission 160 verified a read-only dependency graph with two parallel products, their dependent sum and an independent check. Mission 211 verified two independently assigned files on one local review branch. Mission 226 stopped at deliberate check exit 9. Their terminal outcomes were confirmed from the coordinator journal.
- **ForgeQueue.** Campaign 15 held its wave when contact with the remote test author was lost. After 180 seconds, the turn remained unconfirmed. Campaign 71 ran independent black-box tests on the operator-staged candidate. The final disposable revision `16b17f6` passed 20 automated tests. In a separate workload, eight clients submitted 10,000 synthetic jobs, the process restarted and consumers finished all 10,000 IDs. Reconciliation compared identifiers, keys, payloads, states and attempts. The workload took 81.170 seconds. The queue’s delivery protocol was at least once.
- **Lost acknowledgment fixture.** A mock server received the start request and disconnected before acknowledging it. The fixture checks that the coordinator records one dispatch and the failure, then skips synthesis while the outcome is unresolved.

## Queue regression

- **Agent-authored regression.** Mission 275 submitted the queue CLI regression. Operator review and the Rust suite followed the initial file-presence gate. The regression exercises pause, cancellation, skip and resume across processes using an isolated test home. The one-file integration is revision `04040ff`. Missions 286–287 supplied an ordered live queue check, and a competing consumer was denied the lock.
