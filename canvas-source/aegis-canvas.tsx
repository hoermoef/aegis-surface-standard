import {
  Page, Section, Text, Grid, Image, BulletList, Rows, Table, Callout, CodeBlock, Diagram, Steps,
  TableOfContents, Segmented, Toggle, Button, Properties, useGrokTheme, useState, CSSProperties, ReactNode,
} from "grok/canvas";

type St = "allowed" | "pending" | "denied" | "unfiltered";
type Surface = "windscreen" | "game" | "pc" | "linux";
type Decision = "allow" | "deny";
type Item = { id: string; label: string; detail: string };
type Req = { id: string; org: string; kind: string; purpose: string; items: Item[] };

const REQUESTS: Req[] = [
  { id: "northstar", org: "Northstar Logistics", kind: "Verified employer", purpose: "Onboarding for a new role",
    items: [
      { id: "northstar.voice", label: "Voice call", detail: "HR line may phone your number, 08:00–17:00, 30 days" },
      { id: "northstar.employment", label: "Employment history", detail: "Confirm past employers on your profile" },
      { id: "northstar.id", label: "ID verification", detail: "Yes/no match only — the number itself is never shared" },
    ] },
  { id: "meridian", org: "Meridian Bank", kind: "Verified lender", purpose: "Home-loan pre-approval",
    items: [
      { id: "meridian.credit", label: "Credit score", detail: "One-time score band, not the full report" },
      { id: "meridian.sms", label: "SMS updates", detail: "Application status messages, 60 days" },
    ] },
];
const ALL_ITEMS = REQUESTS.flatMap((r) => r.items.map((i) => ({ ...i, org: r.org })));
const BLOCKED = { calls: 14, sms: 9, emails: 31 };

function stColor(t: ReturnType<typeof useGrokTheme>, s: St): string {
  if (s === "allowed") return t.text.success;
  if (s === "pending") return t.text.warning;
  if (s === "denied") return t.text.danger;
  return t.text.accent;
}

function Glyph({ s, size = 12 }: { s: St; size?: number }) {
  const t = useGrokTheme();
  const c = stColor(t, s);
  const h = size / 2;
  let shape: ReactNode;
  if (s === "allowed") shape = <circle cx={h} cy={h} r={h - 1} fill={c} />;
  else if (s === "pending") shape = <polygon points={h + ",1 " + (size - 1) + "," + h + " " + h + "," + (size - 1) + " 1," + h} fill="none" stroke={c} strokeWidth={2} />;
  else if (s === "denied") shape = <rect x={1} y={1} width={size - 2} height={size - 2} fill={c} />;
  else shape = <polygon points={h + ",1 " + (size - 1) + "," + (size - 1) + " 1," + (size - 1)} fill={c} />;
  return <svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ flex: "none" }}>{shape}</svg>;
}

function TokenStrip() {
  const t = useGrokTheme();
  const tokens: { s: St; name: string; shape: string; rule: string }[] = [
    { s: "allowed", name: "Allowed", shape: "Filled circle", rule: "Only after an explicit owner Allow" },
    { s: "pending", name: "Pending", shape: "Hollow diamond", rule: "Waiting; behaves exactly like Denied" },
    { s: "denied", name: "Denied", shape: "Filled square", rule: "Default for everything, incl. no answer" },
    { s: "unfiltered", name: "Unfiltered", shape: "Filled triangle", rule: "Owner went public after the one warning" },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      {tokens.map((k) => (
        <div key={k.s} style={{ flex: "1 1 200px", border: "1px solid " + t.border.default, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Glyph s={k.s} size={22} />
            <span style={{ color: t.text.primary, fontWeight: t.weight.semibold, fontSize: t.font.body1.fontSize }}>{k.name}</span>
          </div>
          <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>{k.shape}</span>
          <span style={{ color: t.text.primary, fontSize: t.font.body2.fontSize }}>{k.rule}</span>
        </div>
      ))}
    </div>
  );
}

type PreviewProps = {
  surface: Surface; decisions: Record<string, Decision>; setDecision: (id: string, d: Decision) => void;
  isPublic: boolean; parked: boolean; overlay: boolean;
};

function Preview({ surface, decisions, setDecision, isPublic, parked, overlay }: PreviewProps) {
  const t = useGrokTheme();
  const stateOf = (id: string): St => isPublic ? "unfiltered" : decisions[id] === "allow" ? "allowed" : decisions[id] === "deny" ? "denied" : "pending";
  const effective = (id: string): string => {
    const s = stateOf(id);
    if (s === "unfiltered") return "Open to anyone";
    if (s === "allowed") return "Allowed";
    if (s === "denied") return "Denied";
    return "Denied until you answer";
  };
  const pending = ALL_ITEMS.filter((i) => stateOf(i.id) === "pending").length;
  const mono = t.font.mono;
  const btn = (active: boolean, kind: Decision, big: boolean, monoFace: boolean): CSSProperties => ({
    cursor: isPublic ? "default" : "pointer",
    border: "1px solid " + (active ? (kind === "allow" ? t.text.success : t.text.danger) : t.border.default),
    background: active ? (kind === "allow" ? t.fill.successSubtle : t.fill.dangerSubtle) : "transparent",
    color: t.text.primary, borderRadius: monoFace ? 4 : 999,
    padding: big ? "12px 22px" : "4px 12px", fontSize: big ? t.font.body1.fontSize : t.font.caption.fontSize,
    fontFamily: monoFace ? mono : t.font.family, opacity: isPublic ? 0.4 : 1,
  });
  const actions = (id: string, big = false, monoFace = false) => (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      <button disabled={isPublic} style={btn(decisions[id] === "allow", "allow", big, monoFace)} onClick={() => setDecision(id, "allow")}>{monoFace ? "[allow]" : "Allow"}</button>
      <button disabled={isPublic} style={btn(decisions[id] === "deny", "deny", big, monoFace)} onClick={() => setDecision(id, "deny")}>{monoFace ? "[deny]" : "Deny"}</button>
    </div>
  );
  const frame: CSSProperties = { border: "1px solid " + t.border.strong, borderRadius: 16, background: t.bg.subtle, color: t.text.primary, position: "relative", overflow: "hidden" };
  const shieldLine = isPublic ? "Filters off · Unfiltered" : "Default-Deny active · " + pending + " queued";

  if (surface === "windscreen") {
    return (
      <div style={{ ...frame, minHeight: 320, padding: 20, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 16 }}>
        <svg viewBox="0 0 400 120" width="100%" height={120} preserveAspectRatio="none" style={{ position: "absolute", top: 24, left: 0 }}>
          <line x1={0} y1={60} x2={400} y2={60} stroke={t.border.default} />
          <polygon points="150,120 195,60 205,60 250,120" fill={t.fill.secondary} />
          <line x1={200} y1={66} x2={200} y2={118} stroke={t.border.strong} strokeDasharray="8 8" />
        </svg>
        <div style={{ position: "relative", alignSelf: "center", border: "1px solid " + t.border.strong, borderRadius: 14, padding: "12px 18px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, background: t.bg.base, maxWidth: 640 }}>
          <Glyph s={isPublic ? "unfiltered" : "denied"} size={18} />
          <span style={{ fontWeight: t.weight.semibold, letterSpacing: "0.04em", fontSize: t.font.body1.fontSize }}>
            {shieldLine.toUpperCase()}{!isPublic && !parked ? " · REVIEW WHEN PARKED" : ""}
          </span>
          <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>{isPublic ? "No blocking" : BLOCKED.calls + " spam calls blocked"}</span>
          <span style={{ fontSize: 28, fontWeight: t.weight.semibold }}>{parked ? "P" : "72 km/h"}</span>
        </div>
        {parked && (
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, background: t.bg.base, borderRadius: 14, padding: 16, border: "1px solid " + t.border.default }}>
            <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>Parked · large touch targets · one request at a time</span>
            {ALL_ITEMS.map((i) => (
              <div key={i.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Glyph s={stateOf(i.id)} size={16} />
                  <span style={{ fontSize: t.font.body1.fontSize }}>{i.org} · {i.label}</span>
                </div>
                {actions(i.id, true)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (surface === "game") {
    return (
      <div style={{ ...frame, minHeight: 360, padding: 16 }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", color: t.text.tertiary, fontSize: 28 }}>+</div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, border: "1px solid " + t.border.strong, borderRadius: 10, padding: "8px 12px", background: t.bg.base }}>
          <Glyph s={isPublic ? "unfiltered" : pending > 0 ? "pending" : "denied"} size={14} />
          <span style={{ fontWeight: t.weight.semibold, fontSize: t.font.label.fontSize, letterSpacing: "0.06em" }}>AEGIS · {isPublic ? "UNFILTERED" : pending + " QUEUED"}</span>
        </div>
        <div style={{ position: "absolute", right: 12, top: 60, display: "flex", flexDirection: "column", gap: 8 }}>
          {["Comms", "Shield", "Map", "Menu"].map((w) => (
            <div key={w} style={{ width: 52, height: 40, border: "1px solid " + t.border.default, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: t.text.secondary, background: t.bg.base }}>{w}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 16, bottom: 16, fontSize: t.font.caption.fontSize, color: t.text.secondary }}>Shield 82% · Health 100%</div>
        {overlay && (
          <div style={{ position: "absolute", right: 76, top: 60, width: "min(340px, 70%)", background: t.bg.base, border: "1px solid " + t.border.strong, borderRadius: 12, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            <span style={{ fontSize: t.font.caption.fontSize, color: t.text.secondary }}>Game paused · queue overlay</span>
            {ALL_ITEMS.map((i) => (
              <div key={i.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: t.font.label.fontSize }}>
                  <Glyph s={stateOf(i.id)} size={11} />{i.org.split(" ")[0]} · {i.label}
                </div>
                {actions(i.id)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (surface === "linux") {
    const pad = (s: string, n: number) => (s + " ".repeat(n)).slice(0, n);
    return (
      <div style={{ ...frame, fontFamily: mono, fontSize: 13 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "space-between", padding: "8px 12px", borderBottom: "1px solid " + t.border.default }}>
          <span>[1] [2] [3] [4]</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Glyph s={isPublic ? "unfiltered" : "denied"} size={10} />aegis: {isPublic ? "unfiltered" : "deny-all · " + pending + " pending"}</span>
        </div>
        <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8, whiteSpace: "pre-wrap" }}>
          <span style={{ color: t.text.secondary }}>$ aegis queue --tier 4</span>
          {ALL_ITEMS.map((i) => (
            <div key={i.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
              <Glyph s={stateOf(i.id)} size={10} />
              <span>{pad(i.id, 22)}</span>
              <span style={{ color: t.text.secondary }}>{effective(i.id).toLowerCase()}</span>
              {actions(i.id, false, true)}
            </div>
          ))}
          <span style={{ color: t.text.secondary }}>blocked today: calls {BLOCKED.calls} · sms {BLOCKED.sms} · email {BLOCKED.emails}</span>
          <span style={{ color: t.text.secondary }}>policy: unanswered → deny · expiry 30d · public_override {isPublic ? "ON" : "off"}</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...frame, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
        <span style={{ fontWeight: t.weight.semibold, fontSize: t.font.heading3.fontSize }}>Requests</span>
        <span style={{ display: "flex", alignItems: "center", gap: 8, color: t.text.secondary, fontSize: t.font.caption.fontSize }}>
          <Glyph s={isPublic ? "unfiltered" : "denied"} size={12} />{shieldLine} · no answer = deny
        </span>
      </div>
      {REQUESTS.map((r) => (
        <div key={r.id} style={{ border: "1px solid " + t.border.default, borderRadius: 12, padding: 14, background: t.bg.base, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 6 }}>
            <span style={{ fontWeight: t.weight.semibold }}>{r.org}</span>
            <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>{r.kind} · {r.purpose}</span>
          </div>
          {r.items.map((i) => (
            <div key={i.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, borderTop: "1px solid " + t.border.subtle, paddingTop: 10 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: "1 1 260px" }}>
                <div style={{ paddingTop: 4 }}><Glyph s={stateOf(i.id)} size={12} /></div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span>{i.label} <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>· {effective(i.id)}</span></span>
                  <span style={{ color: t.text.secondary, fontSize: t.font.caption.fontSize }}>{i.detail}</span>
                </div>
              </div>
              {actions(i.id)}
            </div>
          ))}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: t.text.secondary, fontSize: t.font.caption.fontSize }}>
        <Glyph s={isPublic ? "unfiltered" : "denied"} size={12} />
        {isPublic ? "Filters are off. Nothing is being blocked." : "Auto-blocked this week: " + BLOCKED.calls + " spam calls · " + BLOCKED.sms + " scam SMS · " + BLOCKED.emails + " cold emails"}
      </div>
    </div>
  );
}

export default function App() {
  const [surface, setSurface] = useState<Surface>("pc");
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [pub, setPub] = useState<"off" | "warning" | "on">("off");
  const [parked, setParked] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const setDecision = (id: string, d: Decision) => setDecisions((p) => ({ ...p, [id]: d }));
  const answered = Object.keys(decisions).length;
  const allowed = Object.values(decisions).filter((d) => d === "allow").length;

  return (
    <Page width="wide" title="Aegis Surface Standard — OpenUI/UX Spec v1" summary="A proposed open standard for one default-deny consent interface that looks right on a game HUD, a windscreen, a desktop and a Linux console, and can be skinned and extended without ever bypassing the owner's consent.">
      <TableOfContents items={[
        { label: "The standard at a glance", id: "overview" },
        { label: "Core UX principles", id: "principles" },
        { label: "Adaptive density tiers", id: "tiers" },
        { label: "Visual grammar", id: "grammar" },
        { label: "Four surface concepts", id: "concepts" },
        { label: "Try it: one inbox, four surfaces", id: "prototype" },
        { label: "Mod, skin and plugin architecture", id: "architecture" },
        { label: "Path to a proposable standard", id: "roadmap" },
      ]} />

      <Section id="overview" heading="The standard at a glance">
        <Properties items={[
          { label: "Name", value: "Aegis Surface Standard — OpenUI/UX Spec v1 (short form: Aegis/1)" },
          { label: "What it governs", value: "How a consent gatekeeper looks and behaves on any surface, plus how skins, widgets and plugins attach to it" },
          { label: "Product it serves", value: "A non-profit, not-for-sale public profile: calls, SMS, email, ID and credit checks all go through it" },
          { label: "Default", value: "Deny everything. Nothing is shared or connected without an explicit owner Allow" },
          { label: "Two non-negotiables", value: "No answer = Deny. No skin, widget or plugin can render, fake or press an Allow" },
        ]} />
      </Section>

      <Section id="principles" heading="Core UX principles">
        <Rows rows={[
          { lead: "1", title: "Default-Deny", detail: "Calls, SMS, email, ID, credit score: closed until the owner opens a specific item for a specific organisation." },
          { lead: "2", title: "Calm Queue", detail: "Requests never ring, pop up or count down. They wait in Requests until the owner chooses to look." },
          { lead: "3", title: "Granular Consent", detail: "Each request is split into items (voice call, employment, ID match, credit score). Each item is allowed or denied on its own, with a scope and an end date." },
          { lead: "4", title: "No Answer = Deny", detail: "Unanswered items behave exactly like Denied, and close as Denied when the request expires (30 days by default)." },
          { lead: "5", title: "Single-Warning Public Override", detail: "Owners may go public and unfiltered. They see one blunt warning, once. After that, it is their call." },
          { lead: "6", title: "Verified Organisations", detail: "Companies keep verified employment and partner details. Requests from unverified senders are auto-blocked, never queued." },
          { lead: "7", title: "Consent Is Core-Owned", detail: "Skins change how things look; only the core renders and records a decision." },
        ]} />
      </Section>

      <Section id="tiers" heading="Adaptive density tiers">
        <Table
          columns={["Tier", "Surfaces", "Shows at most", "Input", "Consent actions"]}
          rows={[
            ["1 · Glance", "Windscreen AR, helmet visor, watch", "One status line, 3 tokens", "None while moving; voice “later”", { text: "Locked until parked", tone: "danger" }],
            ["2 · Overlay", "Game HUD, stream overlay, VR", "Edge badge + one dockable panel", "Hotkey, controller", "Only when the game is paused or overlay opened"],
            ["3 · Interactive", "PC menu, phone, app skin", "Full inbox, per-item detail", "Pointer, touch, keyboard", { text: "Full per-item Allow / Deny", tone: "success" }],
            ["4 · Power", "Linux console, tiling WM", "Consent graph, config, audit log", "Keyboard, CLI", "Full, plus owner-written rules"],
          ]}
        />
        <Text>Every surface declares its tier. The same request data renders at each tier; higher tiers add detail, never different rules.</Text>
      </Section>

      <Section id="grammar" heading="Visual grammar">
        <TokenStrip />
        <Table
          columns={["Rule", "Spec"]}
          rows={[
            ["Never colour alone", "Every state carries shape + word + colour, so it survives colour-blindness, monochrome HUDs and bright sun"],
            ["Contrast", "7:1 for text on Tier 1–2 (AAA); 4.5:1 on Tier 3–4. Skins that fail the check are refused at load"],
            ["Glance legibility", "Tier 1 glyphs at least 24 px at 1080p equivalent; one line; uppercase tracking +4%"],
            ["Busy backgrounds", "2 px dark scrim or glass blur behind every HUD element; luminance-adaptive brightness on AR"],
            ["Calm motion", "No flashing, pulsing or shaking for requests; a single 200 ms fade when a count changes"],
            ["Reserved meaning", "Skins may re-tint tokens but keep their order and shapes; Denied can never look like Allowed"],
          ]}
        />
      </Section>

      <Section id="concepts" heading="Four surface concepts">
        <Text>One design language across all four: midnight glass, cyan hairlines, the hexagon shield, and the four state shapes.</Text>
        <Grid columns={2}>
          <Section heading="1 · Game interface / HUD">
            <Image src="asset:aegis-game.jpg" alt="First-person game view with a small Aegis 3 queued badge in the top-left corner and a widget dock on the right edge" ratio="1280/720" />
            <BulletList items={[
              "Tier 2: shield badge top-left, widget dock on the right edge, centre kept clear",
              "Pending shows as a count and a diamond, never a sound or popup",
              "Queue overlay opens on a hotkey and pauses the game",
              "Slots: edge.left, edge.right, corner.tl, minimap.tr",
            ]} />
          </Section>
          <Section heading="2 · Windscreen / helmet HUD">
            <Image src="asset:aegis-windscreen.jpg" alt="Driver view at dusk with a translucent windscreen projection reading Default-Deny Active, 2 requests queued, review when parked, and 4 spam blocked" ratio="1280/720" />
            <BulletList items={[
              "Tier 1: one line, below the sightline, over a dark glass strip",
              "Copy is status only: Default-Deny Active · 2 Requests Queued · Review When Parked",
              "All consent controls are locked while the vehicle moves",
              "Slots: strip.left, strip.centre (speed, nav), strip.right",
            ]} />
          </Section>
          <Section heading="3 · PC screen menu">
            <Image src="asset:aegis-pc.jpg" alt="Desktop app showing a Requests inbox with Northstar Logistics, Meridian Bank pending with no answer equals deny, auto-blocked spam, and a customise drawer" ratio="1280/720" />
            <BulletList items={[
              "Tier 3: one card per organisation, one row per item, Allow and Deny beside each",
              "Pending reads “No answer = Deny” — no deadline pressure",
              "Customise drawer: themes and draggable widgets, never consent controls",
              "Slots: sidebar, inbox.header, drawer.widgets, footer.status",
            ]} />
          </Section>
          <Section heading="4 · Linux visualisation">
            <Image src="asset:aegis-linux.jpg" alt="Tiling Linux desktop with a live consent graph, a config.toml theme file and a plugin list marked read-only or intent-only" ratio="1280/720" />
            <BulletList items={[
              "Tier 4: consent graph with the owner at the centre, edges in state shapes and colours",
              "Theme and plugins in plain-text config; each plugin shows its permission class",
              "Status-bar widget: aegis: deny-all · 2 pending",
              "Slots: bar.start, bar.end, tile.any, notification daemon (counts only)",
            ]} />
          </Section>
        </Grid>
      </Section>

      <Section id="prototype" heading="Try it: one inbox, four surfaces" actions={
        <Segmented<Surface> value={surface} onChange={setSurface} options={[
          { value: "windscreen", label: "Windscreen AR" },
          { value: "game", label: "Game HUD" },
          { value: "pc", label: "PC menu" },
          { value: "linux", label: "Linux tiling" },
        ]} />
      }>
        <Text>Same data, same rules, four skins. Answer some items, leave others alone, and switch surfaces: unanswered items stay Denied everywhere.</Text>
        {surface === "windscreen" && <Toggle label="Vehicle parked (unlocks review)" value={parked} onChange={setParked} />}
        {surface === "game" && <Toggle label="Open queue overlay (pauses game)" value={overlay} onChange={setOverlay} />}
        <Preview surface={surface} decisions={decisions} setDecision={setDecision} isPublic={pub === "on"} parked={parked} overlay={overlay} />
        <Text>{"Answered " + answered + " of " + ALL_ITEMS.length + " · Allowed " + allowed + " · Everything else is Denied" + (pub === "on" ? " — but filters are off, so nothing is blocked." : ".")}</Text>
        <Toggle label="Go public / unfiltered" value={pub !== "off"} onChange={(v: boolean) => setPub(v ? (pub === "on" ? "on" : "warning") : "off")} />
        {pub === "warning" && (
          <Callout tone="danger" lead="One warning, and only one.">
            Going public turns off every filter. Anyone can call, text, email or query whatever you publish, and what they collect while you are public cannot be pulled back. You will not be warned again.
          </Callout>
        )}
        {pub === "warning" && <Button label="I understand — go unfiltered" variant="primary" onClick={() => setPub("on")} />}
        {pub === "warning" && <Button label="Keep Default-Deny" variant="quiet" onClick={() => setPub("off")} />}
        <Button label="Reset demo" variant="quiet" icon="refresh" onClick={() => { setDecisions({}); setPub("off"); setParked(false); setOverlay(false); }} />
      </Section>

      <Section id="architecture" heading="Mod, skin and plugin architecture">
        <Diagram direction="horizontal" nodes={[
          { id: "vault", label: "Profile vault", detail: "Owner data, encrypted" },
          { id: "engine", label: "Consent engine", detail: "Decisions, expiry, audit" },
          { id: "runtime", label: "Surface runtime", detail: "Tier, slots, core consent UI" },
          { id: "skin", label: "Skins", detail: "Theme tokens only" },
          { id: "widgets", label: "Widgets", detail: "Sandboxed, read-only" },
          { id: "plugins", label: "Plugins", detail: "Intent-only" },
        ]} edges={[
          { from: "vault", to: "engine" },
          { from: "engine", to: "runtime" },
          { from: "skin", to: "runtime", label: "styles" },
          { from: "widgets", to: "runtime", label: "reads counts" },
          { from: "plugins", to: "runtime", label: "asks", dashed: true },
        ]} />
        <Table
          columns={["Capability", "Read-only widget", "Intent-only plugin", "Core"]}
          rows={[
            ["Shield state, pending count", "Yes", "Yes", "Yes"],
            ["Request details (org, items)", "No", "Only via core view it opens", "Yes"],
            ["Open Requests, filter, sort", "No", "Yes, as an intent", "Yes"],
            ["Render Allow / Deny controls", { text: "Never", tone: "danger" }, { text: "Never", tone: "danger" }, "Yes"],
            ["Record a decision", { text: "Never", tone: "danger" }, { text: "Never", tone: "danger" }, "Owner action only"],
            ["Go public override", { text: "Never", tone: "danger" }, { text: "Never", tone: "danger" }, "Owner + one warning"],
            ["Network access", "No", "Declared hosts, no profile data", "Yes"],
          ]}
        />
        <Grid columns={2}>
          <Section heading="Widget manifest">
            <CodeBlock language="json">{JSON.stringify({
              aegis: "surface/1",
              id: "org.example.queue-ring",
              kind: "widget",
              name: "Queue Ring",
              tiers: [2, 3, 4],
              slots: ["edge.right", "bar.end", "drawer.widgets"],
              permissions: { read: ["shield.state", "queue.count"], intents: ["open.requests"] },
              network: [],
              tokens: { uses: ["state.pending", "surface.glass", "accent"] },
            }, null, 2)}</CodeBlock>
          </Section>
          <Section heading="Skin theme tokens">
            <CodeBlock language="toml">{[
              "[skin]",
              "name = \"midnight-glass\"",
              "standard = \"aegis/1\"",
              "",
              "[surface]",
              "glass = \"#0B1426CC\"",
              "hairline = \"#3FE0FF\"",
              "blur_px = 12",
              "radius = 14",
              "",
              "[state]  # shapes are fixed by the standard",
              "allowed = \"#2BD9A8\"",
              "pending = \"#F5B23D\"",
              "denied = \"#E5484D\"",
              "unfiltered = \"#E04FD0\"",
              "",
              "[density]",
              "tier1_min_glyph_px = 24",
              "motion = \"calm\"  # calm | off",
            ].join("\n")}</CodeBlock>
          </Section>
        </Grid>
        <Text>At load, the runtime checks every skin for contrast and state order, and every widget against its manifest. Anything that fails is refused and the default skin is used.</Text>
      </Section>

      <Section id="roadmap" heading="Path to a proposable standard">
        <Steps steps={[
          { title: "Publish the spec draft", detail: "Principles, tiers, tokens, slot names and manifest schema as an open document under a permissive licence" },
          { title: "Reference runtime", detail: "One open-source surface runtime with the four reference skins shown here" },
          { title: "Conformance suite", detail: "Automated contrast, state-order and sandbox tests any skin or widget must pass" },
          { title: "Pilot surfaces", detail: "A desktop app and a Linux bar widget first; game overlay next; vehicle HUD with a car or helmet partner last" },
          { title: "Governance", detail: "Steering group under the non-profit, with public change requests and versioned releases" },
        ]} />
      </Section>
    </Page>
  );
}
