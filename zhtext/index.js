import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Jieba, TfIdf } from "@node-rs/jieba";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dictDir = join(__dirname, "dict");

const jieba = Jieba.withDict(
  readFileSync(join(dictDir, "jieba.dict.utf8")),
  readFileSync(join(dictDir, "hmm_model.utf8"))
);
const tfidf = TfIdf.withDict(readFileSync(join(dictDir, "idf.utf8")));

const MAX_LEN = 50000;
const validateLen = (text) => {
  if (text.length > MAX_LEN) throw new Error(`Text too long (max ${MAX_LEN} chars)`);
};

const server = new McpServer({
  name: "zhtext",
  version: "0.2.0",
  description: "Chinese text processing: segmentation, keyword extraction, POS tagging, text stats, language detection",
});

server.tool(
  "segment",
  "Segment Chinese text into words. Supports default and search modes.",
  { text: z.string().describe("Chinese text to segment"), mode: z.enum(["default", "search"]).default("default").describe("default: accurate, search: finer-grained for search engines") },
  async ({ text, mode }) => {
    validateLen(text);
    const tokens = mode === "search" ? jieba.cutForSearch(text) : jieba.cut(text, false);
    return { content: [{ type: "text", text: JSON.stringify({ tokens, count: tokens.length }) }] };
  }
);

server.tool(
  "keywords",
  "Extract keywords from Chinese text using TF-IDF.",
  { text: z.string(), topk: z.number().default(10).describe("Number of keywords to extract") },
  async ({ text, topk }) => {
    validateLen(text);
    const result = tfidf.extractKeywords(jieba, text, topk);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  }
);

server.tool(
  "pos_tag",
  "Part-of-speech tagging for Chinese text. Returns word + POS tag pairs.",
  { text: z.string() },
  async ({ text }) => {
    validateLen(text);
    const tags = jieba.tag(text);
    return { content: [{ type: "text", text: JSON.stringify(tags) }] };
  }
);

server.tool(
  "stats",
  "Get statistics for Chinese text: char count, word count, sentence count, top words.",
  { text: z.string() },
  async ({ text }) => {
    validateLen(text);
    const words = jieba.cut(text, false).filter(w => w.trim().length > 0);
    const sentences = text.split(/[。！？\n]+/).filter(s => s.trim().length > 0);
    const freq = {};
    for (const w of words) { if (w.length > 1) freq[w] = (freq[w] || 0) + 1; }
    const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 20);
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          chars: text.length,
          charsNoSpace: text.replace(/\s/g, "").length,
          words: words.length,
          uniqueWords: new Set(words).size,
          sentences: sentences.length,
          topWords: Object.fromEntries(topWords),
        }),
      }],
    };
  }
);

server.tool(
  "detect_language_mix",
  "Detect mixed Chinese/English content and return breakdown with percentages.",
  { text: z.string() },
  async ({ text }) => {
    validateLen(text);
    let zh = 0, en = 0, num = 0, other = 0;
    for (const ch of text) {
      if (/[\u4e00-\u9fff]/.test(ch)) zh++;
      else if (/[a-zA-Z]/.test(ch)) en++;
      else if (/[0-9]/.test(ch)) num++;
      else other++;
    }
    const total = zh + en + num + other || 1;
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          chinese: { count: zh, pct: +(zh / total * 100).toFixed(1) },
          english: { count: en, pct: +(en / total * 100).toFixed(1) },
          numbers: { count: num, pct: +(num / total * 100).toFixed(1) },
          other: { count: other, pct: +(other / total * 100).toFixed(1) },
          total,
        }),
      }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
