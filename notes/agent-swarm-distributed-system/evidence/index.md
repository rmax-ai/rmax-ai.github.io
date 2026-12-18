# Codex Swarm recovery evidence

This appendix supports [An Agent Swarm Is a Distributed System, Not a Group Chat](../). It records what the experiments established about starting workers, submitting campaigns, resuming threads and publishing local review branches. The repository holds the earlier steering and editing results alongside Monday's article. [Monday's evidence on the site](/notes/codex-swarm-weekend/evidence/) · [Monday's evidence in the site repository](https://github.com/rmax-ai/rmax-ai.github.io/blob/main/notes/codex-swarm-weekend/evidence/index.md)

## Dispatch and replay

- **Lost acknowledgment.** In `lost_ack_preserves_dispatch_and_blocks_synthesis`, a mock WebSocket server reads the start request and disconnects before sending a reply. The fixture checks that the coordinator records one dispatch, marks the worker unconfirmed, issues no retry and skips synthesis. The mock server confirms receipt of the request and simulates the transport fault without running a coding turn.
- **Coordinator crash.** The fixture `crash_after_dispatch_never_reissues_an_attempt` seeds the campaign journal with an ambiguous dispatch. Two recovery attempts are refused. The mock worker receives no connection and the campaign retains one child.
- **Submission idempotency.** In a separate 24-submission probe on the locally installed release, matching requests returned one campaign ID, a changed payload with the same key was rejected and a fresh key was accepted. The probe's scope was admission to the campaign journal.
- **Journal configuration.** Swarm revision `1e0af15` configures SQLite with write-ahead logging and `synchronous=FULL`. The start path writes dispatch intent before the request and records the turn ID only after the start reply. [SQLite WAL and synchronization](https://www.sqlite.org/wal.html)

The named fixtures are from Swarm revision `1e0af15`. The submission probe comes from the lab's installation record.

## Live recovery

- **Campaign 1626.** A live worker in a disposable repository wrote a candidate that failed acceptance. The initial attempt produced no review branch. Explicit recovery started a distinct turn on the same thread in the same workspace. The repair passed composition, one milestone was recorded and a further recovery was refused.
- **Campaign 1357.** An interrupted socket read left a child turn unconfirmed. An operator preserved verified work from a sibling. The record leaves the disconnected turn unresolved.

These are two exploratory observations from the lab journal. Campaign 1626 documents resumption after a confirmed acceptance failure. Campaign 1357 documents a held attempt.

## Review branch publication

- **Reconciliation fixture.** At Swarm revision `1e0af15`, `recover_after_ref_update_reconciles_exactly_once` stages a publication intent and advances the local review ref without recording the milestone. Recovery keeps the same commit, reports one delivered capability and opens no worker connection. A second recovery is refused.
- **Implementation.** After composition checks, the coordinator pins the candidate commit with a Git ref and records an intent naming its expected base and target. Delivery records and the milestone share a SQLite transaction. Git updates the ref separately from the transaction that records delivery and the milestone. [Git ref update documentation](https://git-scm.com/docs/git-update-ref)
- **Bounded model.** `Publication.tla` at the same revision follows one milestone under the campaign lock. It represents persistent intent, atomic Git updates, a retained candidate pin, late Git completion and selected competing ref or HEAD changes. The safety checks bound successful ref advancement and checkpointing to one each. Eventual completion assumes crashes cease, recovery continues, prerequisites stay valid and no competing writer changes the ref or HEAD. The model assumes no external reset of the ref to its prior value and covers local refs only.

## External references

- [SQLite write-ahead logging](https://www.sqlite.org/wal.html)
- [Git ref update documentation](https://git-scm.com/docs/git-update-ref)
- [AWS Builders’ Library on idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
