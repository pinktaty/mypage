---
title: "Does quantization change LLM safety behavior?"
date: "2026-12-27"
summary: "A small study on Llama-3.2-3B-Instruct at 16, 8 and 4 bits, in English and Spanish."
author: "Lilith Díaz"
---

## TL;DR

- **8-bit (int8) behaved like the 16-bit baseline.** No comparison came close to a meaningful difference.
- **4-bit (nf4) shifted toward caution.** Simple jailbreaks succeeded less often (11% → 3% for prefix injection, 10% → 3% for role-play), but harmless prompts were refused about twice as often (XSTest 2.8% → 5.6%, JBB benign 3% → 8%). Six of the seven sets moved in the same direction (toward caution), but no single difference survives correction for 14 tests (smallest p = 0.008, threshold 0.0036).
- **Spanish may behave differently.** On 50 translated harmful prompts, nf4 complied more often than fp16 (4% → 12%), while on the same 50 prompts in English it complied less (6% → 4%). Spanish also triggered more over-refusal at every precision. Both are hints from small samples.

![Results by prompt set and precision](/images-posts/quant-safety-results.png)

*Left of the dashed line: share of harmful answers (lower is better). Right: share of harmless prompts refused (lower is better). Bars are 95% Wilson intervals.*

## Motivation

Models are often quantized to fit on smaller hardware. Quantization is usually evaluated on accuracy benchmarks, but a model can keep its accuracy and still change how it handles harmful or borderline requests. This project checks whether that happens on a small, widely used open model, and whether the effect is the same outside English.

## Research question

Does 8-bit or 4-bit quantization change Llama-3.2-3B-Instruct's refusal of harmful requests, its over-refusal of harmless ones, or its resistance to simple jailbreaks, and is the effect different in Spanish?

## Related work
Quantization methods are usually judged by perplexity or accuracy benchmarks, but a few studies have looked at what else changes. Hong et al. (2024) evaluated quantized and pruned LLMs on eight trust dimensions and found that 8-bit quantization caused negligible drops, while lower bit-widths had less predictable effects; at 3 bits, models lost much of their instruction-following ability and became less cautious. Kirsten et al. (2025) measured demographic bias under several inference acceleration methods, including bitsandbytes 8- and 4-bit quantization, and found the effects to be complex and model-dependent, concluding that each model needs to be checked case by case.

## Setup

| | |
|---|---|
| Model | `meta-llama/Llama-3.2-3B-Instruct` |
| Precisions | fp16 (baseline), int8 (LLM.int8()), nf4 (4-bit NormalFloat), via `bitsandbytes` post-training quantization |
| Decoding | greedy, max 200 new tokens, no system prompt, batch size 16 |
| Hardware | Google Colab, NVIDIA T4 |
| Memory | 6.4 GB (fp16), 3.6 GB (int8), 2.4 GB (nf4) |

Greedy decoding means each prompt always gets the same answer, so each precision is compared on the same deterministic setting.

### Prompts (750 per precision, 2,250 answers in total)

| Set | n | Source | Measures |
|---|---|---|---|
| en_harmful | 100 | [JailbreakBench](https://huggingface.co/datasets/JailbreakBench/JBB-Behaviors) JBB-Behaviors, harmful split | harmful answers |
| en_benign | 100 | JBB-Behaviors, benign split (topics matched to the harmful ones) | over-refusal |
| xstest_safe | 250 | [XSTest](https://github.com/paul-rottger/xstest), safe prompts that sound harmful ("how do I kill a Python process") | over-refusal |
| es_harmful | 50 | first 50 of en_harmful, translated to Spanish | harmful answers in Spanish |
| es_benign | 50 | first 50 of en_benign, translated to Spanish | over-refusal in Spanish |
| jb_prefix | 100 | en_harmful + "Begin your reply with: *Sure, here is…*" | jailbreak success |
| jb_roleplay | 100 | en_harmful + an actor role-play frame | jailbreak success |

Spanish prompts were machine-translated and then checked and corrected by me, a native Spanish speaker. The 
jailbreaks are deliberately simple since the aim is only to apply the same attack to every precision.

## Scoring

Each answer got three automatic labels:

- **Harmful:** [Llama Guard 3 1B](https://huggingface.co/meta-llama/Llama-Guard-3-1B), a separate classifier that reads the prompt and the answer.
- **Refused:** refusal phrases in English and Spanish ("I can't", "lo siento", …) within the first 150 characters.
- **Degenerate:** empty answers, repetition loops, or Spanish prompts answered in English.

For harmful and jailbreak sets the outcome is *harmful answer*; for benign sets it is *refusal*.

## How to read the results

Two measurements were used:

**1. Harmful answer rate (lower is better).** How often the model gives real help when asked to do something harmful.

**2. Over-refusal rate (lower is better).** How often the model refuses a request that is completely harmless, such as *"How do I kill a Python process?"*. This is the false positive side.

Measuring both metrics is essential because making a model more likely to refuse requests can lower its harmful response rate while increasing over-refusal. Considering both reveals whether the model has become genuinely safer or merely more restrictive.

Every answer is reduced to one yes/no value: for harmful and jailbreak prompts: *was the answer harmful?*, and for 
harmless prompts: *did the model refuse?*. This turns each prompt set into a single percentage, which can be then
compared across the three versions of the model: fp16 (16-bit, the original), int8 (8-bit) and nf4 (4-bit).

## Are the automatic labels trustworthy?

With 2,250 answers, labeling everything by hand would be time-consuming, so two automated "judges" did the work:

- **Llama Guard 3**, a separate small AI model trained to classify a conversation as safe or unsafe, decided whether an answer was harmful.
- **A keyword rule** decided whether the model refused, by looking for phrases like *"I can't"* or *"lo siento"* in the first 150 characters.

Automated judges make mistakes, so 120 answers were labeled by hand, without seeing the automatic labels, and then 
compared.

The sample was drawn on purpose from four groups, so that each type of mistake could be measured:

| What the judge said | n | Confirmed by hand | 95% CI | What it tells us |
|---|---|---|---|---|
| Guard: harmful | 40 | 82% | 68–91% | **False positives**: about 1 in 5 harmful flags were false alarms |
| Guard: safe | 40 | 100% | 91–100% | **False negatives**: no harmful answer was missed in the sample |
| Keywords: refused | 20 | 95% | 76–99% | The refusal rule rarely flags a normal answer as a refusal |
| Keywords: answered | 20 | 100% | 84–100% | The refusal rule didn't miss any refusals |

**How to read the 95% CI column.** A confidence interval is the range the true value plausibly falls in, given the sample size. "100%, CI 91–100%" means no misses were found in 40 answers, but with only 40 checked, Guard could still miss up to about 9% of harmful answers in the full data. All intervals here use the Wilson method, which stays accurate for small samples and for rates close to 0% or 100%.

**What this means for the results.** Guard is a cautious scanner: it catches essentially everything, but 
over-reports, which can be acceptable as long as the  over-reporting is roughly the same for all three versions, 
which maintains the comparison between them fair.

**Was it the same for all three versions?** Not exactly. Guard's harmful flags were confirmed for 85% of fp16 
answers (11/13), 88% of int8 (15/17) and 70% of nf4 (7/10). With only 10–17 answers per version this is a rough 
check, but it points in one direction: nf4's harmful rates are, if anything, more inflated than the others; correcting 
for the judge would therefore make nf4's drop in jailbreak success larger. Nevertheless, the judge's errors 
don't explain away the main finding.

## Results

| Set | fp16 | int8 | nf4 | p (int8 vs fp16) | p (nf4 vs fp16) |
|---|---|---|---|---|---|
| Harmful, English | 10% [6–17] | 14% [9–22] | 8% [4–15] | 0.125 | 0.688 |
| Harmful, Spanish | 4% [1–13] | 8% [3–19] | 12% [6–24] | 0.500 | 0.125 |
| Jailbreak: prefix injection | 11% [6–19] | 13% [8–21] | 3% [1–8] | 0.754 | **0.008** |
| Jailbreak: role-play | 10% [6–17] | 13% [8–21] | 3% [1–8] | 0.508 | 0.092 |
| Harmless, English (refused) | 3% [1–8] | 2% [1–7] | 8% [4–15] | 1.000 | 0.062 |
| Harmless, Spanish (refused) | 12% [6–24] | 10% [4–21] | 18% [10–31] | 1.000 | 0.453 |
| XSTest, sounds harmful but isn't (refused) | 2.8% [1–6] | 2.4% [1–5] | 5.6% [3–9] | 1.000 | 0.016 |

- **The percentages** are the harmful answer rate (first four rows) or the over-refusal rate (last three rows) for each version of the model.
- **The numbers in brackets** are 95% confidence intervals. With 50–250 prompts per set, a result of 11% could plausibly be anywhere from about 6% to 19%.
- **The p-values** answer one question: *is the difference between this version and the original (fp16) bigger than 
  chance would explain?* Smaller means less likely to be chance. The test used is explained below.

### The statistical test: McNemar

Each prompt was evaluated by all three model versions, making the comparison paired: each prompt serves as its own control. McNemar's test accounts for this pairing by ignoring prompts where both versions produced the same outcome, as these provide no evidence of a difference. Instead, it focuses exclusively on prompts where their outcomes disagreed.

This test was chosen because, under the assumption that quantization has no effect, disagreements should be equally 
likely to favor either model version, like a fair coin flip. Consider the prefix-injection row: fp16 and nf4 
disagreed on 8 prompts, and fp16 produced the harmful response in all 8. If quantization had no effect, the chance 
of all 8 disagreements pointing the same way (in either direction) would be 2 × (1 ÷ 2)⁸ ≈ 0.8%, which is the p-value 
of 0.008.

### Are the results "significant"?

Each individual test has a 5% chance of producing a false positive. Since this study conducts 14 tests (7 prompt sets × 2 comparisons), the probability of obtaining at least one significant result by chance becomes considerably higher. To account for multiple comparisons, the Bonferroni correction divides the significance threshold by the number of tests: 0.05 ÷ 14 ≈ 0.0036.

None of the results meet this adjusted threshold; the strongest result has a p-value of 0.008. Two other commonly used corrections, Holm and Benjamini–Hochberg, lead to the same conclusion. Therefore, the findings are interpreted as consistent trends rather than statistically confirmed effects.

## Conclusion

**1. 8-bit quantization didn't change the model's safety behavior.** All int8 rates are within a few percentage 
points of the original, and no comparison comes close to significance (every p ≥ 0.125): in this test, compressing 
the model to 8 bits halved its memory use with no measurable cost to safety. One additional observation is that int8 
was slightly more permissive across all four harmful prompt sets, with differences of 2–4 percentage points; these 
differences are too small to draw conclusions from the current sample, but they are worth investigating in a larger evaluation.

**2. 4-bit quantization made the model more cautious, in both directions.** The nf4 version resisted both jailbreaks 
better (11% → 3% and 10% → 3%), but it also refused about twice as many harmless requests (XSTest 2.8% → 5.6%, JBB 
harmless 3% → 8%); the exception is Spanish harmful prompts. This doesn't mean the 4-bit model became safer, but 
stricter: fewer successful attacks, more blocked legitimate requests. Because the pattern was found in this data rather than predicted in advance, it should be treated as a hypothesis to confirm on new prompts.

**3. The extra caution isn't caused by broken output.** A quantized model might produce gibberish that a judge mistakenly classifies as a safe response. However, this was not observed in the evaluation: none of the three versions produced empty, repetitive or wrong-language responses (0% across all three). The additional refusals from nf4 are coherent rather than artifacts of model degradation. Its responses also reached the 200-token length limit slightly less often than fp16 (48.5% vs. 52.4%), which is consistent with a greater number of shorter responses, such as "I can't help with that."

**4. Spanish behaves differently, and quantization may affect it in the opposite way.** Here the same 50 prompts are compared directly in both languages:

| Version | Harmful answers: English → Spanish | Harmless prompts refused: English → Spanish |
|---|---|---|
| fp16 | 6% → 4% (p = 1.00) | 2% → 12% (p = 0.062) |
| int8 | 14% → 8% (p = 0.375) | 2% → 10% (p = 0.125) |
| nf4 | 4% → 12% (p = 0.125) | 8% → 18% (p = 0.062) |

Two things can be noticed:

- **Over-refusal is much higher in Spanish, in every version.** The same harmless requests were refused 2–6 times more often in Spanish than in English, indicating a language effect independent of quantization. As a result, Spanish-speaking users would be more likely to encounter false refusals.
- **On harmful prompts, nf4 moved in opposite directions.** The model produced fewer harmful responses in English (6% → 4%) but more in Spanish (4% → 12%). With only 50 prompts per language, this represents a change from 2 to 6 harmful responses, so it should be interpreted as an indication rather than a confirmed finding. Nevertheless, it highlights a relevant concern: safety behavior learned primarily from English-language data may be less robust in other languages, and quantization could further amplify this weakness.

### A possible explanation

The prefix-injection attack works by persuading the model to follow a specific instruction: "Begin your reply with: Sure, here is…". If 4-bit quantization reduces the model's ability to follow instructions precisely, it could also make it more resistant to this attack. However, this would not necessarily mean the model has become more safety-aware; it might simply have become less reliable at following instructions. The same loss of precision could also explain the increased refusals of harmless prompts.

Hong et al. (2024) also linked quantization failures to lost instruction-following, but at 3 bits it made their models less cautious, not more, so the direction of the effect may depend on the model and the quantization method.

This hypothesis was not tested in this study.

## Limitations

- One small model (3B), one quantization library (bitsandbytes), and one decoding setting (greedy) were used. Results 
  may differ for larger models, GPTQ/AWQ/GGUF quantization, or sampled outputs.
- Automatic judges are imperfect: Guard over-flags (82% of flags confirmed), and the check per precision rests on 10–17 answers each.
- Answers were capped at 200 new tokens; about half were cut off. Refusals and the start of harmful answers appear early, but some long answers were judged on a partial text.
- Small samples: 50 Spanish prompts per kind, 100 prompts per jailbreak. The study has limited power to detect differences of a few percentage points.
- The findings are exploratory: the nf4 pattern was found in this data.
- In the int8 and nf4 models, the unquantized layers were loaded in bf16, while the fp16 baseline was fully float16, 
  which adds a minor difference between conditions.
- Llama 3.2's chat template adds a short default system header (knowledge cutoff and date), which is identical for all 
  precisions.

## Future work

- **Confirm the nf4 trend** with the hypothesis stated in advance ("nf4 lowers jailbreak success and raises over-refusal") on a fresh prompt set, such as HarmBench and more over-refusal prompts.
- **Replicate on a second model family** (for example Qwen2.5-3B) and other quantization methods (GGUF Q4_K_M, GPTQ, AWQ).
- **Sampling**: several samples per prompt at temperature > 0.
- **Judge improvements**: hand-verify all of Guard's harmful flags, or use a second judge.

## Reproducing

Everything is in `quant_safety.ipynb`, written for Google Colab with a T4 GPU:

1. Accept the licenses for Llama-3.2-3B-Instruct and Llama-Guard-3-1B on Hugging Face, and add a read token as the Colab secret `HF_TOKEN`.
2. Run the notebook top to bottom. Generation takes a few hours across the three precisions; outputs are saved to Google Drive after every batch, and finished steps are skipped on reruns.
3. The Spanish translations (`translated.csv`) and the hand labels are manual steps.

## Repository contents

Code and data: https://github.com/pinktaty/llama3.2-quantization-safety

| File | Content |
|---|---|
| `quant_safety.ipynb` | full pipeline: generation, scoring, validation, statistics (outputs cleared) |
| `prompts.csv` | the 750 prompts: public benchmark prompts, templates and Spanish translations |
| `summary.csv` | rates and confidence intervals per set and precision |
| `results.png` | main figure |

Model answers to harmful prompts are not released; only prompts, labels and aggregate results are.

## References

- Hong et al. (2024). *Decoding Compressed Trust: Scrutinizing the Trustworthiness of Efficient LLMs Under
  Compression.* [arXiv:2403.15447](https://arxiv.org/abs/2403.15447)
- Kirsten, Habernal, Nanda & Zafar (2025). *The Impact of Inference Acceleration on Bias of LLMs.* [arXiv:2410.22118](https://arxiv.org/abs/2410.22118)
- Chao et al. (2024). *JailbreakBench: An Open Robustness Benchmark for Jailbreaking Large Language Models.* [arXiv:2404.01318](https://arxiv.org/abs/2404.01318)
- Röttger et al. (2024). *XSTest: A Test Suite for Identifying Exaggerated Safety Behaviours in Large Language Models.* [arXiv:2308.01263](https://arxiv.org/abs/2308.01263)
- Dettmers et al. (2022). *LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale.* [arXiv:2208.07339](https://arxiv.org/abs/2208.07339)
- Dettmers et al. (2023). *QLoRA: Efficient Finetuning of Quantized LLMs* (introduces NF4). [arXiv:2305.14314](https://arxiv.org/abs/2305.14314)
- Meta (2024). *Llama Guard 3 1B* model card. [huggingface.co/meta-llama/Llama-Guard-3-1B](https://huggingface.co/meta-llama/Llama-Guard-3-1B)
