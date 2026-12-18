---
title: "One browser at a time on a small ARM64 host"
slug: one-browser-at-a-time-on-a-small-arm64-host
description: "How a Playwright comparison of Lightpanda and Chromium on a two-CPU ARM64 host shaped the way our agents share one browser and a 704 MiB memory budget."
author: Max
site: rmax.ai
section: notes
type: technical report
status: published
date: 2026-12-18
updated: 2026-12-18
tags:
  - browser automation
  - Playwright
  - Lightpanda
  - Chromium
  - cgroups
  - agent infrastructure
reading_time: "6-7 min"
canonical_url: https://rmax.ai/notes/one-browser-at-a-time-on-a-small-arm64-host/
license: "CC BY 4.0"
---

# One browser at a time on a small ARM64 host

On our local extraction task, median latency was 112 ms with Lightpanda and 258 ms with Chromium. When we asked Lightpanda to open sixteen isolated contexts on one connection, it rejected fifteen. Both results shaped the browser tools we built for our agents. We let agents read static pages independently, share one browser slot for work that needs JavaScript, and choose Chromium explicitly when the output depends on rendering.

## Why share a browser slot?

Our Linux host has two CPUs and 3.7 GiB of RAM. Several agents can be working on it at once. Giving each worker its own browser would let the number of active workers determine how much memory we commit to browsing. We wanted to set that budget once and keep it predictable as the workload changed.

We started with a button. Playwright clicked it and read back the result of six times seven. Both engines returned 42. That was enough to establish connectivity. To decide which engine to use, we needed to define what a completed job looked like.

## What counted as a successful read

Our local catalog redirected the browser to a page that initially said `Loading`. A script requested JSON. The server delayed its response by 75 ms. Once the data arrived, the script displayed `Pear`, changed the address to `/catalog/42` and replaced the main text with `Pear #42`. The test checked the redirect, heading, item name, final text and URL. Counting HTTP 200 responses would have missed almost everything we cared about.

We also tested a form that enabled submission after 150 ms and a storage check that wrote a unique value to cookies and local storage, waited 100 ms and read it back. Each job began in a fresh context. Warm timings included opening and closing that context.

We used Playwright 1.66.0, Chromium Headless Shell 160.0.8195.19 and Lightpanda 1.0.9. We ran one browser process tree at a time, with one Chrome DevTools Protocol (CDP) connection. Concurrency meant creating several isolated contexts within that browser.

Each browser process tree ran in a fresh cgroup v2 with a 704 MiB memory ceiling, zero swap and a 125% CPU quota. The driver and local server ran outside it. The memory figures include cache charged to the cgroup.

We discarded five warm-up pairs and measured 30 pairs. We randomized which engine ran first, with each leading fifteen times. Both engines ran the same shuffled batch order within each pair. A startup measurement and three tasks at three concurrency levels gave us 600 measured batches across the two engines.

| Single-context measurement | Chromium | Lightpanda |
|---|---:|---:|
| Median startup through CDP attachment | 283 ms | 119 ms |
| Median extraction | 258 ms | 112 ms |
| 95th percentile extraction | 354 ms | 152 ms |
| Median form interaction | 509 ms | 280 ms |
| Median storage check | 259 ms | 130 ms |
| Median peak cgroup charge during extraction | 88.6 MiB | 10.0 MiB |

Chromium completed 3.78 serial extraction jobs per second and Lightpanda completed 8.54. The throughput ratio was 2.26, with a 95% confidence interval of 2.09–2.44 from 2,000 bootstrap samples drawn in whole pairs. The interval describes variation across runs of this fixture. It says little about how long an unfamiliar site will take to load.

## Where the serial result stopped applying

Each engine passed all 90 serial warm jobs and 1,000 additional serial isolation checks across 30 processes. The pattern changed as soon as we requested simultaneous contexts.

| Contexts requested per batch | Chromium completed | Lightpanda completed |
|---|---:|---:|
| 4 | 360 of 360 | 90 of 360 |
| 16 | 1,440 of 1,440 | 90 of 1,440 |

Lightpanda accepted one context in each batch on the connection we tested. Rejected work shortened the batch without producing usable results. We kept every rejected attempt in the denominator. We did not test multiple connections.

A separate probe put a blue rectangle at known coordinates. Lightpanda reported the right bounding box but returned the wrong pixel in the screenshot. Its iframe and popup checks each timed out after ten seconds. A worker collecting visual evidence needs an engine that can produce the expected image, even if a cheaper engine can find the element.

## Two ways we nearly misread the experiment

**A busy browser reported zero CPU.** Chromium had moved its processes into a separate desktop scope. We were measuring the cgroup it had left. We discarded those readings, blocked access to the session bus and checked the main process ID in `cgroup.procs` around every batch. We reset and read `memory.peak` through the same file descriptor so we could measure a new batch without restarting the warm browser.

**One interruption looked like 33 crashes.** The systemd user manager stopped during the extra isolation checks in pair 29. The client kept issuing commands on a closed connection. The journal and timestamps let us trace all 33 failure records to one shutdown. We kept the interrupted data, made the loop stop on disconnect, verified the binary and fixture hashes and retained the first 28 complete pairs. We ran both engines for the final two pairs in the original order.

## What an agent can do now

We built two internal commands and a browser skill that teaches agents when to use each one. The skill tells the agent to treat page content as untrusted input and check authorization before acting on it.

1. **Start with a GET.** `agent-fetch` starts with HTTP. On a likely JavaScript shell or a missing selector it can load the page once more in Lightpanda. Use automatic selection only for pages safe to read twice. Use `--engine http` to forbid rendering.
2. **Keep state when necessary.** `agent-browser` opens a named session. A snapshot gives the agent references to controls. It can fill a field, click a button and inspect the resulting state across separate calls.
3. **Choose Chromium before collecting visual evidence.** Close the session after capture. The commands currently target the main page only.

In this illustrative example, a local application serves a catalog at `/catalog`. One agent reads its static HTML over HTTP. Another opens the same page in Chromium to capture an image.

```sh
agent-fetch http://127.0.0.1:8000/catalog --engine http --json
agent-browser open http://127.0.0.1:8000/catalog --session review --engine chromium
agent-browser snapshot --session review
agent-browser screenshot catalog.png --session review
agent-browser close --session review
```

Both commands use the same transient systemd user service for browser work. A second browser request gets a busy response. Another worker can still extract links over HTTP while the first holds a page open. The session expires after 120 idle seconds. If the user manager is unavailable, the tools refuse to launch a browser.

The deployed service uses the same limits as the benchmark but includes the controller in the browser’s budget. We still need to measure the cost of a complete command.

We tested the installed tools by racing two opens. One succeeded and the other reported busy. The same integration run verified that HTTP reads continued, stale references were rejected, failed navigation released the slot and Chromium produced a PNG.

## Practical takeaways

- Define a successful task in terms of the output the next worker needs. Check pixels when a screenshot is the deliverable.
- Count rejected work and successful work together. Report how many requests completed at each concurrency level.
- Verify where the browser processes actually run before trusting resource counters.
- After a disconnect, inspect the last confirmed state before repeating an action. A missing reply does not tell you whether a form was submitted.

## Positioning note

This engineering report records why we chose a particular operating policy for our agents. The measurements come from our lab. The linked documentation explains the interfaces. A controlled comparison on one machine cannot establish a general ranking of browser engines.

## Status and scope

As of 18 December 2026, we validated the tools on local fixtures in our personal lab. The single-slot guarantee applies to these commands under one Unix user. Other programs and users can launch their own browsers. Broader compatibility remains exploratory. Our next check is to replay representative authorized sites and measure end-to-end command latency and memory.

## References

- [Playwright’s CDP connection interface and limitations](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp)
- [Lightpanda’s Playwright integration](https://lightpanda.io/docs/usage/cdp/playwright)
