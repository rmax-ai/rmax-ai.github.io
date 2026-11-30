---
title: "Who Tries AI, Who Comes Back, and When Experts Trust It"
slug: personality-and-ai-adoption-in-specialized-work
description: "Evidence on openness, curiosity, trust, and professional identity across AI trial, repeat use, and expert decisions, with a field guide and a proposed code-review study."
author: Max
site: rmax.ai
section: notes
type: technical note
status: published
date: 2026-11-30
updated: 2026-11-30
tags:
  - AI adoption
  - human factors
  - professional judgment
  - forward-deployed engineering
  - AI evaluation
reading_time: "13–15 min"
canonical_url: https://rmax.ai/notes/personality-and-ai-adoption-in-specialized-work/
license: CC BY 4.0
---

# Who Tries AI, Who Comes Back, and When Experts Trust It

![A reviewer circles the point where two overlaid tracings diverge.](expert-review.jpg)

> **Abstract.** Personality helps explain who explores AI. It gives much less guidance about when an expert will act on a particular answer. In pooled two-wave U.S. panel data, openness was associated with having tried a large language model; neither frequent use among users nor prospective uptake among baseline nonusers was conclusive. Enjoying effortful thinking predicted repeat activity among German ChatGPT visitors, yet the same trait had no detectable association with dermatologists’ reliance on diagnostic advice. Teams introducing AI should measure trial, voluntary return, and decision quality separately, and give specialists the evidence and authority to challenge a recommendation. (Angrisani et al., 2026; Kacperski et al., 2025; Küper et al., 2025)

In one episode from an ethnography of 40 radiologists, a chest radiologist saw three places on a CT scan that the AI had marked as possible nodules. He had flagged none of them on his first read. He inspected each location on the CT images, added two findings to his assessment, and overruled the third. A dashboard could record one active user or two accepted suggestions. The radiologist could investigate each disagreement. (Lebovitz et al., 2022)

## Which traits favor trying or returning?

**Openness to experience.** In the U.S. panel, people at or above the median for openness were 4.2 percentage points more likely to report ever using a large language model (LLM), after adjustment in the pooled two-wave analysis. Among people who had never used one at baseline, openness did not significantly predict who started by the next wave. The study measured broad openness. It cannot attribute the gap specifically to its Intellect facet (interest in exploring ideas). In the same model, the ever-use gap for internet skills was 10.5 points, and those skills also predicted later uptake. (Angrisani et al., 2026)

**Need for cognition** means enjoying the work of thinking something through. In eleven months of German browsing records, visitors who scored higher made more visits per standard deviation (1.40×, 95% CI 1.10–1.79) and had more distinct active weeks. The active-weeks estimate was less precise, and its interval touched 1.00. Both measures count activity among people who had already visited, so neither is a test of return after a first visit. The researchers also found more repeat activity among people who regularly used writing skills. That measure described how often people wrote. It did not test writing ability, and the estimate for giving presentations was inconclusive. One explanation worth testing is that people return when their work regularly presents a question the tool can help them pursue. (Kacperski et al., 2025)

**Personal innovativeness, self-efficacy, and trust** answer different questions. Do I like trying unfamiliar technology? Do I think I can use *this* tool competently? Do I expect its answer to be dependable? These are dispositions and learned beliefs, with no implication that they are innate. In a survey of media students, innovativeness and AI self-efficacy both tracked perceived usefulness and ease of use. In de Winter and colleagues’ first general-user survey, perceived effectiveness correlated with reported ChatGPT frequency at *r* = .57, concerns at *r* = −.36, and general trust in machines at *r* = .22. Those three correlations come from one survey and describe reported frequency within it. Their relative size says nothing about which belief adds predictive value over the others. Tool-specific beliefs can be more informative than a broad disposition, although successful use can itself build those beliefs. (de Winter et al., 2024; Lan et al., 2026)

**Intellectual humility** concerns how readily someone recognizes limits to their own knowledge. In a preprint, students with higher humility scores gave less credit to pseudoscientific AI-generated health dialogues. The authors found no clear relationship for the scientifically accurate dialogue or for identifying AI as the author. This is evidence about evaluating a claim. An intellectually humble professional can take a system seriously, check its work, and conclude that its answer is wrong. (Rządeczka et al., 2026)

## What can slow adoption?

**Ask what someone is anxious about.** In a survey of faculty and students in China, fear of job displacement went with lower expectations of AI performance and ease of use. Worry about being left behind by knowledgeable peers went with *higher* perceived ease and stronger intention to use AI. Self-efficacy was associated with differences in how learning anxiety related to expected performance and social influence (whether people whose opinions mattered expected them to use AI). An anxious colleague may want more practice, may expect an adverse employment decision, or may be under pressure to look fluent. Each calls for a different conversation. (Cao et al., 2026)

**Risk aversion, need for closure, and a preference for control are distinct.** A person may dislike uncertainty and still adopt AI quickly if it makes uncertainty easier to investigate. A person comfortable with ambiguity may decline a system with an unacceptable cost of error. In forecasting experiments, allowing even a small adjustment to an imperfect algorithm’s forecast increased willingness to use it. The researchers varied how much control the interface gave participants. These studies do not establish a general workplace adoption penalty for people high in need for closure, orderliness, or risk aversion. (Angrisani et al., 2026; Küper et al., 2025; Dietvorst et al., 2018)

**Conscientiousness and negative emotionality have limited predictive value here.** The large U.S. study found no significant adjusted association between conscientiousness or neuroticism and frequent use. Extraversion and agreeableness also failed to predict frequency there. Low openness described a group with a lower probability of having tried an LLM. Assigning an individual colleague a motive from that population difference would outrun the evidence. (Angrisani et al., 2026)

**Professional accountability can make reluctance rational.** A lawyer may decline to send privileged material to a service whose data handling the firm cannot verify. A scientist may decline to use an extraction tool that omits the passage behind each result. Ask what evidence or change would make the task acceptable. A permission problem needs a policy decision. A disputed accuracy claim can be tested on agreed cases. A person’s initial refusal alone reveals little about how willing they are to update their beliefs.

## Evidence by outcome

Rows are grouped by the outcome each study measured: having tried the tool, activity among people who already use it, stated intention, then observed work inside a profession. The endpoint column is what makes the numbers comparable, or not.

| Study and design | Population and analytic N | Outcome measured | Factor and finding |
| --- | --- | --- | --- |
| U.S. probability panel, two waves (Angrisani et al., 2026) | 12,224 completed at least one wave | Ever used an LLM; frequency among users; uptake among baseline nonusers | Broad openness: adjusted ever-use gap **+4.2 percentage points**. Neither frequency among users nor later uptake among baseline nonusers was significant. |
| German device-tracking study (Kacperski et al., 2025) | 1,367 matched panelists, 161 visitors | Visits and distinct active weeks among visitors | Need for cognition: **1.40× visits** per SD (95% CI 1.10–1.79) and **1.18× active weeks** (1.00–1.40). Activity counts, not return after a first visit; the trait was not selected for the first-visit model. |
| General-user survey, cross-sectional (de Winter et al., 2024) | Adult ChatGPT users in one country | Self-reported use frequency | Perceived effectiveness *r* = .57, concerns *r* = −.36, trust in machines *r* = .22. Within-survey associations with reported frequency; no incremental or causal claim. |
| Chinese media students, configurational survey (Lan et al., 2026) | 588 | Stated intention to use AI | Innovativeness and AI self-efficacy were associated with perceived ease and usefulness. Intentions, not observed use. |
| Faculty and students at three Chinese universities, survey (Cao et al., 2026) | 407 | Stated intention to use AI | Worry about falling behind peers was associated with stronger stated intention (β = .226). Confidence moderated some learning-anxiety relationships. No effect direction on observed use. |
| Developers, two-wave survey, exploratory preprint (Wittig et al., 2026) | 29 initially, 11 at one year | Reported private and workplace coding experience | Extraversion tracked positive private experience in both waves; agreeableness tracked negative workplace experience initially and positive ones at follow-up. First-wave personality models were not significant overall, and only 11 of 29 returned, so the sign change may reflect a different respondent mix. |
| Hospital ethnography, three departments (Lebovitz et al., 2022) | 40 radiologists | Observed judgment work | Chest radiologists investigated AI marks using other views and evidence; breast and bone-age teams rarely incorporated the output. Describes what these departments did, not why the specialties differ. |
| Web experiment, fixed advice (Küper et al., 2025) | 223 dermatologists | Revisions of an initial answer, scored from decisions | Trust propensity and reported trust tracked reliance; more medical experience tracked lower reliance; need for cognition had no significant association. Trust and reliance were measured, not manipulated, and the paths are reported without uncertainty here. |
| Sepsis vignette experiment (Ackerhans et al., 2025) | 292 (278 medical students, 8 physicians, 6 nursing professionals) | Trust and perceived identity threat in a hypothetical system | Explanation raised trust (β = .508) and had a positive direct path to identity threat (β = .351); advice detail raised trust (β = .262); a required signature raised threat (β = .339). A separate test found no clear overall effect on threat (β = .065, *p* = .43), so the direct path should not be read as the total effect. |
| Two experiments with experienced auditors (Peecher et al., 2026) | 127 and 37 participants | Weight given to identical advice | After reflecting on a weakness, auditors moved 71% of the way toward advice described as less AI-dependent versus 40% when it was described as more AI-dependent; after a strength, 69% versus 67%. Interaction borderline on a one-tailed test. |
| Assigned health dialogues, preprint (Rządeczka et al., 2026) | 99 university students | Credibility ratings of AI-generated content | Higher humility correlated with lower credibility ratings in both pseudoscientific conditions. Evaluations of content, not tracked use. |

The denominators matter. The German estimates describe activity among people who had already visited. The sepsis coefficients describe responses to a hypothetical system. The two arXiv studies are preprints. Pooling these numbers into an index of “AI readiness” would give unlike measurements the appearance of a common scale. (Kacperski et al., 2025; Wittig et al., 2026; Ackerhans et al., 2025; Rządeczka et al., 2026)

## What changes inside a profession?

**Software engineering.** A developer who enjoys using a coding assistant on a personal project may still object to deploying it on a client repository. Wittig and colleagues measured reported experience in each setting. Their first-wave personality models for private experience and negative workplace experience were not significant overall, and only 11 developers returned. For a pilot, let the same engineer try the tool on two authorized tasks, such as generating test fixtures and reviewing a change to billing logic. Ask which output they can verify, how long verification takes, and where they would use it again. (Wittig et al., 2026)

**Clinical work.** In Küper and colleagues’ study, dermatologists answered each case, then saw fixed AI advice and could revise. Two counts come out of that design, and they use opposite success criteria. Where the advice was correct and the clinician’s first answer was wrong, clinicians switched in **139 of 1,384** such disagreements. Where the clinician’s first answer was correct and the advice was wrong, they kept their answer in **487 of 569** cases. The first is a correction rate over wrong initial answers; the second is a retention rate over correct initial answers. They cannot be subtracted from one another, and neither on its own shows that clinicians followed correct advice more often than incorrect advice. That comparison needs the full table of initial answer, advice correctness, and final answer, and the paper’s own analysis reports stronger reliance on correct advice than on incorrect advice. What the two counts do show is that raising acceptance moves both risks at once: more genuine errors corrected, and more wrong advice adopted. In the sepsis vignette, explanations increased trust. The authors found opposing paths between explanation and identity threat, and a separate test found no clear overall effect on threat (β = .065, *p* = .43). Requiring a signature did increase perceived threat. A signature can assign responsibility. Time, evidence, and the authority to challenge a recommendation make it possible to exercise that responsibility. (Küper et al., 2025; Ackerhans et al., 2025)

**Audit and law.** Auditors evaluating a client's discount rate received the same advice from a valuation specialist. After writing about their weakest skill, they moved an average of 71% of the way toward the advice when told the specialist relied less on AI, versus 40% when told the specialist relied more on it. After writing about their strongest skill, the figures were 69% and 67%. The weight here is how far the review moved from the auditor’s own estimate toward the advice. The first experiment’s interaction was borderline on a one-tailed test, and it is reported that way, so treat the shift as suggestive rather than established. How much this matters in everyday audits remains uncertain. (Peecher et al., 2026)

Concern about loss of expertise also has a testable interpretation. In a Thomson Reuters survey spanning law, audit, tax, and related fields, 48% of respondents across those professions reported concern about the development of independent judgment. That is a cross-profession signal from one survey, not a lawyer-specific rate. A three-month randomized trial with 133 practicing patent lawyers, reported as an NBER working paper, tested later performance without AI. Access improved assisted drafting. The average benefit on a later unaided review task was larger for senior lawyers; a subgroup benefit within seniors does not establish a senior–junior difference. A firm concerned about junior learning can measure unaided review after deployment. Licenses and time savings cannot answer that question. (Thomson Reuters Institute, 2026; Autor et al., 2026)

## Practical Takeaways

These are practices to test, not a validated package: no study here compares them against a control.

1. **Find a recurring task and make the first trial inexpensive.** Ask a respected practitioner and a colleague with reservations to bring one task each. Use approved material and a known answer. Let each participant drive, recover from one error, and decide whether to use the tool on the next eligible case. Offer each participant a turn at the controls. (Angrisani et al., 2026; Lan et al., 2026; Cao et al., 2026)
2. **Put verification where the decision happens.** Link a code suggestion to a runnable test, a research extraction to its source passage, or a diagnostic flag to the underlying image. Let the reviewer edit, reject, and record why. Keep required approvals and give the signer enough information and time to disagree. Measure the time spent checking an answer as part of its cost. (Lebovitz et al., 2022; Ackerhans et al., 2025; Dietvorst et al., 2018)
3. **Give specialists ownership of the failure cases.** Ask the team which errors only an experienced colleague would spot. Have those colleagues build a small challenge set and adjudicate disputed outputs. Share one example where the AI corrected the expert and one where the expert caught the AI. Ask specialists whether having a say in which outputs pass addresses their concerns about losing a role in the decision. (Küper et al., 2025; Peecher et al., 2026)
4. **Measure benefit and harm together.** Track voluntary trial among eligible users, return among people with another eligible task, correct advice accepted on initial disagreement, and wrong advice rejected on initial disagreement. Review a sample against an independent answer key. Include review time, rework, and the baseline unaided result. Invite anonymous descriptions of gaps in the approved workflow, without names or client material. Local outcome data can test whether a rollout earns its cost. (Küper et al., 2025; Thomson Reuters Institute, 2026)

## A Proposed Code-Review Pilot

**Question.** Does need for cognition predict voluntary return to an AI code reviewer after a developer has tried it? The German study supplies the rationale, but personal web browsing and professional code review are different activities. Prespecify return as the primary outcome. Treat first trial and appropriate reliance as separate secondary outcomes. (Kacperski et al., 2025; Küper et al., 2025)

**Recruitment.** Aim for 60 practicing developers from general engineering communities, including occasional AI users and nonusers. Eligibility is a current role that includes code review at least weekly and individual consent to the linked protocol; duplicate sign-ups are merged by hashed email before any task is issued. Recruitment runs over a three-week window, with one invitation and one reminder 48 hours later. Payment is fixed for the day-one task and does not depend on revealing advice. Five people outside the analysis run the dry run; after it, the diffs, prompts, advice texts, and test keys are frozen for the main run. (Lins de Holanda Coelho et al., 2020)

**Measures.** Record prior AI use, Python familiarity, and the validated six-item Need for Cognition Scale (NCS-6). Reverse-score negatively keyed items; standardize complete six-item means using the mean and SD among all recruits with complete scores; if a subgroup has zero score variance, report raw scores instead of a standardized slope. (Lins de Holanda Coelho et al., 2020)

**Data handling.** Contact details sit in a separate key held by the operator; analytic records carry a hashed ID only. Linked records are visible to the operator alone, cells smaller than five are suppressed in anything reported, rows are deleted 12 months after the last contact, and withdrawal removes unanalyzed records on request. Before consent, participants are told that the advice is fixed and sometimes wrong, and the debrief shows the test keys and the purpose of the deception.

| When | What participants do | What to record |
| --- | --- | --- |
| Day 1, optional trial | Review a diff unaided and lock that answer, then choose whether to reveal a fixed AI suggestion and submit a final answer. The test key is never visible before scoring. | Reveals / participants offered the tool. |
| Day 7, optional return | Send everyone the same 48-hour invitation to a comparable review. Offer an optional question about skipping. | Primary: logged reveals within 48 hours / triers with delivered invitations and observable outcomes. Exclude and tally withdrawals, failed deliveries, and missing logs separately from nonattendance. The attendee-only rate is descriptive. |
| After the day-seven choice, short calibration task | For four new binary code-review decisions, commit to an answer, see fixed advice, then answer again. Assign balanced case/advice variants by a recorded random schedule and report how many invitees completed the task. | On initial disagreements, record corrections when the AI was right and decisions to keep a correct answer when it was wrong. Report both eligible counts and analyze the four decisions per participant as paired counts of successes and opportunities for each rate. |

**Who enters the return estimate?** Anyone who never revealed advice on day one, or who was never validly invited back, sits outside the estimate. Both a closed window and an opened-but-unrevealed session count as no return.

```mermaid
%%{init: {"theme":"base","themeVariables":{"edgeLabelBackground":"#0b1220","lineColor":"#7c3aed"},"flowchart":{"nodeSpacing":20,"rankSpacing":30}}}%%
flowchart TB
    O["Offered review"] -->|revealed| T["Tried"]
    O -->|not revealed| X["Not in estimate"]
    T -->|invited| I["Eligible triers"]
    T -->|no invite| X
    I -->|attended| A["Attended"]
    I -->|did not attend| N["No return"]
    A -->|revealed| R["Return: numerator"]
    A -->|did not reveal| D["No return"]
    classDef default fill:#0b1220,stroke:#7c3aed,color:#e2e8f0
    linkStyle default color:#e2e8f0
```

**How to score a disagreement** (binary pilot decisions). Each branch carries its own denominator; agreement leaves both empty. Applying the same logic to a published clinical task requires that task’s outcome definitions.

```mermaid
%%{init: {"theme":"base","themeVariables":{"edgeLabelBackground":"#0b1220","lineColor":"#7c3aed"},"flowchart":{"nodeSpacing":18,"rankSpacing":26,"wrappingWidth":120}}}%%
flowchart TD
    P["Locked answer + advice"] -->|agree| X["Excluded"]
    P -->|key favors AI| C["Correction eligible"]
    P -->|key favors reviewer| H["Rejection eligible"]
    C -->|switch| Y["Corrected"]
    C -->|keep| E["Error retained"]
    H -->|keep| K["Correct retained"]
    H -->|switch| W["Error introduced"]
    classDef default fill:#0b1220,stroke:#7c3aed,color:#e2e8f0
    linkStyle default color:#e2e8f0
```

**Analysis and decision.** Preregister one participant-level logistic regression of voluntary return on standardized NCS-6 among eligible invited triers with complete scores. Report the odds ratio per standard deviation with a profile-likelihood interval, and the estimated absolute difference in return probability at the mean and one standard deviation above it. Before recruitment, set a minimum of ten returners and ten nonreturners with complete scores; below either threshold, or if the model shows separation or fails to converge, report counts only, with a binomial interval for the return rate. The calibration rates are prespecified as corrections over all eligible disagreements where the advice was right, and correct rejections over all eligible disagreements where the reviewer was right, reported with participant and case counts; the four decisions per participant are dependent, so intervals are clustered by participant, and any rate with an empty denominator is reported as undefined rather than as zero. Show attrition, prior use, and raw counts. Selection into the group of triers limits interpretation. With 60 recruits, the pilot is best suited to estimating feasibility and the range of plausible effects.

If need for cognition predicts return while error detection is poor, the next experiment should change how reviewers verify the suggestion. If return is rare and respondents cite setup or an unrepresentative task, fix that obstacle before studying personality again. A result from this sample can guide a second pilot. It cannot justify ranking engineers.

## Limitations and conclusion

These studies span different eras of AI, labor markets, and costs of error. Private-device tracking misses workplace use. People who volunteer for an AI study may have unusual access or interest. Cross-sectional surveys cannot determine whether confidence led to use or successful use created confidence. Experiments that manipulate an explanation, signature, or reflection exercise can identify an effect of that intervention in its setting. They do not establish a causal effect of a measured personality trait. (Angrisani et al., 2026; Kacperski et al., 2025; Cao et al., 2026; Ackerhans et al., 2025; Peecher et al., 2026)

There is no defensible percentage of “adoption explained by personality” across these papers. An adjusted probability difference, a correlation with perceived usefulness, and a model’s total variance explained answer different questions. Access, workload, peer norms, confidentiality, task fit, and verification costs can each change the decision facing the same professional. Use the research to tailor support. Personality screening for hiring, licensing, or access has no evidentiary basis here. (Angrisani et al., 2026; de Winter et al., 2024; Cao et al., 2026; Lebovitz et al., 2022)

For the next rollout review, bring evidence of who chose to try the tool, who chose it again when the task recurred, and what happened when expert and model disagreed. If a specialist rejects a suggestion, ask to see the case. (Lebovitz et al., 2022; Küper et al., 2025)

## Positioning Note

This selective synthesis draws on 15 sources across four disciplines for people running AI rollouts and forward-deployed engineers. It offers neither a systematic review nor a recommendation for personality testing. Trial needs evidence about everyone offered a tool, voluntary return needs observations of triers with another opportunity, and decision quality needs answers checked against a key.

## References

1. [Angrisani et al. (2026). Gaps in large language model awareness, usage, and perceptions in the United States. *PNAS Nexus*](https://doi.org/10.1093/pnasnexus/pgag007). “Internet skills remain a strong predictor of LLM usage”.
2. [Kacperski et al. (2025). Characteristics of ChatGPT users from Germany. *PLOS ONE*](https://doi.org/10.1371/journal.pone.0309047). “number of weeks that included visits to ChatGPT”.
3. [de Winter, Dodou & Eisma (2024). Personality and acceptance as predictors of ChatGPT use. *Discover Psychology*](https://doi.org/10.1007/s44202-024-00161-2).
4. [Lan et al. (2026). Configurational effects of personal innovativeness, self-efficacy, and perceived risk on AI adoption in media students. *Scientific Reports*](https://doi.org/10.1038/s41598-026-36538-7).
5. [Cao Kai, Wang Ping & Jiang Xiaomin (2026). AI anxiety and adoption intention in higher education based on an extended TAM-UTAUT and PLS-SEM analysis. *Scientific Reports*](https://doi.org/10.1038/s41598-026-35823-9). “effort expectancy and social influence are the factors driving adoption intention”.
6. [Wittig, Mailach & Siegmund (2026). How Developer Personality Shapes the Use of AI Coding Assistants. *arXiv preprint*](https://arxiv.org/abs/2611.21240). “Higher Extraversion was associated with more positive private-use experiences in both waves”.
7. [Lebovitz, Lifshitz-Assaf & Levina (2022). To Engage or Not to Engage with AI for Critical Judgments. *Organization Science*](https://doi.org/10.1287/orsc.2021.1549).
8. [Küper et al. (2025). Psychological Factors Influencing Appropriate Reliance on AI-enabled Clinical Decision Support Systems. *Journal of Medical Internet Research*](https://doi.org/10.2196/58660). “Reliance on AI was stronger for correct advice than for incorrect advice”.
9. [Ackerhans et al. (2025). Perceived Trust and Professional Identity Threat in AI-Based Clinical Decision Support Systems. *JMIR Formative Research*](https://doi.org/10.2196/64266). “explainable AI and individual accountability of the system directly exacerbate threat perceptions”.
10. [Peecher et al. (2026). Coping With Changing Skill Requirements. *Contemporary Accounting Research*](https://doi.org/10.1111/1911-3846.70040). “self-affirmation mitigates this undesirable effect”.
11. [Rządeczka et al. (2026). Intellectual Humility as a Cognitive Filter for AI-Generated Health Misinformation. *arXiv preprint*](https://arxiv.org/abs/2606.03377). “IH did not predict source attribution accuracy”.
12. [Dietvorst, Simmons & Massey (2018). Overcoming Algorithm Aversion. *Management Science*](https://doi.org/10.1287/mnsc.2016.2643).
13. [Thomson Reuters Institute (2026). *Future of Professionals Report 2026*. Cross-profession industry survey](https://www.thomsonreuters.com/en/institute/future-of-professionals-2026/report).
14. [Autor et al. (2026). Does AI Assistance Enhance or Erode Expertise? *NBER Working Paper 35720*](https://doi.org/10.3386/w35720).
15. [Lins de Holanda Coelho, Hanel & Wolf (2020). The Very Efficient Assessment of Need for Cognition. *Assessment*](https://doi.org/10.1177/1073191118793208).

## Status & Scope

This personal lab write-up used AI assistance in drafting and editorial review. The literature sample is selective. Differences in countries, populations, and study designs preclude a pooled estimate here. The proposed pilot has yet to run. Its numbers are design parameters.
