import { AbsoluteFill, Freeze, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AlphaVideo } from "./alpha-video";
import type { Adjust, Clip, ClipEffect, Look, MediaAsset, TransitionType } from "@/lib/editor/types";

export interface ClipLayerProps {
  clip: Clip;
  asset: MediaAsset;
  look: Look;
  /** אורך הקליפ בציר הזמן (פריימים) */
  duration: number;
  /** המעבר בתחילת הקליפ. במעברים חופפים הקליפ נכנס מעל הקודם, שעדיין מתנגן מתחתיו */
  intro: { type: TransitionType; frames: number } | null;
  /** המעבר בסוף הקליפ, כשהקליפ הבא נכנס בזום דרך */
  outro?: { type: TransitionType; frames: number } | null;
  Video: React.ComponentType<Record<string, unknown>>;
  mode: "html5" | "media";
  fps: number;
  /** כשהאדם בלי רקע: מה מופיע מאחוריו */
  backdrop?: MediaAsset | null;
  /** הקול המשופר (באותם זמנים כמו הסרטון): מתנגן במקום הקול של הסרטון */
  voice?: MediaAsset | null;
  Audio?: React.ComponentType<Record<string, unknown>>;
}

/**
 * קליפ אחד בקומפוזיציה, עם כל מה שמשפיע עליו: מהירות, תנועת מצלמה, התאמות צבע,
 * רקע מטושטש, ומעברים. הכל מחושב מהפריים, ולכן זהה בנגן ובייצוא.
 */
export function ClipLayer({ clip, asset, look, duration, intro, outro, Video, mode, fps, backdrop, voice, Audio }: ClipLayerProps) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const speed = clip.speed ?? 1;

  // מעבר כניסה (בתחילת הקליפ)
  let inStyle: React.CSSProperties = {};
  let flash = 0;
  if (intro && frame < intro.frames) {
    const p = frame / intro.frames;
    ({ style: inStyle, flash } = enterStyle(intro.type, p, frame));
  }

  const motion = effectTransform(clip.effect ?? "none", frame, duration, fps);
  const filter = [look.filter !== "none" ? look.filter : "", adjustFilter(clip.adjust), inStyle.filter ?? ""].filter(Boolean).join(" ") || undefined;
  const alpha = !!asset.alphaPacked;
  const effect = clip.effect ?? "none";
  // מסגרת (טלפון / מסגרת מוטה): הקטע קטן במרכז, ומאחוריו אותו קטע מטושטש
  const framed = effect === "phone" || effect === "frame-break" ? frameBox(effect, frame, fps, W, H) : null;
  const useVoice = !!(voice && Audio && !clip.freeze);
  // אדם בלי רקע: הוא ממוקם ומוגדל בתוך המסך, ומאחוריו הרקע שנבחר
  const cut = clip.cutout ?? { x: 0.5, y: 0.5, scale: 1 };
  const pw = W * cut.scale, ph = H * cut.scale;
  const box = alpha ? coverBoxFor(asset, pw, ph, clip.focusX ?? 0.5, clip.focusY ?? 0.5, "cover") : coverBox(asset, clip, W, H);
  const blurFill = !alpha && (!!framed || (clip.fill === "blur" && !!asset.width && Math.abs(asset.width / asset.height - W / H) > 0.05));
  const common = {
    src: asset.url,
    trimBefore: Math.round(clip.in * fps),
    playbackRate: speed,
    ...(mode === "html5" ? { pauseWhenBuffering: true } : { objectFit: "fill" as const }),
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...outerStyle(intro, frame, W, H), ...outroStyle(outro, frame, duration) }}>
      {alpha && backdrop && !framed && (
        // ורטיגו: הרקע מתקרב לאט והאדם נשאר באותו גודל
        <AbsoluteFill style={{ transform: effect === "vertigo" ? `scale(${(1 + 0.45 * ease3(frame / Math.max(1, duration))).toFixed(4)})` : undefined }}>
          <Video src={backdrop.url} volume={0} muted loop style={coverBoxFor(backdrop, W, H, 0.5, 0.5, "cover")}
            {...(mode === "html5" ? { pauseWhenBuffering: true } : { objectFit: "fill" as const })} />
        </AbsoluteFill>
      )}
      {alpha && framed && (
        // יוצא מהמסגרת: הרקע בתוך מסגרת מוטה, והאדם (בלי רקע) מצויר מעליה, אז הוא "בורח" ממנה
        <div style={{ position: "absolute", left: framed.x, top: framed.y, width: framed.w, height: framed.h, transform: `rotate(${framed.rot}deg)`, overflow: "hidden",
          borderRadius: framed.radius, border: `${framed.border}px solid ${framed.color}`, boxSizing: "border-box", boxShadow: `0 ${W / 60}px ${W / 18}px rgba(0,0,0,.45)`, backgroundColor: "#ccc" }}>
          {backdrop && <Video src={backdrop.url} volume={0} muted loop style={coverBoxFor(backdrop, framed.w, framed.h, 0.5, 0.5, "cover")}
            {...(mode === "html5" ? { pauseWhenBuffering: true } : { objectFit: "fill" as const })} />}
        </div>
      )}
      {blurFill && (
        // הרקע המטושטש מצויר ברבע גודל ואז מוגדל: נראה אותו דבר, אבל חישוב הטשטוש
        // קל פי 16 (בטלפון זה ההבדל בין נגינה חלקה לקטועה)
        <div style={{ position: "absolute", left: -0.075 * W, top: -0.075 * H, width: W / 4, height: H / 4, overflow: "hidden", transform: `scale(${4 * 1.15})`, transformOrigin: "0 0" }}>
          <Video {...common} volume={0} muted style={{ ...coverBoxFor(asset, W / 4, H / 4, 0.5, 0.5, "cover"), filter: `blur(${Math.round(W / 88)}px) brightness(0.65)` }} />
        </div>
      )}
      <AbsoluteFill style={{ transform: `${motion} scale(${look.zoom}) scaleX(${look.flip ? -1 : 1}) ${inStyle.transform ?? ""}`, opacity: inStyle.opacity }}>
        {framed && !alpha ? (
          <div style={{ position: "absolute", left: framed.x, top: framed.y, width: framed.w, height: framed.h, transform: `rotate(${framed.rot}deg)`,
            borderRadius: framed.radius, overflow: "hidden", border: `${framed.border}px solid ${framed.color}`, boxSizing: "border-box",
            boxShadow: `0 ${W / 50}px ${W / 14}px rgba(0,0,0,.5)`, backgroundColor: "#111" }}>
            {clip.freeze ? (
              <Freeze frame={0}><Video {...common} volume={0} muted style={{ ...coverBoxFor(asset, framed.w - framed.border * 2, framed.h - framed.border * 2, clip.focusX ?? 0.5, clip.focusY ?? 0.5, "cover"), filter }} /></Freeze>
            ) : (
              <Video {...common} volume={useVoice ? 0 : clip.volume ?? 1} muted={useVoice}
                style={{ ...coverBoxFor(asset, framed.w - framed.border * 2, framed.h - framed.border * 2, clip.focusX ?? 0.5, clip.focusY ?? 0.5, "cover"), filter }} />
            )}
            {effect === "phone" && (
              // הנוטש של הטלפון
              <div style={{ position: "absolute", left: (framed.w - framed.border * 2) / 2 - framed.w * 0.13, top: framed.w * 0.025, width: framed.w * 0.26, height: framed.w * 0.06, borderRadius: framed.w * 0.04, backgroundColor: "#151515" }} />
            )}
          </div>
        ) : alpha ? (
          <div style={{ position: "absolute", left: cut.x * W - pw / 2, top: cut.y * H - ph / 2, width: pw, height: ph, filter }}>
            {clip.freeze ? (
              <Freeze frame={0}><AlphaVideo Video={Video} mode={mode} common={{ ...common, volume: 0, muted: true }} style={box} /></Freeze>
            ) : (
              <AlphaVideo Video={Video} mode={mode} common={{ ...common, volume: useVoice ? 0 : clip.volume ?? 1, muted: useVoice }} style={box} />
            )}
          </div>
        ) : clip.freeze ? (
          // הקפאת תמונה: הפריים הראשון של הקטע נשאר על המסך, בלי סאונד
          <Freeze frame={0}>
            <Video {...common} volume={0} muted style={{ ...(blurFill ? coverBoxFor(asset, W, H, 0.5, 0.5, "contain") : box), filter }} />
          </Freeze>
        ) : (
          <Video {...common} volume={useVoice ? 0 : clip.volume ?? 1} muted={useVoice}
            style={{ ...(blurFill ? coverBoxFor(asset, W, H, 0.5, 0.5, "contain") : box), filter }} />
        )}
      </AbsoluteFill>
      {useVoice && Audio && <Audio src={voice!.url} trimBefore={Math.round(clip.in * fps)} playbackRate={speed} volume={clip.volume ?? 1} />}
      {flash > 0 && <AbsoluteFill style={{ backgroundColor: "white", opacity: flash }} />}
      {intro && frame < intro.frames && <TransitionDecor type={intro.type} p={frame / intro.frames} frame={frame} W={W} H={H} />}
    </AbsoluteFill>
  );
}

/**
 * מעבר חופף: כל הקליפ (כולל הרקע המטושטש) נכנס מעל הקודם. החלקה מימין, זום מתוך
 * המרכז, טשטוש שמתבהר, או המסה רגילה.
 */
function outerStyle(intro: ClipLayerProps["intro"], frame: number, W: number, H: number): React.CSSProperties {
  if (!intro || frame >= intro.frames) return {};
  const p = frame / intro.frames;
  const ease = 1 - Math.pow(1 - p, 2);
  switch (intro.type) {
    // פורטל: עיגול שנפתח מנקודה (קצת מעל המרכז, איפה שהידיים בדרך כלל) עד שהוא מכסה את כל המסך
    case "portal": {
      const { x, y } = PORTAL_AT;
      const far = Math.hypot(Math.max(x, 1 - x) * W, Math.max(y, 1 - y) * H);
      const grow = p < 0.3 ? (p / 0.3) * 0.12 : 0.12 + Math.pow((p - 0.3) / 0.7, 2.2) * 0.88;
      return { clipPath: `circle(${Math.round(far * grow + 2)}px at ${Math.round(x * W)}px ${Math.round(y * H)}px)` };
    }
    // היעלמות: המקום הריק מתמזג פנימה מעל האדם, מהר באמצע וחלק בקצוות
    // זום דרך: הקטע החדש מתחיל מוגדל ומטושטש (כאילו עפנו לתוכו) ומתייצב
    case "zoom-through": {
      const e = 1 - Math.pow(1 - p, 3);
      return { opacity: Math.min(1, p / 0.35), transform: `scale(${(2.4 - 1.4 * e).toFixed(4)})`, filter: `blur(${((1 - e) * 18).toFixed(1)}px)` };
    }
    case "vanish": {
      const s = p * p * (3 - 2 * p);
      return { opacity: s, filter: `brightness(${(1 + 0.35 * Math.sin(Math.PI * p)).toFixed(3)}) contrast(${(1 - 0.08 * Math.sin(Math.PI * p)).toFixed(3)})` };
    }
    case "fade": return { opacity: ease };
    case "slide": return { transform: `translateX(${(1 - ease) * 100}%)` };
    case "zoom": return { transform: `scale(${0.6 + 0.4 * ease})`, opacity: ease };
    case "blur": return { filter: `blur(${(1 - ease) * 24}px)`, opacity: ease };
    default: return {};
  }
}

/** כניסה של קליפ: p עולה מ-0 ל-1. flash: עוצמת ההבזק הלבן */
function enterStyle(type: TransitionType, p: number, frame: number): { style: React.CSSProperties; flash: number } {
  const out = 1 - p;
  switch (type) {
    case "flash": return { style: {}, flash: out * out };
    // מחיאת כף: הבזק חזק בפריימים הראשונים, ואז המקום החדש נכנס ברעידה שדועכת
    case "clap": {
      const shake = out * out;
      return { style: { transform: `scale(${1 + 0.1 * shake}) translate(${Math.sin(frame * 2.7) * 2.2 * shake}%, ${Math.cos(frame * 3.1) * 1.6 * shake}%)` }, flash: Math.pow(out, 3) * 0.95 };
    }
    case "punch": return { style: { transform: `scale(${1 + 0.25 * out * out})` }, flash: 0 };
    case "whip": return { style: { transform: `translateX(${out * out * 40}%)`, filter: `blur(${out * 18}px)` }, flash: 0 };
    case "glitch": {
      // קפיצות קטנות ושינוי גוון לסירוגין, דטרמיניסטי לפי הפריים
      const jitter = ((frame * 37) % 11) - 5;
      return { style: { transform: `translate(${jitter * out * 1.2}%, ${((frame * 13) % 5 - 2) * out}%)`, filter: frame % 2 ? `hue-rotate(${90 * out}deg) saturate(${1 + out * 2})` : "" }, flash: 0 };
    }
    default: return { style: {}, flash: 0 };
  }
}

/** תנועת מצלמה לאורך כל הקליפ */
function effectTransform(effect: ClipEffect, frame: number, duration: number, fps: number): string {
  const p = Math.min(1, Math.max(0, frame / Math.max(1, duration)));
  switch (effect) {
    case "zoom-in": return `scale(${interpolate(p, [0, 1], [1, 1.18])})`;
    case "zoom-out": return `scale(${interpolate(p, [0, 1], [1.18, 1])})`;
    case "pan-left": return `scale(1.15) translateX(${interpolate(p, [0, 1], [5, -5])}%)`;
    case "pan-right": return `scale(1.15) translateX(${interpolate(p, [0, 1], [-5, 5])}%)`;
    case "shake": {
      const t = frame / fps;
      return `scale(1.06) translate(${Math.sin(t * 31) * 0.9 + Math.sin(t * 17) * 0.6}%, ${Math.cos(t * 27) * 0.8}%)`;
    }
    // זום דיגיטלי: שתי קפיצות חדות פנימה (בשליש ובשני שליש), כמו חיתוך לקלוז-אפ
    case "digital-zoom": {
      const snap = (at: number) => Math.min(1, Math.max(0, (frame - duration * at) / 3));
      return `scale(${(1 + 0.2 * snap(0.33) + 0.22 * snap(0.66)).toFixed(4)})`;
    }
    // נמשך אחורה: מתחיל צמוד (פרט קטן) ונפתח לתמונה המלאה בשנייה הראשונה
    case "pull-back": {
      const e = ease3(Math.min(1, frame / (1.2 * fps)));
      return `scale(${(2.3 - 1.3 * e).toFixed(4)}) rotate(${(-(1 - e) * 4).toFixed(2)}deg)`;
    }
    // ורטיגו בלי הפרדת רקע: התקרבות עם מתיחה לרוחב, שנותנת תחושת עומק משתנה
    case "vertigo": return `scale(${(1 + 0.12 * ease3(p)).toFixed(4)}) scaleX(${(1 + 0.1 * ease3(p)).toFixed(4)})`;
    case "pulse": {
      // דופק כל חצי שנייה (בערך הקצב של רוב השירים)
      const beat = (frame / fps) % 0.5;
      return `scale(${1 + 0.06 * Math.exp(-beat * 12)})`;
    }
    default: return "";
  }
}

/** בהירות, ניגודיות, רוויה וחום כפילטר CSS */
export function adjustFilter(a?: Adjust): string {
  if (!a) return "";
  const parts: string[] = [];
  if (a.brightness) parts.push(`brightness(${(1 + a.brightness * 0.5).toFixed(2)})`);
  if (a.contrast) parts.push(`contrast(${(1 + a.contrast * 0.5).toFixed(2)})`);
  if (a.saturation) parts.push(`saturate(${Math.max(0, 1 + a.saturation).toFixed(2)})`);
  if (a.warmth > 0) parts.push(`sepia(${(a.warmth * 0.35).toFixed(2)}) hue-rotate(${(-a.warmth * 8).toFixed(1)}deg)`);
  if (a.warmth < 0) parts.push(`hue-rotate(${(-a.warmth * 18).toFixed(1)}deg) saturate(${(1 + a.warmth * 0.15).toFixed(2)})`);
  return parts.join(" ");
}

/**
 * ממלא את המסגרת בסרטון (כמו object-fit: cover), עם נקודת מיקוד: כשהסרטון רחב
 * מהמסך, focusX קובע איזה חלק ממנו נשאר בתמונה. גודל ומיקום מפורשים עובדים זהה
 * בנגן ובייצוא (רכיב הייצוא לא תומך ב-object-position).
 */
export function coverBox(asset: MediaAsset, clip: { focusX?: number; focusY?: number }, W: number, H: number): React.CSSProperties {
  return coverBoxFor(asset, W, H, clip.focusX ?? 0.5, clip.focusY ?? 0.5, "cover");
}

function coverBoxFor(asset: MediaAsset, W: number, H: number, fx: number, fy: number, fit: "cover" | "contain"): React.CSSProperties {
  if (!asset.width || !asset.height) return { width: "100%", height: "100%", objectFit: fit };
  const scale = (fit === "cover" ? Math.max : Math.min)(W / asset.width, H / asset.height);
  const w = asset.width * scale;
  const h = asset.height * scale;
  // הפנים במרכז המסגרת, אבל בלי לחשוף שוליים ריקים
  const left = fit === "contain" ? (W - w) / 2 : Math.min(0, Math.max(W - w, W / 2 - fx * w));
  const top = fit === "contain" ? (H - h) / 2 : Math.min(0, Math.max(H - h, H / 2 - fy * h));
  return { position: "absolute", left, top, width: w, height: h, maxWidth: "none", objectFit: "fill" };
}

/**
 * שכבת וידאו מעל הסרטון הראשי. הכל בנוי ממיקום וחיתוך (overflow) ולא ממסכות CSS,
 * כדי שייראה זהה בנגן ובייצוא.
 *  pip: חלון שמרכזו ב-x,y ורוחבו scale מהמסך, בצורת מלבן / מעוגל / עיגול, עם מסגרת לבנה.
 *  clone-left / clone-right: חצי מסך מהצילום השני, בלי להזיז את התמונה (אפקט תאומים).
 *  split-right / split-bottom: הסרטון השני ממלא חצי מסך (מסך מפוצל).
 */
export function VideoLayerView({ layer, asset, Video, mode, fps }: {
  layer: import("@/lib/editor/types").VideoLayer; asset: MediaAsset;
  Video: React.ComponentType<Record<string, unknown>>; mode: "html5" | "media"; fps: number;
}) {
  const { width: W, height: H } = useVideoConfig();
  const frame = useCurrentFrame();
  const common = {
    src: asset.url,
    trimBefore: Math.round(layer.in * fps),
    volume: layer.volume,
    muted: layer.volume === 0,
    ...(mode === "html5" ? { pauseWhenBuffering: true } : { objectFit: "fill" as const }),
  };
  const flip = layer.flip ? "scaleX(-1)" : undefined;
  const full = coverBoxFor(asset, W, H, 0.5, 0.5, "cover");

  if (asset.alphaPacked) {
    // אדם בלי רקע מעל הסרטון: מרכז ב-x,y, וגודל scale מהמסך (1 = כל המסך)
    const pw = W * layer.scale, ph = H * layer.scale;
    return (
      <div style={{ position: "absolute", left: layer.x * W - pw / 2, top: layer.y * H - ph / 2, width: pw, height: ph, opacity: layer.opacity, transform: flip }}>
        <AlphaVideo Video={Video} mode={mode} common={common} style={coverBoxFor(asset, pw, ph, 0.5, 0.5, "cover")} />
      </div>
    );
  }

  if (layer.layout === "clone-left" || layer.layout === "clone-right") {
    const left = layer.layout === "clone-left";
    return (
      <div style={{ position: "absolute", top: 0, height: H, width: W / 2, left: left ? 0 : W / 2, overflow: "hidden", opacity: layer.opacity }}>
        <div style={{ position: "absolute", top: 0, left: left ? 0 : -W / 2, width: W, height: H, transform: flip }}>
          <Video {...common} style={full} />
        </div>
      </div>
    );
  }
  if (layer.layout === "full" || layer.layout === "split-top") {
    // צילום מסך / תמונה / סרטון נוסף: על כל המסך או בחצי העליון. תמונה נשארת שלמה (בלי
    // חיתוך), על רקע מטושטש של עצמה, עם זום איטי עדין כדי שלא תרגיש "תקועה"
    const top = layer.layout === "split-top";
    const bw = W, bh = top ? H / 2 : H;
    const frames = Math.max(1, (layer.out - layer.in) * fps);
    const zoom = asset.still ? 1 + 0.05 * Math.min(1, frame / frames) : 1;
    const enter = Math.min(1, frame / Math.max(1, fps * 0.2));
    const fitBox = asset.still ? coverBoxFor(asset, bw * 0.94, bh * 0.94, 0.5, 0.5, "contain") : coverBoxFor(asset, bw, bh, 0.5, 0.5, "cover");
    return (
      <div style={{ position: "absolute", left: 0, top: 0, width: bw, height: bh, overflow: "hidden", opacity: layer.opacity * enter,
        borderBottom: top ? `${Math.round(W / 270)}px solid white` : undefined, backgroundColor: "#111" }}>
        {asset.still && (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            <Video {...common} volume={0} muted style={{ ...coverBoxFor(asset, bw, bh, 0.5, 0.5, "cover"), filter: `blur(${Math.round(W / 40)}px) brightness(0.55)` }} />
          </div>
        )}
        <div style={{ position: "absolute", left: asset.still ? bw * 0.03 : 0, top: asset.still ? bh * 0.03 : 0, width: asset.still ? bw * 0.94 : bw, height: asset.still ? bh * 0.94 : bh,
          transform: `${flip ?? ""} scale(${zoom * (0.92 + 0.08 * enter)})` }}>
          <Video {...common} style={{ ...fitBox, borderRadius: asset.still ? W / 60 : 0, boxShadow: asset.still ? `0 ${W / 80}px ${W / 25}px rgba(0,0,0,.5)` : undefined }} />
        </div>
      </div>
    );
  }
  if (layer.layout === "split-right" || layer.layout === "split-bottom") {
    const side = layer.layout === "split-right";
    const bw = side ? W / 2 : W, bh = side ? H : H / 2;
    return (
      <div style={{ position: "absolute", left: side ? W / 2 : 0, top: side ? 0 : H / 2, width: bw, height: bh, overflow: "hidden", opacity: layer.opacity,
        borderInlineStart: side ? `${Math.round(W / 270)}px solid white` : undefined, borderTop: side ? undefined : `${Math.round(W / 270)}px solid white` }}>
        <div style={{ position: "absolute", inset: 0, transform: flip }}>
          <Video {...common} style={coverBoxFor(asset, bw, bh, 0.5, 0.5, "cover")} />
        </div>
      </div>
    );
  }
  // חלון קטן
  const bw = Math.round(W * layer.scale);
  const ratio = layer.shape === "circle" ? 1 : asset.width && asset.height ? asset.height / asset.width : 16 / 9;
  const bh = Math.round(bw * ratio);
  const radius = layer.shape === "circle" ? bw / 2 : layer.shape === "rounded" ? W / 30 : 0;
  const border = layer.border ? Math.max(3, Math.round(W / 180)) : 0;
  return (
    <div style={{ position: "absolute", left: layer.x * W - bw / 2, top: layer.y * H - bh / 2, width: bw, height: bh, borderRadius: radius,
      overflow: "hidden", opacity: layer.opacity, boxShadow: `0 ${W / 90}px ${W / 30}px rgba(0,0,0,.45)`, border: border ? `${border}px solid white` : undefined, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", inset: 0, transform: flip }}>
        <Video {...common} style={coverBoxFor(asset, bw - border * 2, bh - border * 2, 0.5, 0.5, "cover")} />
      </div>
    </div>
  );
}

/** מאיפה הפורטל נפתח (יחסי למסך). קצת מעל המרכז: שם האצבעות בצילום חצי גוף */
export const PORTAL_AT = { x: 0.5, y: 0.42 };

/**
 * מה שמצויר מעל הקטע בזמן המעבר: טבעת אור סביב הפורטל, או נצנוצים בהיעלמות.
 * בנוי מ-div ו-SVG בלבד, כך שזהה בנגן ובייצוא.
 */
function TransitionDecor({ type, p, frame, W, H }: { type: TransitionType; p: number; frame: number; W: number; H: number }) {
  if (type === "portal") {
    const { x, y } = PORTAL_AT;
    const far = Math.hypot(Math.max(x, 1 - x) * W, Math.max(y, 1 - y) * H);
    const grow = p < 0.3 ? (p / 0.3) * 0.12 : 0.12 + Math.pow((p - 0.3) / 0.7, 2.2) * 0.88;
    const r = far * grow;
    const bw = Math.max(4, W * 0.008);
    const fade = 1 - Math.max(0, (p - 0.75) / 0.25);
    return (
      <div style={{ position: "absolute", left: x * W - r, top: y * H - r, width: r * 2, height: r * 2, borderRadius: "50%", boxSizing: "border-box",
        border: `${bw}px solid rgba(255,236,200,${(0.95 * fade).toFixed(3)})`,
        boxShadow: `0 0 ${W * 0.03}px ${W * 0.008}px rgba(255,190,120,${(0.85 * fade).toFixed(3)}), inset 0 0 ${W * 0.04}px rgba(255,210,150,${(0.7 * fade).toFixed(3)})` }} />
    );
  }
  if (type === "vanish") {
    // נצנוצים שעולים ונעלמים איפה שהאדם עמד
    const glow = Math.sin(Math.PI * p);
    const dots = Array.from({ length: 22 }, (_, i) => {
      const sx = 0.5 + Math.sin(i * 12.9898) * 0.22;
      const sy = 0.35 + ((i * 0.6180339) % 1) * 0.5 - p * 0.18 * (1 + (i % 3) * 0.4);
      const r = (0.004 + (i % 4) * 0.002) * W * (0.6 + 0.4 * Math.sin(frame * 0.9 + i));
      return <circle key={i} cx={sx * W} cy={sy * H} r={Math.max(0.5, r)} fill="#FFF6E5" opacity={(glow * (0.55 + 0.45 * ((i * 7) % 5) / 4)).toFixed(3)} />;
    });
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "visible" }}>
        {dots}
      </svg>
    );
  }
  return null;
}

const ease3 = (p: number) => { const q = Math.min(1, Math.max(0, p)); return 1 - Math.pow(1 - q, 3); };

/** סוף הקליפ כשהבא נכנס בזום דרך: התמונה "נבלעת" פנימה (מוגדלת ומטושטשת) */
function outroStyle(outro: ClipLayerProps["outro"], frame: number, duration: number): React.CSSProperties {
  if (!outro || frame < duration - outro.frames) return {};
  const q = (frame - (duration - outro.frames)) / outro.frames;
  return { transform: `scale(${(1 + 2.2 * q * q).toFixed(4)})`, filter: `blur(${(q * 16).toFixed(1)}px)` };
}

/**
 * מסגרת סביב הקטע. phone: טלפון במרכז עם פינות עגולות, מסגרת שחורה ונוטש.
 * frame-break: תמונה ממוסגרת (מסגרת לבנה) מוטה קלות, שנכנסת בקפיצה קטנה.
 */
function frameBox(effect: ClipEffect, frame: number, fps: number, W: number, H: number) {
  const enter = ease3(frame / (0.35 * fps));
  if (effect === "phone") {
    const w = W * 0.58, h = w * 2.05, border = W * 0.018;
    const lift = (1 - enter) * H * 0.08;
    return { x: (W - w) / 2, y: (H - h) / 2 + H * 0.05 + lift, w, h, border, radius: w * 0.12, rot: 0, color: "#151515" };
  }
  const w = W * 0.74, h = H * 0.6, border = W * 0.028;
  return { x: (W - w) / 2, y: H * 0.3, w, h, border, radius: W * 0.008, rot: -3 * enter, color: "#FAF6F1" };
}
