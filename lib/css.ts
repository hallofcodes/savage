import postcss, { type AtRule, type Rule } from "postcss";

const PROPS = new RegExp(
  "^(color|opacity|background|background-(color|image|size|position|clip)|-webkit-background-clip|-webkit-text-fill-color|" +
    "border(-(top|right|bottom|left))?(-(color|style|width))?|border(-(top|bottom)-(left|right))?-radius|outline(-(color|style|width|offset))?|" +
    "box-shadow|text-shadow|font(-(family|size|style|weight|variant))?|letter-spacing|word-spacing|line-height|" +
    "text-(align|transform|decoration|decoration-color|decoration-style|indent)|padding(-(top|right|bottom|left))?|" +
    "margin(-(top|right|bottom|left))?|gap|width|max-width|min-height|transform|transition|filter|" +
    "animation(-(name|duration|delay|timing-function|iteration-count|direction|fill-mode))?)$",
);
const FUNCS = new Set([
  "rgb",
  "rgba",
  "hsl",
  "hsla",
  "oklch",
  "oklab",
  "color-mix",
  "linear-gradient",
  "radial-gradient",
  "conic-gradient",
  "repeating-linear-gradient",
  "repeating-radial-gradient",
  "calc",
  "min",
  "max",
  "clamp",
  "var",
  "translate",
  "translatex",
  "translatey",
  "rotate",
  "scale",
  "skew",
  "skewx",
  "skewy",
  "blur",
  "brightness",
  "contrast",
  "drop-shadow",
  "grayscale",
  "hue-rotate",
  "saturate",
  "sepia",
  "invert",
  "cubic-bezier",
  "steps",
]);
export const CLASSES = [
  "page",
  "profile",
  "avatar",
  "name",
  "handle",
  "bio",
  "send-box",
  "card",
  "message",
  "comment",
  "button",
];

const PART = `\\.(?:${CLASSES.join("|")})(?::(?:hover|focus|active))?`;
const SELECTOR = new RegExp(`^${PART}(?:(?:\\s*>\\s*|\\s+)${PART})*$`);

function safe(prop: string, value: string) {
  if (!PROPS.test(prop) || value.length > 300) return false;
  if (/[\\<>{}@;]|\/\*/.test(value)) return false;
  return [...value.matchAll(/([\w-]*)\s*\(/g)].every(
    (m) => m[1] === "" || FUNCS.has(m[1].toLowerCase()),
  );
}

function decls(rule: Rule, dropped: string[]) {
  const out: string[] = [];
  rule.each((node) => {
    if (node.type === "comment") return;
    if (node.type === "decl" && safe(node.prop.toLowerCase(), node.value)) {
      out.push(
        `${node.prop.toLowerCase()}:${node.value}${node.important ? "!important" : ""}`,
      );
    } else dropped.push(node.type === "decl" ? node.prop : "nested block");
  });
  return out.join(";");
}

/** Full stylesheet for a profile. Every selector is scoped under .sv-theme. */
export function cleanSheet(input: string): { css: string; dropped: string[] } {
  const dropped: string[] = [];
  const out: string[] = [];
  try {
    for (const node of postcss.parse(input.slice(0, 5000)).nodes) {
      if (node.type === "rule") {
        const selectors = node.selectors.map((s) => s.trim());
        if (!selectors.every((s) => SELECTOR.test(s))) {
          dropped.push(node.selector);
          continue;
        }
        const scoped = selectors.map((s) =>
          /^\.page(?![\w-])/.test(s)
            ? s.replace(/^\.page/, ".sv-theme")
            : `.sv-theme ${s}`,
        );
        out.push(`${scoped.join(",")}{${decls(node, dropped)}}`);
      } else if (
        node.type === "atrule" &&
        node.name === "keyframes" &&
        /^[a-z][\w-]{0,30}$/i.test((node as AtRule).params)
      ) {
        const frames: string[] = [];
        (node as AtRule).each((f) => {
          if (
            f.type === "rule" &&
            /^(from|to|\d{1,3}%)(\s*,\s*(from|to|\d{1,3}%))*$/.test(f.selector)
          ) {
            frames.push(`${f.selector}{${decls(f, dropped)}}`);
          }
        });
        out.push(`@keyframes ${node.params}{${frames.join("")}}`);
      } else if (node.type !== "comment") {
        dropped.push(node.type === "atrule" ? `@${node.name}` : node.prop);
      }
    }
  } catch {
    return { css: "", dropped: ["CSS syntax error"] };
  }
  return { css: out.join("\n"), dropped };
}

/** Declarations only (no selectors), used for one anonymous message or comment. */
export function cleanInline(input: string): Record<string, string> {
  const style: Record<string, string> = {};
  try {
    for (const node of postcss.parse(input.slice(0, 600)).nodes) {
      if (node.type !== "decl") continue;
      const prop = node.prop.toLowerCase();
      // margin, transform and animation are reserved for the profile owner
      if (/^(margin|transform|animation)/.test(prop) || !safe(prop, node.value))
        continue;
      style[prop.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())] =
        node.value;
    }
  } catch {}
  return style;
}

export const DEFAULT_CSS = `.page { background: linear-gradient(180deg, #1a0b05, #0a0a0a); color: #fafafa; }
.name { color: #ff7a1a; }
.card { background: #171717; border: 1px solid #3f2a1d; border-radius: 16px; }
.comment { background: #222222; border-radius: 10px; }
.button { background: linear-gradient(90deg, #ff4d00, #ff9500); color: #111111; border-radius: 999px; }`;

export const THEMES: [string, string][] = [
  ["🔥 Ember", DEFAULT_CSS],
  [
    "💜 Neon",
    `.page { background: #0b0014; color: #f5d0fe; }
.name { color: #e879f9; text-shadow: 0 0 16px #d946ef; }
.card { background: #16002a; border: 1px solid #a21caf; border-radius: 16px; }
.comment { background: #250042; border-radius: 10px; }
.button { background: #d946ef; color: #16002a; border-radius: 999px; }`,
  ],
  [
    "🧊 Ice",
    `.page { background: linear-gradient(180deg, #e0f2fe, #f8fafc); color: #0c4a6e; }
.name { color: #0369a1; }
.card { background: #ffffff; border: 1px solid #bae6fd; border-radius: 16px; }
.comment { background: #f0f9ff; border-radius: 10px; }
.button { background: #0284c7; color: #ffffff; border-radius: 999px; }`,
  ],
  [
    "🖥️ Terminal",
    `.page { background: #000000; color: #4ade80; font-family: monospace; }
.card { border: 1px dashed #166534; border-radius: 4px; }
.comment { background: #052e16; }
.button { background: #22c55e; color: #000000; border-radius: 4px; }`,
  ],
];
