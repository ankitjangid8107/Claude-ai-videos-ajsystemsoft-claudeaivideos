import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, type CalculateMetadataFunction } from "remotion";
import type { ReelConfig, SceneConfig } from "./types";
import { applyStyle, resolveTheme } from "./themes";
import { buildTimeline, VO_LEAD, W, H } from "./timing";
import { ReelCtx, SceneClock, ThemeCtx } from "./ctx";
import { StudioBackground } from "./components/Background";
import { Captions, ProgressBar, TopBar } from "./components/Overlay";
import { SceneFrame } from "./components/SceneFrame";
import { HookSlam } from "./scenes/HookSlam";
import { ProblemCallout } from "./scenes/ProblemCallout";
import { FeatureCards } from "./scenes/FeatureCards";
import { MockupShowcase } from "./scenes/MockupShowcase";
import { OfferPriceReveal } from "./scenes/OfferPriceReveal";
import { StepsTimeline } from "./scenes/StepsTimeline";
import { CtaOutro } from "./scenes/CtaOutro";
import "../lib/theme"; // loads the bundled self-hosted fonts

const SceneView: React.FC<{ s: SceneConfig }> = ({ s }) => {
  switch (s.type) {
    case "hook-slam": return <HookSlam s={s} />;
    case "problem-callout": return <ProblemCallout s={s} />;
    case "feature-cards": return <FeatureCards s={s} />;
    case "mockup-showcase": return <MockupShowcase s={s} />;
    case "offer-price-reveal": return <OfferPriceReveal s={s} />;
    case "steps-timeline": return <StepsTimeline s={s} />;
    case "cta-outro": return <CtaOutro s={s} />;
    default: return null;
  }
};

/** Config-driven reel: every new video is just a JSON file in videos/. */
export type ReelProps = { config: ReelConfig };

export const Reel: React.FC<ReelProps> = ({ config: cfg }) => {
  const theme = applyStyle(resolveTheme(cfg.theme, cfg.slug), cfg.style);
  const tl = useMemo(() => buildTimeline(cfg), [cfg]);
  const ov = tl.overlap;
  const a = cfg.audio ?? {};
  const top = cfg.topBar === false ? null : cfg.topBar ?? (cfg.brand?.website ? { text: cfg.brand.website } : null);
  return (
    <ReelCtx.Provider value={{ cfg, fps: tl.fps }}>
      <ThemeCtx.Provider value={theme}>
        <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
          <StudioBackground />
          {cfg.scenes.map((s, i) => {
            const sc = tl.scenes[i];
            const first = i === 0, last = i === cfg.scenes.length - 1;
            const from = first ? 0 : sc.start - ov;
            const to = last ? tl.total : sc.end + ov;
            return (
              <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
                <SceneClock.Provider value={{ offset: sc.start - from, dur: sc.end - sc.start }}>
                  <SceneFrame len={to - from} ov={ov} first={first} last={last} tr={s.transition ?? cfg.transition ?? theme.transition}>
                    <SceneView s={s} />
                  </SceneFrame>
                </SceneClock.Provider>
              </Sequence>
            );
          })}
          {top && top.text && <TopBar text={top.text} badge={top.badge} />}
          {cfg.captions !== false && <Captions tl={tl} />}
          {cfg.progressBar !== false && <ProgressBar />}
          {a.voiceover && <Audio src={staticFile(a.voiceover)} volume={a.voiceoverVolume ?? 1} />}
          {cfg.voiceClips?.map((c, i) => c && tl.scenes[i] ? (
            <Sequence key={`vo${i}`} from={tl.scenes[i].start + Math.round(tl.fps * VO_LEAD)} durationInFrames={Math.ceil(tl.fps * (c.seconds + 0.2))} layout="none">
              <Audio src={staticFile(c.src)} volume={cfg.voice?.volume ?? 1} />
            </Sequence>
          ) : null)}
          {a.bgm && <Audio src={staticFile(a.bgm)} volume={a.bgmVolume ?? (a.voiceover || cfg.voiceClips?.length ? 0.1 : 0.35)} loop />}
          {a.sfx &&
            tl.scenes.slice(1).map((sc, i) => (
              <Sequence key={`sfx${i}`} from={Math.max(0, sc.start - ov)} durationInFrames={Math.round(tl.fps * 1.5)} layout="none">
                <Audio src={staticFile(a.sfx!)} volume={a.sfxVolume ?? 0.5} />
              </Sequence>
            ))}
        </AbsoluteFill>
      </ThemeCtx.Provider>
    </ReelCtx.Provider>
  );
};

export const reelMetadata: CalculateMetadataFunction<ReelProps> = ({ props }) => {
  const tl = buildTimeline(props.config);
  return { durationInFrames: Math.max(1, tl.total), fps: tl.fps, width: W, height: H };
};
