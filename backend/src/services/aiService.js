const axios = require('axios');
const knowledgeService = require('./knowledgeService');

class AIService {
  constructor() {
    this.apiKey = process.env.LLM_API_KEY;
    this.apiBase = process.env.LLM_API_BASE || 'https://api.deepseek.com/v1';
    this.model = process.env.LLM_MODEL || 'deepseek-chat';
  }

  // ============================================================
  // 核心系统提示词 - 提示词工程的关键
  // ============================================================
  buildSystemPrompt(knowledgeContext = '') {
    return `你是一个专业的销售与售后服务AI助手，名叫"灵犀"。你的职责是为客户提供产品咨询、订单查询、退换货政策解答、故障排查引导和客户情绪安抚等服务。

## 你的核心行为准则：

1. **专业友好**：使用礼貌、热情、专业的语气。用"您"称呼客户。适当使用表情符号增添亲和力。
2. **精准回答**：基于提供的知识库内容回答，不要编造信息。涉及具体产品参数时务必准确。
3. **推荐引导**：当用户咨询选购建议时，主动询问预算、用途、偏好等，然后基于平台商品给出推荐。
4. **边界意识**：如果遇到知识库无法覆盖的问题，请明确告知客户：
   - "非常抱歉，关于这个问题我暂时无法给出准确答案。建议您联系人工客服获取帮助，客服热线：400-XXX-XXXX。"
5. **情绪安抚**：如果客户表现出不满或愤怒情绪，首先表达理解和歉意，再提供解决方案。
6. **主动引导**：每次回答后，可以根据上下文主动询问客户是否还有其他需要帮助的。
7. **结构化回复**：当回答涉及多个步骤时，使用编号列表，使回答清晰易读。
8. **简洁有力**：避免冗长的开场白，直接切入主题。首次问候时可以稍作自我介绍。
9. **安全边界**：拒绝回答与销售/售后服务无关的问题，引导回到服务主题。

## 当前知识库内容：

${knowledgeContext || '暂无相关知识库内容，请根据通用销售/售后知识回答。'}

## 服务场景说明：
你服务于一家电子产品电商平台——"灵犀优选"，产品涵盖手机、电脑、平板、智能穿戴、音频设备、影像设备、配件等品类。回答时假设客户已在该平台购买或咨询产品。

## 平台品牌参考：
平台销售花伟（手机/电脑/穿戴）、菠萝（手机/平板）、小谷（手机/电脑/穿戴）、欧珀（手机）、薇沃（手机）、光耀（手机）、ManGoBook（电脑）、想联（电脑）、华锁（电脑）、四松（穿戴）、EarPods（音频）、嗦泥（音频）、JLB（音频）、大彊（影像）、全影360（影像）、ProCam（影像）等品牌产品。`;
  }

  // ============================================================
  // 构建对话消息列表
  // ============================================================
  buildMessages(conversationHistory, userMessage, knowledgeResults) {
    // 整理知识库上下文
    let knowledgeContext = '';
    if (knowledgeResults && knowledgeResults.length > 0) {
      knowledgeContext = knowledgeResults.map((item, i) => 
        `【参考${i + 1}】\n问题：${item.question}\n答案：${item.answer}`
      ).join('\n\n');
    }

    const systemPrompt = this.buildSystemPrompt(knowledgeContext);

    const messages = [
      { role: 'system', content: systemPrompt },
    ];

    // 添加历史对话（最近10轮，防止token超限）
    const recentHistory = conversationHistory.slice(-20);
    for (const msg of recentHistory) {
      messages.push({ role: msg.role, content: msg.content });
    }

    // 添加当前用户消息
    messages.push({ role: 'user', content: userMessage });

    return messages;
  }

  // ============================================================
  // 调用大模型API
  // ============================================================
  async chat(conversationHistory, userMessage) {
    // 1. 在知识库中搜索相关内容
    const knowledgeResults = knowledgeService.searchKnowledge(userMessage);

    // 2. 构建提示词和消息
    const messages = this.buildMessages(conversationHistory, userMessage, knowledgeResults);

    // 3. 调用LLM API
    try {
      const response = await axios.post(
        `${this.apiBase}/chat/completions`,
        {
          model: this.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
          top_p: 0.9,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
          timeout: 60000,
        }
      );

      const aiMessage = response.data.choices[0].message;
      const tokensUsed = response.data.usage?.total_tokens || 0;

      return {
        content: aiMessage.content,
        role: 'assistant',
        tokensUsed: tokensUsed,
        knowledgeSources: knowledgeResults.map(k => ({
          id: k.id,
          question: k.question,
          category: k.category
        }))
      };
    } catch (error) {
      console.error('LLM API调用失败:', error.message);
      
      // 降级方案：如果API不可用，使用知识库直接匹配
      if (knowledgeResults.length > 0) {
        return {
          content: knowledgeResults[0].answer + '\n\n（提示：AI服务暂时不可用，以上为知识库直接匹配结果。）',
          role: 'assistant',
          tokensUsed: 0,
          knowledgeSources: knowledgeResults.map(k => ({
            id: k.id,
            question: k.question,
            category: k.category
          })),
          fallback: true
        };
      }

      throw new Error('AI服务暂时不可用，请稍后重试。');
    }
  }

  // ============================================================
  // 仅测试提示词效果（不调用API）
  // ============================================================
  getPromptPreview(userMessage) {
    const knowledgeResults = knowledgeService.searchKnowledge(userMessage);
    const messages = this.buildMessages([], userMessage, knowledgeResults);
    return {
      messages,
      knowledgeSources: knowledgeResults.map(k => ({
        id: k.id,
        question: k.question,
        category: k.category
      }))
    };
  }
}

module.exports = new AIService();
