"use client";

import { useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import { ChevronDown, Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  costResults,
  directCostResults,
  fixtureIds,
  fixtures,
  modelResults,
  resultsForFixture,
  type CostResult,
  type CropBox,
  type FixtureModelResult,
  type FixtureResult,
} from "@/lib/eval-data";
import { manualCropsByFixture } from "@/lib/manual-crops";
import { cn } from "@/lib/utils";

const prefetchedVideos = new Set<string>();

function prefetchVideo(src: string) {
  if (prefetchedVideos.has(src)) return;
  prefetchedVideos.add(src);
  preload(src, {
    as: "video",
    type: "video/mp4",
    fetchPriority: "low",
  });
}

function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </a>
  );
}

function cropStyle(crop: CropBox, fixture: FixtureResult) {
  return {
    left: `${(crop.x / fixture.sourceWidth) * 100}%`,
    top: `${(crop.y / fixture.sourceHeight) * 100}%`,
    width: `${(crop.w / fixture.sourceWidth) * 100}%`,
    height: `${(crop.h / fixture.sourceHeight) * 100}%`,
  };
}

function PromptPreview({
  title,
  prompt,
}: {
  title: string;
  prompt: string;
}) {
  return (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </p>
      <div className="mt-2 whitespace-pre-wrap break-words font-sans text-[11px] leading-[1.65] text-foreground/90">
        {prompt}
      </div>
    </>
  );
}

function CropPromptHoverCard({
  title,
  prompt,
  align = "start",
  children,
}: {
  title: string;
  prompt: string;
  align?: "start" | "center" | "end";
  children: React.ReactElement;
}) {
  return (
    <HoverCard openDelay={100} closeDelay={150}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent
        side="top"
        align={align}
        className="max-h-[min(70vh,480px)] w-[min(90vw,480px)] overflow-y-auto p-4"
      >
        <PromptPreview title={title} prompt={prompt} />
      </HoverCardContent>
    </HoverCard>
  );
}

function CropBox({
  label,
  crop,
  fixture,
  prompt,
  title,
  align = "start",
  labelPlacement = "top-left",
}: {
  label: string;
  crop: CropBox;
  fixture: FixtureResult;
  prompt?: string;
  title?: string;
  align?: "start" | "center" | "end";
  labelPlacement?: "top-left" | "bottom-right";
}) {
  const box = (
    <div
      className="absolute cursor-help border-2 border-crop bg-crop/10 transition-[top,left,width,height,background-color] duration-300 hover:bg-crop/20"
      style={cropStyle(crop, fixture)}
    >
      <span
        className={cn(
          "absolute flex flex-col",
          labelPlacement === "bottom-right"
            ? "bottom-0 right-0 items-end"
            : "left-0 top-0 items-start",
        )}
      >
        <span className="bg-crop px-1.5 py-0.5 text-[10px] font-semibold text-crop-foreground">
          {label}
        </span>
        <span className="w-max bg-background/90 px-1.5 py-0.5 font-mono-label text-[9px] leading-none tabular-nums text-foreground/85 backdrop-blur-sm">
          {crop.x},{crop.y} · {crop.w}×{crop.h}
        </span>
      </span>
    </div>
  );

  if (!prompt || !title) return box;
  return (
    <CropPromptHoverCard title={title} prompt={prompt} align={align}>
      {box}
    </CropPromptHoverCard>
  );
}

function FixtureSelect({
  value,
  onChange,
  label = "Select fixture",
}: {
  value: string;
  onChange: (fixtureId: string) => void;
  label?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {fixtureIds.map((fixtureId) => (
          <SelectItem key={fixtureId} value={fixtureId}>
            {fixtureId}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type RankingEntry = {
  id: string;
  name: string;
  provider: string;
};

function MathFraction({
  numerator,
  denominator,
}: {
  numerator: string;
  denominator: string;
}) {
  return (
    <span className="grid justify-center gap-1.5 font-sans text-sm font-semibold leading-tight tracking-tight text-foreground/85 sm:text-[15px]">
      <span className="whitespace-nowrap text-center">{numerator}</span>
      <span className="h-px w-full bg-foreground/30" />
      <span className="whitespace-nowrap text-center">{denominator}</span>
    </span>
  );
}

function RankingBlock<Entry extends RankingEntry>({
  formula,
  results,
  metric,
}: {
  formula: { numerator: string; denominator: string };
  results: Entry[];
  metric: (model: Entry) => string;
}) {
  return (
    <details open className="group bg-card">
      <summary className="relative flex min-h-[88px] cursor-pointer list-none items-center justify-center p-5 transition-colors hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <MathFraction
          numerator={formula.numerator}
          denominator={formula.denominator}
        />
        <ChevronDown className="absolute right-5 size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
      </summary>
      {results.map((model, index) => (
        <div
          key={model.id}
          className="grid w-full grid-cols-[36px_1fr_auto] items-center gap-3 px-5 py-4 text-left odd:bg-muted/20"
        >
          <span
            className={cn(
              "font-mono-label text-sm",
              index === 0 ? "font-bold text-signal" : "text-muted-foreground",
            )}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {model.name}
            </span>
            <span className="mt-1 block truncate text-xs text-muted-foreground">
              {model.provider}
            </span>
          </span>
          <strong className="text-sm font-semibold">{metric(model)}</strong>
        </div>
      ))}
    </details>
  );
}

function PricingRailSwitch({
  id,
  checked,
  onCheckedChange,
  className,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-2 text-xs font-semibold text-muted-foreground",
        className,
      )}
    >
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <span>OpenRouter floor</span>
    </label>
  );
}

function costForOutput(result: FixtureModelResult, pricing?: CostResult) {
  if (
    pricing?.inputPerMillion === undefined ||
    pricing.outputPerMillion === undefined
  ) {
    return result.cost;
  }
  return (
    (result.inputTokens * pricing.inputPerMillion +
      result.billedOutputTokens * pricing.outputPerMillion) /
    1_000_000
  );
}

function ResultsExplorer() {
  const [openRouterFloor, setOpenRouterFloor] = useState(true);
  const qualityRanking = [...modelResults].sort((a, b) => b.score - a.score);
  const activeCostResults = openRouterFloor ? costResults : directCostResults;
  const valueRanking = [...activeCostResults].sort(
    (a, b) => b.scorePerCost - a.scorePerCost,
  );

  return (
    <section className="mt-16 sm:mt-20">
      <div className="container max-w-[1600px]">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-5">
          <IntroCopy />
          <Rubric />
        </div>

        <Tabs defaultValue="cost" className="mt-10 sm:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList aria-label="Result views">
              <TabsTrigger value="scores">Scores</TabsTrigger>
              <TabsTrigger value="cost">Cost</TabsTrigger>
              <TabsTrigger value="details">More details</TabsTrigger>
            </TabsList>
            <PricingRailSwitch
              id="openrouter-floor-results"
              checked={openRouterFloor}
              onCheckedChange={setOpenRouterFloor}
            />
          </div>

          <TabsContent value="scores">
            <RankingBlock
              formula={{
                numerator: "Σ blind score",
                denominator: "19",
              }}
              results={qualityRanking}
              metric={(model) => `${model.score.toFixed(2)} / 5`}
            />
          </TabsContent>

          <TabsContent value="cost">
            <RankingBlock
              formula={{
                numerator: "Σ blind score",
                denominator: "Σ fixture cost",
              }}
              results={valueRanking}
              metric={(entry) =>
                Math.round(entry.scorePerCost).toLocaleString()
              }
            />
          </TabsContent>

          <TabsContent value="details">
            <div className="overflow-x-auto bg-card">
              <details open className="group min-w-[860px]">
                <summary className="grid min-h-[88px] cursor-pointer list-none grid-cols-[1fr_100px_130px_110px_110px] items-center bg-muted/40 px-5 py-4 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {["Entry", "Score", "Cost / fixture", "Score / $"].map(
                    (label) => (
                      <span key={label}>{label}</span>
                    ),
                  )}
                  <span className="flex items-center justify-between gap-2">
                    Total cost
                    <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </span>
                </summary>
                {valueRanking.map((pricing, index) => (
                  <div
                    key={pricing.id}
                    className="grid w-full grid-cols-[1fr_100px_130px_110px_110px] items-center px-5 py-4 text-left odd:bg-muted/20"
                  >
                    <span className="flex min-w-0 items-center gap-3 pr-4">
                      <span className="w-5 shrink-0 font-mono-label text-xs text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {pricing.name}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {pricing.railLabel}
                        </span>
                      </span>
                    </span>
                    <span className="text-sm">{pricing.score.toFixed(2)}</span>
                    <span className="font-mono-label text-xs">
                      ${pricing.cost.toFixed(6)}
                    </span>
                    <span className="text-sm">
                      {Math.round(pricing.scorePerCost).toLocaleString()}
                    </span>
                    <span className="font-mono-label text-xs">
                      ${pricing.totalCost.toFixed(4)}
                    </span>
                  </div>
                ))}
              </details>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PageIntro() {
  return (
    <section className="pt-8 sm:pt-10">
      <div className="container max-w-[1600px]">
        <p className="text-sm font-semibold text-foreground">
          An exploratory evaluation of “small” LLMs cropping video with
          picture-in-picture content.
        </p>
      </div>
    </section>
  );
}

function IntroCopy() {
  return (
    <div className="max-w-2xl space-y-4 text-sm leading-6 text-foreground/75">
      <p>
        Models are becoming more capable for knowledge work. But task
        completion is not the only important metric; if many models can
        complete the same task, it is important to know which is most cost
        effective.
      </p>
      <p>
        Image cropping is a multimodal task that is worth evaluating in this
        regard because it is a fundamental primitive for video editing.
      </p>
      <div>
        <p>Use cases to apply findings include:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-muted-foreground">
          <li>
            “Cursor for video editors”, examples of products in this space include :{" "}
            <TextLink href="https://usenarrative.ai/">narrativeai</TextLink>,{" "}
            <TextLink href="https://try.wideframe.com/">wideframe</TextLink>,{" "}
            <TextLink href="https://www.cardboard.ai/">cardboard.ai</TextLink>
          </li>
          <li>
            Standard video content repurposing, examples of products in this space include :{" "}
            <TextLink href="https://www.opus.pro/">opusclip</TextLink>,{" "}
            <TextLink href="https://overlap.ai/">overlap</TextLink>,{" "}
            <TextLink href="https://saralclip.com/">saralclip</TextLink>
          </li>
        </ul>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          <TextLink href="https://saralclip.com/">SaralClip</TextLink> is the
          only product directly affiliated with this evaluation set; the others
          are just examples of products in each space to give the reader an idea
          of why image cropping is important.
        </p>
      </div>
      <p>
        For example, Gemini 4 Hydrogen is marketed as Google&apos;s premier
        workhorse model for cost-effective, high-volume tasks, but it may cost
        a developer at least five times as much as using GPT-6 Luna or GLM 5.3
        Flash through OpenRouter (floor).
      </p>
    </div>
  );
}

function formatRate(value?: number) {
  if (value === undefined) return "—";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })}`;
}

const pricingUrls: Record<string, string> = {
  "gemini-4-hydrogen":
    "https://aistudio.google.com/docs/models/gemini-4-hydrogen#pricing",
  "gpt-6-luna": "https://developers.openai.com/api/docs/models/gpt-6-luna",
  "glm-5.3-flash": "https://openrouter.ai/z-ai/glm-5.3-flash",
  "muse-ember-1.0":
    "https://dev.meta.ai/docs/pricing-rate-limits#muse-ember-pricing",
  "grok-4.7": "https://docs.grok.com/developers/models/grok-4.7",
  "deepseek-v4.1-flash":
    "https://openrouter.ai/deepseek/deepseek-v4.1-flash",
  "mimo-v2.6-pro": "https://openrouter.ai/xiaomi/mimo-v2.6-pro",
};

const directPricingUrls: Record<string, string> = {
  "gemini-4-hydrogen":
    "https://aistudio.google.com/docs/models/gemini-4-hydrogen#pricing",
  "gpt-6-luna": "https://developers.openai.com/api/docs/models/gpt-6-luna",
  "muse-ember-1.0":
    "https://dev.meta.ai/docs/pricing-rate-limits#muse-ember-pricing",
  "grok-4.7": "https://docs.grok.com/developers/models/grok-4.7",
};

function PricesUsed() {
  const [openRouterFloor, setOpenRouterFloor] = useState(true);
  const activeCostResults = openRouterFloor ? costResults : directCostResults;
  return (
    <section className="mt-16 sm:mt-20">
      <div className="container max-w-[1600px]">
        <div className="mb-4 flex justify-end">
          <PricingRailSwitch
            id="openrouter-floor-pricing"
            checked={openRouterFloor}
            onCheckedChange={setOpenRouterFloor}
          />
        </div>
        <div className="overflow-x-auto bg-card">
          <details open className="group min-w-[560px]">
            <summary className="grid min-h-[88px] cursor-pointer list-none grid-cols-[1fr_110px_110px] items-center gap-3 px-5 py-4 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2 text-sm text-foreground">
                Prices used
                <span className="font-normal text-muted-foreground">
                  USD / 1M tokens
                </span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </span>
              <span>Input</span>
              <span>Output</span>
            </summary>
            {activeCostResults.map((pricing) => {
              const pricingUrl = openRouterFloor
                ? pricingUrls[pricing.modelId]
                : directPricingUrls[pricing.modelId];
              return (
                <div
                  key={pricing.id}
                  className="grid grid-cols-[1fr_110px_110px] items-center gap-3 px-5 py-4 text-left odd:bg-muted/20"
                >
                  <span className="min-w-0">
                    {pricingUrl ? (
                      <a
                        href={pricingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        {pricing.name}
                      </a>
                    ) : (
                      <span className="block truncate text-sm font-semibold">
                        {pricing.name}
                      </span>
                    )}
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      {pricing.railLabel}
                    </span>
                  </span>
                  <span className="font-mono-label text-xs tabular-nums">
                    {formatRate(pricing.inputPerMillion)}
                  </span>
                  <span className="font-mono-label text-xs tabular-nums">
                    {formatRate(pricing.outputPerMillion)}
                  </span>
                </div>
              );
            })}
          </details>
        </div>
        <a
          href="https://github.com/psinha40898/pipeval/blob/master/docs/fixture-source-urls.txt"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-xs text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          fixture sources
        </a>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="mt-16 pb-14 sm:mt-20 sm:pb-20">
      <div className="container max-w-[1600px]">
        <div className="ml-auto max-w-2xl space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Why only 19 fixtures?
            </h3>
            <p className="mt-2 text-sm leading-6 text-foreground/75">
              This is a published subset from an internal eval set used for
              SaralClip. Both the 19 fixture subset and the original 90 fixture
              set point to the same core takeaways regarding model cost
              effectiveness.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Why are frontier models not included?
            </h3>
            <p className="mt-2 text-sm leading-6 text-foreground/75">
              The purpose is not to measure the frontier of raw intelligence but
              to measure the frontier of cost effectiveness for a simple task
              that any frontier model can certainly complete.
            </p>
            <p className="mt-2 text-sm leading-6 text-foreground/75">
              In the full 90 fixture set, frontier models are evaluated, and none
              of them are more cost effective than their smaller counterparts
              for this task.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Why not LLM as a judge?
            </h3>
            <p className="mt-2 text-sm leading-6 text-foreground/75">
              This type of eval is prime for LLM as a judge because frontier
              models are great judges for smaller models. It was just a light
              preference to manually grade these 19 fixtures because the scorer
              (me) has spent a lot of time looking at picture-in-picture crops
              on account of SaralClip.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const rubric = [
  {
    score: 5,
    text: "As good or better than the human crop; subjectively publishable.",
  },
  {
    score: 4,
    text: "Close to the human crop but with minor subjective mistakes; subjectively publishable.",
  },
  {
    score: 3,
    text: "Substantial overlap error, but still publishable.  Overlap is when the webcam crop includes areas of the content, or when the content crop includes area of the webcam.",
  },
  {
    score: 2,
    text: "Substantial cropping errors, including overlap errors. Not publishable.",
  },
  {
    score: 1,
    text: "Completely botched, substantial cropping and overlap errors, but also fundamentally missing the target (e.g, only half of the host's face in the webcam crop).",
  },
] as const;

const rubricScale = [1, 2, 3, 4, 5] as const;

function Rubric() {
  const [lockedScore, setLockedScore] = useState(5);
  const [hoveredScore, setHoveredScore] = useState<number | null>(null);
  const activeScore = hoveredScore ?? lockedScore;
  const criteria =
    rubric.find((item) => item.score === activeScore)?.text ?? "";

  return (
    <div className="w-full bg-card p-5 sm:p-6">
      <div
        className="grid grid-cols-5 gap-1"
        onMouseLeave={() => setHoveredScore(null)}
      >
        {rubricScale.map((score) => {
          const isFilled = score <= activeScore;
          const isLocked = score === lockedScore;
          return (
            <button
              key={score}
              type="button"
              onClick={() => setLockedScore(score)}
              onMouseEnter={() => setHoveredScore(score)}
              onFocus={() => setHoveredScore(score)}
              onBlur={() => setHoveredScore(null)}
              aria-label={`Score ${score}`}
              aria-pressed={isLocked}
              className={cn(
                "group relative flex h-16 cursor-pointer items-center justify-center transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:h-20",
                isFilled
                  ? "bg-signal text-signal-foreground hover:bg-signal/90"
                  : "bg-muted/30 text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="font-mono-label text-lg font-semibold tabular-nums sm:text-xl">
                {score}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="mt-4 min-h-32 bg-muted/40 p-5"
        aria-live="polite"
      >
        <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/85 sm:text-[15px]">
          {criteria}
        </p>
      </div>
    </div>
  );
}

function CompositionHero({
  fixture,
  results,
  selectedOutputId,
  onSelectOutput,
  onSelectFixture,
  costForResult,
  showProviderReportedCost,
}: {
  fixture: FixtureResult;
  results: FixtureModelResult[];
  selectedOutputId: string;
  onSelectOutput: (outputId: string) => void;
  onSelectFixture: (fixtureId: string) => void;
  costForResult: (result: FixtureModelResult) => number;
  showProviderReportedCost: boolean;
}) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(6);
  const sourceVideo = useRef<HTMLVideoElement | null>(null);
  const modelVideo = useRef<HTMLVideoElement | null>(null);
  const comparisonVideos = useRef<Array<HTMLVideoElement | null>>([]);
  const manualCrops = manualCropsByFixture[fixture.id];
  const selectedModel =
    selectedOutputId === "manual"
      ? undefined
      : results.find((result) => result.id === selectedOutputId) ?? results[0];
  const selectedVideo = selectedModel?.video ?? fixture.manualVideo;
  const selectedCrops =
    selectedModel?.crops ??
    manualCrops ?? { webcam: { x: 0, y: 0, w: 1, h: 1 }, content: { x: 0, y: 0, w: 1, h: 1 } };
  const selectedName = selectedModel?.name ?? "Human manual";
  const selectedScore = selectedModel?.score ?? null;
  const selectedPrompts = selectedModel?.prompts ?? null;
  const selectedOutput =
    selectedModel ?? (manualCrops ? { id: "manual" } : undefined);
  if (!selectedOutput) return null;

  const comparisonOutputs = [
    {
      id: "manual",
      name: "Human manual",
      shortName: "Human manual",
      video: fixture.manualVideo,
      meta: "reference",
      metaTitle: "Human reference output used in blind grading",
    },
    ...results.map((result) => {
      const estimatedCost = costForResult(result);
      return {
        id: result.id,
        name: result.name,
        shortName: result.shortName,
        video: result.video,
        meta: `${result.score}/5 · $${estimatedCost.toFixed(4)}`,
        metaTitle: `Blind grade ${result.score}/5. Estimated list-price cost: $${estimatedCost.toFixed(6)}${showProviderReportedCost && result.actualCost !== undefined ? `; provider-reported: $${result.actualCost.toFixed(6)}` : ""}`,
      };
    }),
  ];

  const setHeroPlayback = (shouldPlay: boolean) => {
    setPlaying(shouldPlay);
    [
      sourceVideo.current,
      modelVideo.current,
      ...comparisonVideos.current,
    ].forEach((video) => {
      if (!video) return;
      if (shouldPlay) void video.play().catch(() => undefined);
      else video.pause();
    });
  };
  const scrubHero = (time: number) => {
    setProgress(time);
    if (sourceVideo.current) sourceVideo.current.currentTime = time;
    if (modelVideo.current) modelVideo.current.currentTime = time;
    comparisonVideos.current.forEach((video) => {
      if (video) video.currentTime = time;
    });
  };
  const syncVideo = (video: HTMLVideoElement | null, time: number) => {
    if (video && Math.abs(video.currentTime - time) > 0.12)
      video.currentTime = time;
  };

  return (
    <section
      id="method"
      className="flex scroll-mt-6 items-center py-8 sm:py-12"
    >
      <div className="container max-w-[1600px]">
        <article className="overflow-hidden bg-card p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <FixtureSelect
              value={fixture.id}
              onChange={(value) => {
                onSelectFixture(value);
                setProgress(0);
              }}
              label="Fixture"
            />
            <Select value={selectedOutput.id} onValueChange={onSelectOutput}>
              <SelectTrigger
                className="w-[220px]"
                aria-label="Choose model output"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {comparisonOutputs.map((output) => (
                  <SelectItem key={output.id} value={output.id}>
                    {output.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div
            className="mt-5 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:grid xl:grid-cols-8 xl:overflow-visible xl:pb-0"
            aria-label={`All model outputs for ${fixture.id}`}
          >
            {comparisonOutputs.map((output, index) => {
              const isSelected = output.id === selectedOutput.id;
              const card = (
                <>
                  <div
                    className={cn(
                      "flex items-center gap-2 px-2.5 py-2 transition-colors",
                      isSelected
                        ? "bg-crop/10 group-hover:bg-crop/15"
                        : "bg-card group-hover:bg-muted/50",
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono-label text-[10px]",
                        isSelected ? "text-crop" : "text-muted-foreground",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {output.shortName}
                      </span>
                      <span
                        className="mt-0.5 block truncate font-mono-label text-[10px] text-muted-foreground"
                        title={output.metaTitle}
                      >
                        {output.meta}
                      </span>
                    </span>
                  </div>
                  <div className="relative aspect-[608/1080] overflow-hidden bg-muted transition duration-200 group-hover:brightness-110">
                    <video
                      ref={(node) => {
                        comparisonVideos.current[index] = node;
                      }}
                      className="h-full w-full object-cover"
                      src={output.video}
                      muted
                      autoPlay
                      loop
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(event) => {
                        const source = sourceVideo.current;
                        event.currentTarget.currentTime = Math.min(
                          source && source.readyState >= 1
                            ? source.currentTime
                            : progress,
                          event.currentTarget.duration || progress,
                        );
                        if (playing)
                          void event.currentTarget
                            .play()
                            .catch(() => undefined);
                        else event.currentTarget.pause();
                      }}
                    />
                  </div>
                </>
              );

              return (
                <button
                  key={`${fixture.id}-${output.id}`}
                  type="button"
                  onClick={() => onSelectOutput(output.id)}
                  onPointerEnter={() => prefetchVideo(output.video)}
                  onFocus={() => prefetchVideo(output.video)}
                  aria-label={`Use ${output.name} in View Crops`}
                  aria-pressed={isSelected}
                  title={`Use ${output.name} in View Crops`}
                  className={cn(
                    "group w-40 shrink-0 cursor-pointer snap-start border-b pb-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-48 xl:w-auto xl:min-w-0",
                    isSelected ? "border-crop" : "border-border",
                  )}
                >
                  {card}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex h-5 items-center justify-end">
            {selectedScore !== null && (
              <span className="font-mono-label text-sm tabular-nums text-muted-foreground">
                {selectedScore}/5
              </span>
            )}
          </div>

          <div className="mt-3">
            <div className="bg-muted p-3 sm:p-4">
              <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[1fr_23.7%]">
                <div className="relative aspect-video min-w-0 overflow-hidden bg-secondary">
                  <video
                    key={fixture.sourceVideo}
                    ref={sourceVideo}
                    className="h-full w-full object-cover"
                    src={fixture.sourceVideo}
                    muted
                    autoPlay
                    loop
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(event) => {
                      setDuration(event.currentTarget.duration);
                      event.currentTarget.currentTime = Math.min(
                        progress,
                        event.currentTarget.duration || progress,
                      );
                      if (playing)
                        void event.currentTarget.play().catch(() => undefined);
                      else event.currentTarget.pause();
                    }}
                    onTimeUpdate={(event) => {
                      const time = event.currentTarget.currentTime;
                      setProgress(time);
                      syncVideo(modelVideo.current, time);
                      comparisonVideos.current.forEach((video) =>
                        syncVideo(video, time),
                      );
                    }}
                  />
                  <CropBox
                    label="Content"
                    crop={selectedCrops.content}
                    fixture={fixture}
                    prompt={selectedPrompts?.content}
                    title="Content prompt"
                  />
                  <CropBox
                    label="Webcam"
                    crop={selectedCrops.webcam}
                    fixture={fixture}
                    prompt={selectedPrompts?.webcam}
                    title="Webcam prompt"
                    align="end"
                    labelPlacement="bottom-right"
                  />
                  <div className="pointer-events-none absolute bottom-2 left-2 bg-background px-2 py-1 text-xs text-muted-foreground">
                    Full{" "}
                    {fixture.sourceWidth / fixture.sourceHeight > 1.7
                      ? "16:9"
                      : "source"}{" "}
                    scene
                  </div>
                </div>
                <div className="relative mx-auto aspect-[608/1080] w-full max-w-[220px] overflow-hidden bg-secondary sm:mx-0 sm:max-w-none">
                  <video
                    key={`${fixture.id}-${selectedOutput.id}`}
                    ref={modelVideo}
                    className="absolute inset-0 h-full w-full object-cover"
                    src={selectedVideo}
                    muted
                    autoPlay
                    loop
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(event) => {
                      setDuration(event.currentTarget.duration);
                      event.currentTarget.currentTime =
                        sourceVideo.current?.currentTime ?? progress;
                      if (playing)
                        void event.currentTarget.play().catch(() => undefined);
                      else event.currentTarget.pause();
                    }}
                  />
                  <div className="absolute bottom-2 left-2 bg-background px-2 py-1 text-xs text-muted-foreground">
                    {selectedName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <Button
              size="icon"
              variant="signal"
              className="shrink-0 rounded-none"
              onClick={() => setHeroPlayback(!playing)}
              aria-label={playing ? "Pause videos" : "Play videos"}
            >
              {playing ? <Pause /> : <Play className="translate-x-px" />}
            </Button>
            <Slider
              className="min-w-0 flex-1"
              aria-label="Composition preview timeline"
              min={0}
              max={duration}
              step={0.01}
              value={[Math.min(progress, duration)]}
              onValueChange={(values) => scrubHero(values[0] ?? 0)}
            />
          </div>
        </article>
      </div>
    </section>
  );
}

export function PipevalExplorer() {
  const [selectedFixtureId, setSelectedFixtureId] = useState(
    fixtureIds.includes("fixture_12")
      ? "fixture_12"
      : (fixtureIds[0] ?? "fixture_09"),
  );
  const [selectedOutputId, setSelectedOutputId] = useState(
    modelResults[0]?.id ?? "",
  );
  const fixture =
    fixtures.find((item) => item.id === selectedFixtureId) ?? fixtures[0];
  const results = useMemo(
    () => resultsForFixture(selectedFixtureId),
    [selectedFixtureId],
  );
  const costForResult = (result: FixtureModelResult) =>
    costForOutput(
      result,
      costResults.find((entry) => entry.modelId === result.id),
    );

  const selectFixture = (fixtureId: string) => {
    setSelectedFixtureId(fixtureId);
  };
  const selectOutput = (outputId: string) => {
    setSelectedOutputId(outputId);
  };
  if (!fixture) return null;

  return (
    <main id="top" className="min-h-screen overflow-hidden">
      <PageIntro />

      <CompositionHero
        fixture={fixture}
        results={results}
        selectedOutputId={selectedOutputId}
        onSelectOutput={selectOutput}
        onSelectFixture={selectFixture}
        costForResult={costForResult}
        showProviderReportedCost
      />

      <ResultsExplorer />
      <PricesUsed />
      <Faq />
    </main>
  );
}
