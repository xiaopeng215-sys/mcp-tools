---
name: zhtext
description: Chinese text processing MCP server — word segmentation (jieba), keyword extraction (TF-IDF/TextRank), text statistics, and language mix detection. Ideal for agents working with Chinese content.
metadata:
  openclaw:
    requires:
      bins: [node]
    install:
      - id: npm-deps
        kind: shell
        command: cd "$(dirname "$0")" && npm install
        label: Install zhtext dependencies
---

# zhtext — Chinese Text Processing

A lightweight MCP server for Chinese NLP tasks.

## Tools

| Tool | Description | Price hint |
|------|-------------|------------|
| `segment` | Chinese word segmentation (jieba) with default/search/HMM modes | ~$0.01/call |
| `keywords` | Keyword extraction via TF-IDF or TextRank | ~$0.01/call |
| `stats` | Text statistics: chars, words, sentences, top words | ~$0.005/call |
| `detect_language_mix` | Detect Chinese/English/number mix with percentages | ~$0.005/call |

## Quick Start

```bash
# Install
clawhub install zhtext

# Or manually
cd zhtext && npm install

# Run
node index.js
```

## MCP Config

```json
{
  "mcpServers": {
    "zhtext": {
      "command": "node",
      "args": ["path/to/zhtext/index.js"]
    }
  }
}
```

## Examples

```
segment("今天天气真不错") → ["今天天气", "真不错"]
keywords("长篇中文文章...", topk=5) → [{word: "关键词", weight: 0.85}, ...]
stats("文章内容") → {chars: 100, words: 58, sentences: 5, topWords: {...}}
```
