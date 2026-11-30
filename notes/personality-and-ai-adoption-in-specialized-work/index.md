---
title: "Who Tries AI, Who Comes Back, and When Experts Trust It"
slug: personality-and-ai-adoption-in-specialized-work
description: "Evidence on openness, curiosity, trust, and professional identity across AI trial, repeat use, and expert decisions, with a field guide and a proposed code-review study."
author: Max
site: rmax.ai
section: notes
type: technical note
status: draft
date: 2026-11-30
updated: 2026-11-30
tags:
  - AI adoption
  - human factors
  - professional judgment
  - forward-deployed engineering
  - AI evaluation
reading_time: "11–13 min read"
canonical_url: https://rmax.ai/notes/personality-and-ai-adoption-in-specialized-work/
license: CC BY 4.0
---

# Who Tries AI, Who Comes Back, and When Experts Trust It

> **Abstract.** Personality helps explain who explores AI. It gives much less guidance about when an expert will act on a particular answer. In a U.S. panel, openness was associated with having tried a large language model, while its association with frequent use was inconclusive. Enjoying effortful thinking predicted repeat activity among German ChatGPT visitors, yet the same trait had no detectable association with dermatologists’ reliance on diagnostic advice. Teams introducing AI should measure trial, voluntary return, and decision quality separately, and give specialists the evidence and authority to challenge a recommendation. [【1】][s1] [【2】][s2] [【8】][s8]

A chest radiologist saw three places on a CT scan that the AI had marked as possible nodules. He had flagged none of them on his first read. He inspected each location on the CT images, added two findings to his assessment, and overruled the third. A dashboard could record one active user or two accepted suggestions. Those counts miss the work that mattered. The radiologist could investigate each disagreement. [【7】][s7]

## Which traits favor trying or returning?

**Openness to experience.** In the U.S. panel, people at or above the median for openness were 4.2 percentage points more likely to report ever using an LLM, after adjustment in the pooled two-wave analysis. Among people who had never used one at baseline, openness did not significantly predict who started by the next wave. The study measured broad openness. It cannot attribute the gap specifically to its Intellect or ideas facet. In the same model, the ever-use gap for internet skills was 10.5 points, and those skills also predicted later uptake. [【1】][s1]

**Need for cognition** means enjoying the work of thinking something through. In eleven months of German browsing records, higher scores went with more visits and more distinct weeks of ChatGPT use among people who had visited at least once. The researchers also found more repeat activity among people who regularly used writing skills. That measure described how often people wrote. It did not test writing ability, and the estimate for giving presentations was inconclusive. One explanation worth testing is that people return when their work regularly presents a question the tool can help them pursue. [【2】][s2]

**Personal innovativeness, self-efficacy, and trust** answer different questions. Do I like trying unfamiliar technology? Do I think I can use *this* tool competently? Do I expect its answer to be dependable? These are dispositions and learned beliefs, with no implication that they are innate. In a survey of media students, innovativeness and AI self-efficacy both tracked perceived usefulness and ease of use. In de Winter and colleagues’ first general-user survey, perceived effectiveness correlated with reported ChatGPT frequency at *r* = .57, concerns at *r* = −.36, and general trust in machines at *r* = .22. Tool-specific beliefs can be more informative than a broad disposition, although successful use can itself build those beliefs. [【3】][s3] [【4】][s4]

**Intellectual humility** concerns how readily someone recognizes limits to their own knowledge. In a preprint, students with higher humility scores gave less credit to pseudoscientific AI-generated health dialogues. The authors found no clear relationship for the scientifically accurate dialogue or for identifying AI as the author. This is evidence about evaluating a claim. An intellectually humble professional can take a system seriously, check its work, and conclude that its answer is wrong. [【11】][s11]

## What can slow adoption?

**Ask what someone is anxious about.** In a survey of faculty and students in China, fear of job displacement went with lower expectations of AI performance and ease of use. Worry about being left behind by knowledgeable peers went with *higher* perceived ease and stronger intention to use AI. Self-efficacy changed specific relationships between anxiety about learning AI and expectations about performance and social influence. An anxious colleague may want more practice, may expect an adverse employment decision, or may be under pressure to look fluent. Each calls for a different conversation. [【5】][s5]

**Risk aversion, need for closure, and a preference for control are distinct.** A person may dislike uncertainty and still adopt AI quickly if it makes uncertainty easier to investigate. A person comfortable with ambiguity may decline a system with an unacceptable cost of error. In forecasting experiments, allowing even a small adjustment to an imperfect algorithm’s forecast increased willingness to use it. The researchers varied how much control the interface gave participants. These studies do not establish a general workplace adoption penalty for people high in need for closure, orderliness, or risk aversion. [【1】][s1] [【8】][s8] [【12】][s12]

**Conscientiousness and negative emotionality have limited predictive value here.** The large U.S. study found no significant adjusted association between conscientiousness or neuroticism and frequent use. Extraversion and agreeableness also failed to predict frequency there. Low openness described a group with a lower probability of having tried an LLM. Assigning an individual colleague a motive from that population difference would outrun the evidence. [【1】][s1]

**Professional accountability can make reluctance rational.** A lawyer may decline to send privileged material to a service whose data handling the firm cannot verify. A scientist may decline to use an extraction tool that omits the passage behind each result. Ask what evidence or change would make the task acceptable. A permission problem needs a policy decision. A disputed accuracy claim can be tested on agreed cases. A person’s initial refusal alone reveals little about how willing they are to update their beliefs.

## Evidence by outcome

| Study and population | Factor | What the researchers measured and found |
| --- | --- | --- |
| U.S. probability panel, 12,224 completed at least one wave [【1】][s1] | Broad openness | Adjusted ever-use gap of **+4.2 percentage points**. Neither frequent use among users nor later uptake among baseline nonusers was significantly associated with openness. |
| German tracking study, 1,367 matched panelists, 161 visitors [【2】][s2] | Need for cognition | Per standard deviation, **1.40× as many visits** (95% CI 1.10–1.79) and **1.18× as many active weeks** (1.00–1.40) among visitors. The trait was not selected for the first-visit model. |
| Chinese media students, 588 [【4】][s4] | Innovativeness and AI self-efficacy | Both were associated with perceived ease and usefulness. The endpoint was intention to use AI. |
| Faculty and students at three Chinese universities, 407 [【5】][s5] | Anxiety about social exclusion | Worry about falling behind peers was associated with stronger stated intention (β = .226). Confidence moderated some learning-anxiety relationships. |
| Developers, 29 initially and 11 at one year [【6】][s6] | Extraversion and agreeableness | Extraversion tracked positive private coding experiences in both waves. Agreeableness tracked negative workplace experiences initially and positive ones at follow-up. Exploratory preprint. |
| Hospital ethnography, 40 radiologists across three departments [【7】][s7] | Ability to check discrepant findings | Chest radiologists investigated AI marks using other views and evidence. Breast and bone-age teams rarely incorporated the output into their judgments. |
| Web experiment, 223 dermatologists [【8】][s8] | Trust propensity and experience | People more inclined to trust technology reported more trust in this system, which in turn tracked reliance. More medical experience tracked lower reliance. Need for cognition had no significant association with reliance. |
| Sepsis vignette, 292 participants, including 278 medical students and eight physicians [【9】][s9] | Explanation, integration, and signature | Explanation raised trust (β = .508) and had a positive direct effect on perceived identity threat (β = .351). Detailed treatment advice raised trust (β = .262). A required signature increased threat (β = .339). |
| Experienced auditors, experiments with 127 and 37 participants [【10】][s10] | Reflection on professional strengths or weaknesses | Auditors gave less weight to identical advice described as more AI-dependent after reflecting on a weakness. Reflecting on a strength narrowed the difference. |
| University students, 99, assigned one of three health dialogues [【11】][s11] | Intellectual humility | Higher humility correlated with lower credibility ratings in both pseudoscientific conditions. The study measured evaluation of content and did not track AI use. |

The denominators matter. The German estimates describe return visits *conditional on having visited*. The sepsis coefficients describe responses to a hypothetical system. The two arXiv studies are preprints. Pooling these numbers into an index of “AI readiness” would give unlike measurements the appearance of a common scale. [【2】][s2] [【6】][s6] [【9】][s9] [【11】][s11]

## What changes inside a profession?

**Software engineering.** A developer who enjoys using a coding assistant on a personal project may still object to deploying it on a client repository. Wittig and colleagues measured reported experience in each setting. Their first-wave personality models for private experience and negative workplace experience were not significant overall, and only 11 developers returned. For a pilot, let the same engineer try the tool on two authorized tasks, such as generating test fixtures and reviewing a change to billing logic. Ask which output they can verify, how long verification takes, and where they would use it again. [【6】][s6]

**Clinical work.** In Petersen and colleagues’ study, dermatologists corrected an initially wrong answer after seeing correct AI advice in **139 of 1,384** such disagreements. When their initial answer was correct and the AI was wrong, they held onto the correct answer in **487 of 569** cases. A blanket push to accept more suggestions could improve the first rate and damage the second. In the sepsis vignette, explanations increased trust. The authors found opposing paths between explanation and identity threat, and a separate test found no clear overall effect on threat (β = .065, *p* = .43). Requiring a signature did increase perceived threat. A signature can assign responsibility. Time, evidence, and the authority to challenge a recommendation make it possible to exercise that responsibility. [【8】][s8] [【9】][s9]

**Audit and law.** Auditors evaluating a client's discount rate received the same advice from a valuation specialist. After writing about their weakest skill, they moved an average of 71% of the way toward the advice when told the specialist relied less on AI, versus 40% when told the specialist relied more on it. After writing about their strongest skill, the figures were 69% and 67%. The first experiment’s interaction was borderline on a one-tailed test. Calling attention to different skills changed how auditors weighted the very same advice. How much this matters in everyday audits remains uncertain. [【10】][s10]

Concern about loss of expertise also has a testable interpretation. In a Thomson Reuters survey spanning law, audit, tax, and related fields, 48% of respondents worried about the development of independent judgment. A three-month randomized trial with 133 practicing patent lawyers actually tested later performance without AI. Access improved assisted drafting, while the average benefit on a later unaided review task was concentrated among senior lawyers. A firm concerned about junior learning can measure unaided review after deployment. Licenses and time savings cannot answer that question. [【13】][s13] [【14】][s14]

## Four moves for AI champions and forward-deployed engineers

1. **Find a recurring task and make the first trial inexpensive.** Ask a respected practitioner and a colleague with reservations to bring one task each. Use approved material and a known answer. Let each participant drive, recover from one error, and decide whether to use the tool on the next eligible case. This builds specific experience and gives quieter participants the same opportunity to try it. [【1】][s1] [【4】][s4] [【5】][s5]
2. **Put verification where the decision happens.** Link a code suggestion to a runnable test, a research extraction to its source passage, or a diagnostic flag to the underlying image. Let the reviewer edit, reject, and record why. Keep required approvals and give the signer enough information and time to disagree. Measure the time spent checking an answer as part of its cost. [【7】][s7] [【9】][s9] [【12】][s12]
3. **Give specialists ownership of the failure cases.** Ask the team which errors only an experienced colleague would spot. Have those colleagues build a small challenge set and adjudicate disputed outputs. Share one example where the AI corrected the expert and one where the expert caught the AI. Giving expertise a consequential role is a more credible response to identity concerns than promising everyone will be more productive. [【8】][s8] [【10】][s10]
4. **Measure benefit and harm together.** Track voluntary trial among eligible users, return among people with another eligible task, correct advice accepted on initial disagreement, and wrong advice rejected on initial disagreement. Review a sample against an independent answer key. Include review time, rework, and the baseline unaided result. Ask privately where people use unapproved tools and what the approved workflow lacks. A named strategy correlated with better *reported* value in the Thomson Reuters survey. Local outcome data can test whether a rollout earns its cost. [【8】][s8] [【13】][s13]

## A solo rMax.ai experiment

**Question.** Does need for cognition predict voluntary return to an AI code reviewer after a developer has tried it? The German study supplies the rationale, but personal web browsing and professional code review are different activities. Prespecify return as the primary outcome. Treat first trial and appropriate reliance as separate secondary outcomes. [【2】][s2] [【8】][s8]

**Protocol.** Aim for 60 practicing developers from general engineering communities, including occasional AI users and nonusers. Ask for consent to link their survey and task choices. One engineer can run this asynchronously over three weeks, with a small web form, fixed AI suggestions, and synthetic Python diffs whose behavior is settled by executable tests. Pilot with five people outside the analysis. Record prior AI use, Python familiarity, and the validated six-item Need for Cognition Scale (NCS-6). Use pseudonymous IDs and report groups. [【15】][s15]

| When | What participants do | What to record |
| --- | --- | --- |
| Day 1, optional trial | Review a diff unaided, then choose whether to reveal a fixed AI suggestion and submit a final answer. | Reveals / participants offered the tool. |
| Day 7, optional return | Give everyone the same 48-hour invitation to a comparable review with the same optional assistant. Offer a one-question reason for skipping the task or the tool. | Among day-one triers invited again, the fraction who reveal the new suggestion. Count nonattendance as no observed return. Report nonattendance, active declines, and the reveal rate among attendees separately. |
| After the day-seven choice, short calibration task | For four new binary code-review decisions, commit to an answer, see fixed advice, then answer again. Counterbalance which cases receive correct and incorrect advice across participants. Debrief and show the tests. | On initial disagreements, record corrections when the AI was right and decisions to keep a correct answer when it was wrong. Report both eligible counts. |

**Analysis and decision.** Preregister one participant-level logistic regression of voluntary return on standardized NCS-6 among initial triers. Report the odds ratio per standard deviation, its 95% interval, and the estimated absolute difference in return probability at the mean and one standard deviation above it. Show attrition, prior use, and raw counts. If too few people try or return, report the counts and intervals and leave the slope unestimated. Selection into the group of triers limits interpretation. With 60 recruits, the pilot is best suited to estimating feasibility and the range of plausible effects.

If need for cognition predicts return while error detection is poor, the next experiment should change how reviewers verify the suggestion. If return is rare and respondents cite setup or an unrepresentative task, fix that obstacle before studying personality again. A result from this sample can guide a second pilot. It cannot justify ranking engineers.

## Limitations and conclusion

These studies span different eras of AI, labor markets, and costs of error. Private-device tracking misses workplace use. People who volunteer for an AI study may have unusual access or interest. Cross-sectional surveys cannot determine whether confidence led to use or successful use created confidence. Experiments that manipulate an explanation, signature, or reflection exercise can identify an effect of that intervention in its setting. They do not establish a causal effect of a measured personality trait. [【1】][s1] [【2】][s2] [【5】][s5] [【9】][s9] [【10】][s10]

There is no defensible percentage of “adoption explained by personality” across these papers. An adjusted probability difference, a correlation with perceived usefulness, and a model’s total variance explained answer different questions. Access, workload, peer norms, confidentiality, task fit, and verification costs can each change the decision facing the same professional. Use the research to tailor support. Personality screening for hiring, licensing, or access has no evidentiary basis here. [【1】][s1] [【3】][s3] [【5】][s5] [【7】][s7]

For the next rollout review, bring evidence of who chose to try the tool, who chose it again when the task recurred, and what happened when expert and model disagreed. If a specialist rejects a suggestion, ask to see the case. The reason for that rejection may be the most valuable thing the pilot produced. [【7】][s7] [【8】][s8]

## References

1. [Angrisani et al. (2026). Gaps in large language model awareness, usage, and perceptions in the United States. *PNAS Nexus*](https://doi.org/10.1093/pnasnexus/pgag007). “Internet skills remain a strong predictor of LLM usage”.
2. [Kacperski et al. (2025). Characteristics of ChatGPT users from Germany. *PLOS ONE*](https://doi.org/10.1371/journal.pone.0309047). “number of weeks that included visits to ChatGPT”.
3. [de Winter, Dodou & Eisma (2024). Personality and acceptance as predictors of ChatGPT use. *Discover Psychology*](https://doi.org/10.1007/s44202-024-00161-2).
4. [Lan et al. (2026). Configurational effects of personal innovativeness, self-efficacy, and perceived risk on AI adoption in media students. *Scientific Reports*](https://doi.org/10.1038/s41598-026-36538-7).
5. [Cao Kai, Wang Ping & Jiang Xiaomin (2026). AI anxiety and adoption intention in higher education based on an extended TAM-UTAUT and PLS-SEM analysis. *Scientific Reports*](https://doi.org/10.1038/s41598-026-35823-9). “effort expectancy and social influence are the factors driving adoption intention”.
6. [Wittig, Mailach & Siegmund (2026). How Developer Personality Shapes the Use of AI Coding Assistants. *arXiv preprint*](https://arxiv.org/abs/2611.21240). “Higher Extraversion was associated with more positive private-use experiences in both waves”.
7. [Lebovitz, Lifshitz-Assaf & Levina (2022). To Engage or Not to Engage with AI for Critical Judgments. *Organization Science*](https://doi.org/10.1287/orsc.2021.1549).
8. [Petersen et al. (2025). Psychological Factors Influencing Appropriate Reliance on AI-enabled Clinical Decision Support Systems. *Journal of Medical Internet Research*](https://doi.org/10.2196/58660). “Reliance on AI was stronger for correct advice than for incorrect advice”.
9. [Ackerhans et al. (2025). Perceived Trust and Professional Identity Threat in AI-Based Clinical Decision Support Systems. *JMIR Formative Research*](https://doi.org/10.2196/64266). “explainable AI and individual accountability of the system directly exacerbate threat perceptions”.
10. [Peecher et al. (2026). Coping With Changing Skill Requirements. *Contemporary Accounting Research*](https://doi.org/10.1111/1911-3846.70040). “self-affirmation mitigates this undesirable effect”.
11. [Rządeczka et al. (2026). Intellectual Humility as a Cognitive Filter for AI-Generated Health Misinformation. *arXiv preprint*](https://arxiv.org/abs/2606.03377). “IH did not predict source attribution accuracy”.
12. [Dietvorst, Simmons & Massey (2018). Overcoming Algorithm Aversion. *Management Science*](https://doi.org/10.1287/mnsc.2016.2643).
13. [Thomson Reuters Institute (2026). *Future of Professionals Report 2026*. Cross-profession industry survey](https://www.thomsonreuters.com/en/institute/future-of-professionals-2026/report).
14. [Autor et al. (2026). Does AI Assistance Enhance or Erode Expertise? *NBER Working Paper 35720*](https://doi.org/10.3386/w35720).
15. [Lins de Holanda Coelho, Hanel & Wolf (2020). The Very Efficient Assessment of Need for Cognition. *Assessment*](https://doi.org/10.1177/1073191118793208).
16. [Feynman (1974). Cargo Cult Science. *Engineering and Science*, Caltech commencement address](https://calteches.library.caltech.edu/3043/).

[s1]: https://doi.org/10.1093/pnasnexus/pgag007
[s2]: https://doi.org/10.1371/journal.pone.0309047
[s3]: https://doi.org/10.1007/s44202-024-00161-2
[s4]: https://doi.org/10.1038/s41598-026-36538-7
[s5]: https://doi.org/10.1038/s41598-026-35823-9
[s6]: https://arxiv.org/abs/2611.21240
[s7]: https://doi.org/10.1287/orsc.2021.1549
[s8]: https://doi.org/10.2196/58660
[s9]: https://doi.org/10.2196/64266
[s10]: https://doi.org/10.1111/1911-3846.70040
[s11]: https://arxiv.org/abs/2606.03377
[s12]: https://doi.org/10.1287/mnsc.2016.2643
[s13]: https://www.thomsonreuters.com/en/institute/future-of-professionals-2026/report
[s14]: https://doi.org/10.3386/w35720
[s15]: https://doi.org/10.1177/1073191118793208
[s16]: https://calteches.library.caltech.edu/3043/

> “The first principle is that you must not fool yourself—and you are the easiest person to fool.” — Richard Feynman, *Cargo Cult Science* [【16】][s16]
