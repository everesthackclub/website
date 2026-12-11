import type { ReactNode } from "react";

/* ── tiny syntax highlighter (html / css / js / terminal) ───── */

type Rule = [RegExp, string];

const HL: Record<string, Rule[]> = {
  html: [
    [/<!--[\s\S]*?-->/y, "text-[#8b9bb4] italic"],
    [/<\/?[!a-zA-Z][\w-]*/y, "text-[#ff8fa3]"],
    [/\/?>/y, "text-[#ff8fa3]"],
    [/"[^"]*"/y, "text-[#8ce99a]"],
    [/[\w-]+(?==)/y, "text-[#ffd166]"],
  ],
  css: [
    [/\/\*[\s\S]*?\*\//y, "text-[#8b9bb4] italic"],
    [/(?<=^|\n)[^\s{}][^{}\n]*(?=\s*\{)/y, "text-[#ffd166] font-bold"],
    [/[\w-]+(?=\s*:)/y, "text-[#74c0fc]"],
    [/'[^']*'|"[^"]*"/y, "text-[#8ce99a]"],
    [/#[0-9a-fA-F]{3,6}\b/y, "text-[#ffa94d]"],
    [/\b\d+(?:\.\d+)?(?:px|%|em|rem|s)?\b/y, "text-[#ffa94d]"],
    [/[{};]/y, "text-[#8b9bb4]"],
  ],
  js: [
    [/\/\/[^\n]*/y, "text-[#8b9bb4] italic"],
    [/"[^"]*"|'[^']*'/y, "text-[#8ce99a]"],
    [/\b(?:let|const|function|if|else|for|while|do|return)\b/y, "text-[#da77f2] font-bold"],
    [/\b(?:true|false)\b/y, "text-[#ffa94d]"],
    [/\b\d+(?:\.\d+)?\b/y, "text-[#ffa94d]"],
    [/\b[a-zA-Z_]\w*(?=\s*\()/y, "text-[#74c0fc]"],
  ],
  terminal: [
    [/(?<=^|\n)git\b/y, "text-[#ff8fa3] font-bold"],
    [/"[^"]*"/y, "text-[#8ce99a]"],
    [/(?<=\s)--?[\w-]+/y, "text-[#ffd166]"],
    [/https?:\/\/\S+/y, "text-[#74c0fc] underline"],
  ],
};

export function langOf(file?: string) {
  if (!file) return null;
  if (file === "terminal") return "terminal";
  const ext = file.split(".").pop();
  if (ext === "html") return "html";
  if (ext === "css") return "css";
  if (ext === "js") return "js";
  return null;
}

export function highlight(src: string, lang: string | null): ReactNode {
  const rules = lang ? HL[lang] : null;
  if (!rules) return src;
  const out: ReactNode[] = [];
  let plain = "";
  let i = 0;
  outer: while (i < src.length) {
    for (const [re, cls] of rules) {
      re.lastIndex = i;
      const m = re.exec(src);
      if (m && m[0].length) {
        if (plain) {
          out.push(plain);
          plain = "";
        }
        out.push(
          <span key={i} className={cls}>
            {m[0]}
          </span>,
        );
        i += m[0].length;
        continue outer;
      }
    }
    plain += src[i++];
  }
  if (plain) out.push(plain);
  return out;
}
