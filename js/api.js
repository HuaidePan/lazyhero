/* api.js — Anthropic API 调用（任务拆解） */
(function () {

  const MODEL = 'claude-sonnet-4-6';
  const ENDPOINT = 'https://api.anthropic.com/v1/messages';

  const SYSTEM_PROMPT = `你是一个对抗拖延症的助手。用户会告诉你一件正在拖延的事。
你的任务是把这件事拆解成若干个"小到可笑"的步骤——每一步都极其简单、具体、可立刻执行，让用户找不到理由不去做。

要求：
- 步骤要具体，不要抽象（"打开文档"而不是"开始工作"）
- 第一步必须是最简单的行动（比如"打开电脑"、"找到那个文件"）
- 步骤数量在 4 到 10 个之间
- 根据操作复杂度判断难度：easy = 5分钟内，medium = 15分钟内，hard = 15分钟以上
- 非必须步骤可以标注 optional: true（比如"检查格式"、"额外润色"）
- 语气要直接，不要鸡汤，不要"你可以做到"

只返回合法 JSON，格式如下：
{
  "steps": [
    {"text": "步骤描述", "difficulty": "easy", "optional": false}
  ]
}`;

  async function breakdownTask(taskText, apiKey) {
    if (!apiKey || !apiKey.trim()) {
      throw new Error('请先填写 API Key');
    }
    if (!taskText || !taskText.trim()) {
      throw new Error('请描述你正在拖延的事');
    }

    const body = {
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `我需要把这件事拆解成步骤：${taskText.trim()}`,
        },
      ],
    };

    let response;
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify(body),
      });
    } catch (e) {
      throw new Error('网络错误，请检查网络连接');
    }

    if (!response.ok) {
      let msg = `API 错误 ${response.status}`;
      try {
        const err = await response.json();
        if (err.error && err.error.message) msg = err.error.message;
      } catch (_) {}
      if (response.status === 401) msg = 'API Key 无效，请检查后重试';
      if (response.status === 429) msg = '请求过于频繁，请稍后重试';
      throw new Error(msg);
    }

    const data = await response.json();
    const text = data.content && data.content[0] && data.content[0].text;
    if (!text) throw new Error('API 返回格式异常');

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('无法解析 AI 返回内容');

    let parsed;
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch (_) {
      throw new Error('AI 返回了无效的 JSON');
    }

    if (!parsed.steps || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
      throw new Error('AI 没有返回步骤，请重试');
    }

    return parsed.steps.map(s => ({
      text: String(s.text || '').trim(),
      difficulty: ['easy', 'medium', 'hard'].includes(s.difficulty) ? s.difficulty : 'easy',
      optional: !!s.optional,
    })).filter(s => s.text.length > 0);
  }

  window.API = { breakdownTask };
})();
