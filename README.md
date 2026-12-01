<img width="1565" height="536" alt="image" src="https://github.com/user-attachments/assets/dba9cd1a-3ecd-47fc-a103-94e89e697bf4" />


## Image Cropping

Cropping an image is a fundamental primitive for video editing. Though models do not struggle with this task, the cost varies. While token cost itself can be a proxy for overall cost, different models can spend different amounts of tokens on the task. Mini and flash models are evaluated because the frontier for this task is the lowest price. Still, some models released even in 2026 score poorly, like Mimo 2.6 and Deepseek 4.1 Flash.


## Methodology

Each fixture has a reference manual crop that was manually cropped by a human. The outputs are dictated by ffmpeg commands that have a unique composition for each fixture. A composition determines how much a final crop should be stretched to fit the final 9:16 slot. Each fixture's composition was selected by a human who reviewed all reasonable possibilities with respect to anisotropy. 

The model is prompted to isolate the webcam from the picture in picture video, and to isolate the main content. They are then deterministically composed together using ffmpeg. A human manually scored each of the 133 outputs against their manually cropped counterpart.

## Scoring

There are 5 categories:

- **5** - As good or better than the human crop
- **4** - Almost as good as the human crop
- **3** - Includes overlap errors and minor cropping errors but remains publishable
- **2** - Includes overlap and cropping errors that render it unpublishable
- **1** - A completely botched crop that missed crucial parts of the target, like half of the subjects face.

**Overlap** means that a webcam crop contains pixels from the content section, or the content crop contains pixels from the webcam section.

**Publishability** is subjective and determined by the scorer.

## Results

See results.csv in this repo for full results. See https://pipeval.vercel.app/ for a visual presentation showing results sorted by score, score per cost, and displaying how the models cropped frames in front of the source video.

The same page lists the input and output list prices used for cost estimates in a collapsible table at the bottom.

## Pricing

USD per 1M tokens, on the rail each model used:

| Model | Rail | Input | Output |
| --- | --- | ---: | ---: |
| [Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen#pricing) | Google direct | $1.50 | $7.50 |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | OpenAI direct | $0.10 | $0.50 |
| [GLM 5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) | OpenRouter (floor) | $0.0356 | $0.0815 |
| [Muse Ember 1.0](https://dev.meta.ai/docs/pricing-rate-limits#muse-ember-pricing) | Meta direct | $0.10 | $0.50 |
| [Grok 4.7](https://docs.grok.com/developers/models/grok-4.7) | xAI direct | $2.00 | $6.00 |
| [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash) | OpenRouter (floor) | $0.051 | $0.567 |
| [MiMo V2.6 Pro](https://openrouter.ai/xiaomi/mimo-v2.6-pro) | OpenRouter (floor) | $0.387 | $0.783 |

## Considerations

For GLM 5.3 Flash, MiMo V2.6 Pro, and DeepSeek V4.1 Flash, this evaluation used OpenRouter's lowest listed provider prices (floor). This means that the final results may not apply for those models if you use another inference provider.

This is a published subset of a full 90 fixture evaluation used internally for [SaralClip](https://www.saralclip.com).

## First-party pricing

USD per 1M tokens:

| Model | Input | Output |
| --- | ---: | ---: |
| GLM 5.3 Flash | $0.15 | $0.50 |
| DeepSeek V4.1 Flash | $0.30 | $1.20 |
| MiMo V2.6 Pro | $0.435 | $0.87 |

## FAQ

### Why only 19 fixtures?

This is a published subset from an internal eval set used for [SaralClip](https://www.saralclip.com). Both the 19 fixture subset and the original 90 fixture set point to the same core takeaways regarding model cost effectiveness.

### Why are frontier models not included?

The purpose is not to measure the frontier of raw intelligence but to measure the frontier of cost effectiveness for a simple task that any frontier model can certainly complete.

In the full 90 fixture set, frontier models are evaluated, and none of them are more cost effective than their smaller counterparts for this task.

### Why not LLM as a judge?

This type of eval is prime for LLM as a judge because frontier models are great judges for smaller models. It was just a light preference to manually grade these 19 fixtures because the scorer (me) has spent a lot of time looking at picture-in-picture crops on account of [SaralClip](https://www.saralclip.com).

