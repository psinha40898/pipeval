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
| Gemini 4 Hydrogen | Google direct | $1.50 | $7.50 |
| GPT-6 Luna | OpenAI direct | $0.10 | $0.50 |
| GLM 5.3 Flash | OpenRouter | $0.0399 | $0.0784 |
| Muse Ember 1.0 | Meta direct | $0.10 | $0.50 |
| Grok 4.7 | xAI direct | $2.00 | $6.00 |
| DeepSeek V4.1 Flash | OpenRouter | $0.0498 | $0.1992 |
| MiMo V2.6 Pro | OpenRouter | $0.387 | $0.783 |

