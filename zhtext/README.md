# zhtext (Chinese Text Processor)

## 简介
`zhtext` 是一个专门用于处理中文文本的 MCP (Model Context Protocol) Server。它提供了分词、关键词提取、词性标注、文本统计以及中英混合语言检测等功能。非常适合大语言模型在处理中文语料、进行自然语言处理或文本分析时使用。

## 安装方式
```bash
mcpize add zhtext
```

## 工具列表和参数说明

### 1. segment
将中文文本进行分词。
- `text` (string, 必填): 需要分词的中文文本。
- `mode` (string, 选填): 分词模式。`default`（默认）为精确模式，`search`为搜索引擎模式（分词更细）。

### 2. keywords
使用 TF-IDF 算法从中文文本中提取关键词。
- `text` (string, 必填): 中文文本。
- `topk` (number, 选填): 需要提取的关键词数量，默认为 10。

### 3. pos_tag
对中文文本进行词性标注。
- `text` (string, 必填): 中文文本。

### 4. stats
获取中文文本的统计信息（字数、词数、句数、高频词）。
- `text` (string, 必填): 中文文本。

### 5. detect_language_mix
检测中英文混合文本，并返回各语言字符的占比 breakdown。
- `text` (string, 必填): 需要检测的文本。

## 使用示例

```json
// 调用分词工具
{
  "name": "segment",
  "arguments": {
    "text": "小龙虾机器的MacBook Air",
    "mode": "default"
  }
}

// 调用统计工具
{
  "name": "stats",
  "arguments": {
    "text": "今天天气真好，我们去公园玩吧。"
  }
}
```

## License
MIT License
