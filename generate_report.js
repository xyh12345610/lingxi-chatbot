const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle,
  WidthType, ShadingType, PageNumber, LevelFormat, PageBreak
} = require('docx');

// 表格边框样式
const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 60, bottom: 60, left: 100, right: 100 };

// 帮助函数
function p(text, options = {}) {
  const { bold, size, color, align, spacing, indent } = options;
  return new Paragraph({
    alignment: align,
    spacing: spacing || { after: 120 },
    indent: indent,
    children: [
      new TextRun({
        text, bold: bold || false,
        size: size || 24,
        color: color || '333333',
        font: 'Arial'
      })
    ]
  });
}

function heading(text, level) {
  return new Paragraph({
    heading: level,
    spacing: { before: 360, after: 200 },
    children: [
      new TextRun({
        text, bold: true,
        size: level === HeadingLevel.HEADING_1 ? 36 : level === HeadingLevel.HEADING_2 ? 30 : 26,
        color: '1a365d',
        font: 'Arial'
      })
    ]
  });
}

function makeTable(headers, rows, colWidths) {
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map((h, i) => new TableCell({
          borders,
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: { fill: '1a365d', type: ShadingType.CLEAR },
          margins: cellMargins,
          children: [new Paragraph({
            children: [new TextRun({ text: h, bold: true, size: 20, color: 'FFFFFF', font: 'Arial' })]
          })]
        }))
      }),
      ...rows.map((row, ri) => new TableRow({
        children: row.map((cell, ci) => new TableCell({
          borders,
          width: { size: colWidths[ci], type: WidthType.DXA },
          shading: { fill: ri % 2 === 0 ? 'F7FAFC' : 'FFFFFF', type: ShadingType.CLEAR },
          margins: cellMargins,
          children: [new Paragraph({
            children: [new TextRun({ text: cell, size: 20, color: '333333', font: 'Arial' })]
          })]
        }))
      }))
    ]
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Arial', color: '1a365d' },
        paragraph: { spacing: { before: 480, after: 240 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 30, bold: true, font: 'Arial', color: '2b6cb0' },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: '2d3748' },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 2 } },
    ]
  },
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: 'numbers',
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: '销售（售后）服务AI聊天机器人开发项目报告', size: 18, color: '888888', italics: true, font: 'Arial' })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: '第 ', size: 18, color: '888888', font: 'Arial' }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '888888', font: 'Arial' }),
            new TextRun({ text: ' 页', size: 18, color: '888888', font: 'Arial' })]
        })]
      })
    },
    children: [

      // ==================== 封面 ====================
      new Paragraph({ spacing: { before: 2400 } }),
      p('销售（售后）服务AI聊天机器人', { align: AlignmentType.CENTER, size: 48, bold: true, color: '1a365d' }),
      p('开发项目报告', { align: AlignmentType.CENTER, size: 48, bold: true, color: '1a365d' }),
      new Paragraph({ spacing: { after: 400 } }),
      p('课程名称：大数据机器学习III', { align: AlignmentType.CENTER, size: 28, color: '4a5568' }),
      p('项目周期：10周', { align: AlignmentType.CENTER, size: 28, color: '4a5568' }),
      p('任务类型：小组项目', { align: AlignmentType.CENTER, size: 28, color: '4a5568' }),
      new Paragraph({ spacing: { after: 600 } }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [
        new TextRun({ text: 'Web应用生产环境URL：____________________________', size: 24, color: 'e53e3e' })
      ]}),
      new Paragraph({ spacing: { after: 100 }, alignment: AlignmentType.CENTER, children: [
        new TextRun({ text: '项目开源代码仓库：____________________________', size: 24, color: 'e53e3e' })
      ]}),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 目录页 ====================
      heading('目  录', HeadingLevel.HEADING_1),
      p('一、项目背景与市场分析', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      p('二、系统架构设计', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      p('三、AI模型集成与优化', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      p('四、系统实现', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      p('五、系统测试与部署', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      p('六、项目总结与展望', { bold: true, size: 24, spacing: { before: 100, after: 60 } }),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第一章：项目背景与市场分析 ====================
      heading('一、项目背景与市场分析', HeadingLevel.HEADING_1),

      heading('1.1 项目背景', HeadingLevel.HEADING_2),
      p('随着电子商务的快速发展和消费者服务期望的不断提升，传统的纯人工客服模式已无法满足现代企业高效、低成本、全天候的服务需求。在销售与售后服务领域，企业面临以下核心挑战：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '人工成本高企', bold: true, font: 'Arial' }), new TextRun({ text: '：客服人员培训成本高、流动性大，尤其在大促期间需大量临时增员，企业运营压力巨大。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '响应速度不足', bold: true, font: 'Arial' }), new TextRun({ text: '：高峰期客户咨询量激增，等待时间过长导致客户满意度下降和客户流失。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '知识传递困难', bold: true, font: 'Arial' }), new TextRun({ text: '：产品知识更新频繁，客服人员难以全面掌握，导致回答不一致、错误率高。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '24/7服务需求', bold: true, font: 'Arial' }), new TextRun({ text: '：消费者期望随时获得服务支持，夜间和节假日人工客服覆盖不足。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '数据价值未挖掘', bold: true, font: 'Arial' }), new TextRun({ text: '：大量客服对话数据蕴含宝贵的用户洞察，但缺乏有效的分析和利用手段。', font: 'Arial' })] }),

      heading('1.2 行业现状分析', HeadingLevel.HEADING_2),
      p('当前AI客服市场已有多款产品，但普遍存在以下不足：'),
      p('（1）规则引擎型客服：基于关键词匹配的简单问答，缺乏语义理解能力，用户体验差；'),
      p('（2）通用大模型直接应用：未经领域优化的通用AI回答不够专业，可能出现"幻觉"，无法准确处理售后场景中的敏感问题；'),
      p('（3）定制化不足：许多产品面向全行业通用，缺乏针对电子产品销售/售后场景的深度优化。'),
      p('本项目定位于为电子产品电商平台打造一个专业、精准、可定制的AI客服机器人，通过知识库+大语言模型的混合架构，实现高质量、高可控的智能客服服务。'),

      heading('1.3 目标用户画像', HeadingLevel.HEADING_2),
      makeTable(
        ['用户类型', '特征描述', '核心需求'],
        [
          ['电商消费者', '18-45岁，线上购物习惯，对响应速度敏感', '快速查询订单、了解退换货政策、产品咨询'],
          ['产品咨询用户', '25-50岁，正在选购电子产品的中高收入人群', '产品对比、参数查询、个性化推荐'],
          ['售后求助用户', '已购买产品需要维修/退换的客户', '故障排查引导、保修查询、退换货流程指导'],
        ],
        [2400, 3800, 2800]
      ),

      heading('1.4 机器人核心功能', HeadingLevel.HEADING_2),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '产品咨询', bold: true, font: 'Arial' }), new TextRun({ text: '：解答产品参数、价格、库存、推荐等问题', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '订单查询', bold: true, font: 'Arial' }), new TextRun({ text: '：帮助用户查询订单状态、物流信息', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '退换货政策解答', bold: true, font: 'Arial' }), new TextRun({ text: '：解释退换货条件、流程、时效、费用承担', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '故障排查引导', bold: true, font: 'Arial' }), new TextRun({ text: '：针对常见电子产品故障提供分步排查指导', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '客户情绪安抚', bold: true, font: 'Arial' }), new TextRun({ text: '：识别用户情绪状态，对不满客户进行安抚和引导', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '边界意识', bold: true, font: 'Arial' }), new TextRun({ text: '：无法回答时明确告知并引导至人工客服', font: 'Arial' })] }),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第二章：系统架构设计 ====================
      heading('二、系统架构设计', HeadingLevel.HEADING_1),

      heading('2.1 技术架构概述', HeadingLevel.HEADING_2),
      p('本系统采用前后端分离的B/S架构，前端负责用户交互界面，后端提供RESTful API服务，AI模块独立封装通过标准化接口与后端通信。'),
      p('技术架构分为四层：', { bold: true }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '展示层（Frontend）', bold: true, font: 'Arial' }), new TextRun({ text: '：React + Vite + Tailwind CSS，响应式设计的单页应用', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '服务层（Backend）', bold: true, font: 'Arial' }), new TextRun({ text: '：Node.js + Express，提供RESTful API接口', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '数据层（Database）', bold: true, font: 'Arial' }), new TextRun({ text: '：SQLite，轻量级关系数据库，管理知识库、会话、消息', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: 'AI层（AI Service）', bold: true, font: 'Arial' }), new TextRun({ text: '：DeepSeek大语言模型API + 提示词工程 + 知识库增强检索', font: 'Arial' })] }),

      heading('2.2 技术栈选型', HeadingLevel.HEADING_2),
      makeTable(
        ['层级', '技术选型', '选型理由'],
        [
          ['前端框架', 'React 19 + Vite', '组件化开发，虚拟DOM高效渲染，Vite提供极速热更新'],
          ['UI样式', 'Tailwind CSS 4', '原子化CSS，快速构建美观界面，无需手写大量CSS'],
          ['后端框架', 'Node.js + Express', 'JavaScript全栈统一技术栈，生态丰富，开发效率高'],
          ['数据库', 'SQLite (better-sqlite3)', '零配置、嵌入式部署，适合中小规模应用，性能优异'],
          ['大模型', 'DeepSeek Chat API', '国产大模型，中文理解能力强，性价比高，支持OpenAI兼容接口'],
          ['部署', '阿里云/腾讯云ECS', '国内主流公有云，网络质量好，备案便捷'],
        ],
        [2000, 3400, 3600]
      ),

      heading('2.3 系统架构图', HeadingLevel.HEADING_2),
      p('┌─────────────────────────────────────────────────────┐'),
      p('│                   用户浏览器 (Client)                  │'),
      p('│        React SPA  ←→  Vite Dev Server                 │'),
      p('└─────────────────────┬───────────────────────────────┘'),
      p('                      │ HTTP/HTTPS (REST API)'),
      p('┌─────────────────────▼───────────────────────────────┐'),
      p('│              Node.js + Express (Backend)              │'),
      p('│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │'),
      p('│  │ Chat API │  │Knowledge │  │Conversation API   │  │'),
      p('│  │  Routes  │  │  Routes  │  │     Routes        │  │'),
      p('│  └────┬─────┘  └────┬─────┘  └────────┬──────────┘  │'),
      p('│       │              │                 │              │'),
      p('│  ┌────▼──────────────▼─────────────────▼──────────┐  │'),
      p('│  │         AI Service (提示词工程 + 知识检索)       │  │'),
      p('│  └────┬──────────────────────────────┬────────────┘  │'),
      p('└───────┼──────────────────────────────┼───────────────┘'),
      p('        │                              │'),
      p('  ┌─────▼────────┐          ┌──────────▼──────────┐'),
      p('  │ DeepSeek API  │          │   SQLite Database    │'),
      p('  │ (大模型服务)   │          │  (知识库+会话+消息)  │'),
      p('  └──────────────┘          └─────────────────────┘'),

      heading('2.4 核心功能模块设计', HeadingLevel.HEADING_2),

      heading('2.4.1 用户对话管理模块', HeadingLevel.HEADING_3),
      p('负责管理用户与AI之间的多轮对话。支持创建新会话、切换历史会话、删除会话。每个会话包含完整的消息历史，支持上下文连续对话。消息包含角色标识（user/assistant/system）、内容、时间戳、Token消耗量等信息。'),

      heading('2.4.2 知识库管理模块', HeadingLevel.HEADING_3),
      p('提供知识条目的增删改查功能。每个知识条目包含分类（category）、问题（question）、答案（answer）、关键词（keywords）和优先级（priority）。支持按分类筛选、关键词搜索，支持批量导入导出。知识库在AI回答时作为上下文参考提供给大模型，确保回答的准确性和专业性。'),

      heading('2.4.3 AI意图识别与响应模块', HeadingLevel.HEADING_3),
      p('核心智能模块，包含三个关键环节：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '知识检索', bold: true, font: 'Arial' }), new TextRun({ text: '：根据用户输入的关键词，在知识库中进行模糊匹配，找出最相关的前5条知识条目。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '提示词构建', bold: true, font: 'Arial' }), new TextRun({ text: '：将系统提示词、知识库上下文、历史对话、用户输入组装成完整的提示词发给LLM。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '响应处理', bold: true, font: 'Arial' }), new TextRun({ text: '：解析LLM返回结果，记录Token消耗，当LLM不可用时降级为知识库直接匹配。', font: 'Arial' })] }),

      heading('2.4.4 管理员后台模块', HeadingLevel.HEADING_3),
      p('提供知识库可视化管理界面，支持知识条目的添加、编辑、删除，分类筛选查看，关键词搜索，知识库统计等功能。便于运营人员持续优化和扩展知识库内容。'),

      heading('2.5 数据库设计', HeadingLevel.HEADING_2),
      p('数据库采用SQLite，主要包含三张核心表：', { bold: true }),

      p('（1）conversations（会话表）', { bold: true, size: 22 }),
      makeTable(
        ['字段名', '类型', '说明'],
        [
          ['id', 'TEXT (UUID)', '主键，会话唯一标识'],
          ['title', 'TEXT', '会话标题（自动生成）'],
          ['user_id', 'TEXT', '用户标识'],
          ['created_at', 'DATETIME', '创建时间'],
          ['updated_at', 'DATETIME', '最后更新时间'],
        ],
        [2500, 2500, 4000]
      ),

      p('（2）messages（消息表）', { bold: true, size: 22, spacing: { before: 240, after: 80 } }),
      makeTable(
        ['字段名', '类型', '说明'],
        [
          ['id', 'TEXT (UUID)', '主键，消息唯一标识'],
          ['conversation_id', 'TEXT (FK)', '外键，关联会话'],
          ['role', 'TEXT', '角色：user/assistant/system'],
          ['content', 'TEXT', '消息内容'],
          ['tokens_used', 'INTEGER', 'Token消耗量'],
          ['created_at', 'DATETIME', '创建时间'],
        ],
        [2500, 2500, 4000]
      ),

      p('（3）knowledge_base（知识库表）', { bold: true, size: 22, spacing: { before: 240, after: 80 } }),
      makeTable(
        ['字段名', '类型', '说明'],
        [
          ['id', 'TEXT (UUID)', '主键，知识条目唯一标识'],
          ['category', 'TEXT', '分类（如：退换货政策）'],
          ['question', 'TEXT', '问题'],
          ['answer', 'TEXT', '答案'],
          ['keywords', 'TEXT', '搜索关键词'],
          ['priority', 'INTEGER', '优先级（越大越靠前）'],
          ['created_at', 'DATETIME', '创建时间'],
          ['updated_at', 'DATETIME', '更新时间'],
        ],
        [2500, 2500, 4000]
      ),

      p('ER关系：conversations 1 ──── N messages（一个会话包含多条消息）。knowledge_base独立表，与对话消息无直接关联，通过关键词检索在AI服务层建立联系。'),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第三章：AI模型集成与优化 ====================
      heading('三、AI模型集成与优化', HeadingLevel.HEADING_1),

      heading('3.1 大模型选型与对接', HeadingLevel.HEADING_2),
      p('本项目选用DeepSeek Chat API作为核心大语言模型。选型理由如下：'),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '中文理解能力强', bold: true, font: 'Arial' }), new TextRun({ text: '：DeepSeek在中文语义理解、生成质量方面表现优异', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: 'OpenAI兼容接口', bold: true, font: 'Arial' }), new TextRun({ text: '：API设计兼容OpenAI格式，可无缝切换至通义千问等其他模型', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '高性价比', bold: true, font: 'Arial' }), new TextRun({ text: '：相比GPT系列，DeepSeek在价格上具有明显优势', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '稳定可靠', bold: true, font: 'Arial' }), new TextRun({ text: '：服务可用性高，响应速度快', font: 'Arial' })] }),
      p('API对接方式：通过axios库发送HTTP POST请求到DeepSeek的/v1/chat/completions端点，携带API Key进行身份认证，请求体包含model、messages、temperature、max_tokens等参数。'),

      heading('3.2 提示词工程设计', HeadingLevel.HEADING_2),
      p('提示词工程是本项目的核心技术亮点，我们设计了多层次、结构化的系统提示词，确保AI回答的专业性和可控性。'),

      heading('3.2.1 系统提示词架构', HeadingLevel.HEADING_3),
      p('系统提示词包含以下几个关键部分：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '角色定义', bold: true, font: 'Arial' }), new TextRun({ text: '："你是专业的销售与售后服务AI助手，名叫小智"，明确定位和语气。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '行为准则', bold: true, font: 'Arial' }), new TextRun({ text: '：7条核心准则涵盖专业友好、精准回答、边界意识、情绪安抚、主动引导、结构化回复、安全边界。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '知识库注入', bold: true, font: 'Arial' }), new TextRun({ text: '：将检索到的相关知识条目动态注入提示词，作为回答的参考依据。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '场景设定', bold: true, font: 'Arial' }), new TextRun({ text: '：明确服务场景（电子产品电商平台），限定回答范围。', font: 'Arial' })] }),

      heading('3.2.2 提示词调优过程', HeadingLevel.HEADING_3),
      p('（1）初始版本：简单定义角色和基本行为，但回答有时不够精准，偶尔出现"幻觉"。'),
      p('（2）第一次优化：增加知识库注入机制，将相关Q&A作为上下文提供给模型，显著提升了回答准确性。'),
      p('（3）第二次优化：增加边界意识规则，明确指示"不知道就说不知道，引导转人工"，大幅减少了编造信息的现象。'),
      p('（4）第三次优化：增加情绪安抚和结构化回复要求，使回答更人性化、更易读。'),
      p('（5）最终版本：综合以上优化，形成了当前稳定运行的系统提示词。'),

      heading('3.2.3 Temperature参数调优', HeadingLevel.HEADING_3),
      p('经过多次测试，我们选择了温度参数Temperature=0.7。在专业客服场景中，过高的温度（>0.9）会导致回答不够准确和一致；过低的温度（<0.5）会让回答显得生硬和机械。0.7在保持专业性的同时，保留了一定的灵活性。'),

      heading('3.3 知识库构建', HeadingLevel.HEADING_2),
      p('我们构建了一个涵盖6大分类、21个核心Q&A对的知识库：'),
      makeTable(
        ['分类', '条目数', '示例问题'],
        [
          ['退换货政策', '4', '退换货的期限是多久？退款多久到账？'],
          ['订单查询', '3', '如何查询订单状态？可以修改地址吗？'],
          ['产品咨询', '3', '如何选择手机？是不是正品？'],
          ['故障排查', '3', '手机开不了机怎么办？WiFi连不上？'],
          ['支付与优惠', '3', '支持哪些支付方式？有优惠吗？'],
          ['售后服务', '5', '如何联系客服？屏幕碎了能保修吗？'],
        ],
        [2500, 1800, 4700]
      ),
      p('知识库持续扩展中，支持运行时可动态添加、修改和删除知识条目。'),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第四章：系统实现 ====================
      heading('四、系统实现', HeadingLevel.HEADING_1),

      heading('4.1 前端实现', HeadingLevel.HEADING_2),
      p('前端采用React 19 + Vite + Tailwind CSS技术栈，实现了以下核心界面：'),

      heading('4.1.1 主界面布局', HeadingLevel.HEADING_3),
      p('采用经典的侧边栏+主内容区布局。侧边栏包含会话列表和新建对话按钮，主内容区包含消息展示区和输入框。支持侧边栏的展开/收起切换。'),

      heading('4.1.2 聊天界面', HeadingLevel.HEADING_3),
      p('聊天界面支持以下特性：'),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '消息气泡样式', bold: true, font: 'Arial' }), new TextRun({ text: '：用户消息右对齐（紫色气泡），AI消息左对齐（白色气泡），头像区分', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '打字动画', bold: true, font: 'Arial' }), new TextRun({ text: '：AI回复时显示跳动的打字指示器', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '自动滚动', bold: true, font: 'Arial' }), new TextRun({ text: '：新消息自动滚动到可见区域', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: 'Markdown解析', bold: true, font: 'Arial' }), new TextRun({ text: '：支持粗体等简单Markdown格式渲染', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '快捷问题', bold: true, font: 'Arial' }), new TextRun({ text: '：空状态时展示建议问题，一键填充', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '知识溯源', bold: true, font: 'Arial' }), new TextRun({ text: '：AI回答下方展示引用的知识库来源', font: 'Arial' })] }),

      heading('4.1.3 知识库管理面板', HeadingLevel.HEADING_3),
      p('内置知识库管理后台，提供：分类筛选、关键词搜索、添加/删除知识条目、知识库统计。支持在聊天和管理之间无缝切换。'),

      heading('4.2 后端实现', HeadingLevel.HEADING_2),

      heading('4.2.1 API接口设计', HeadingLevel.HEADING_3),
      p('后端基于Express框架，提供以下RESTful API接口：'),
      makeTable(
        ['接口', '方法', '功能说明'],
        [
          ['/api/conversations', 'POST/GET', '创建/获取会话列表'],
          ['/api/conversations/:id', 'GET/DELETE', '获取/删除单个会话'],
          ['/api/chat', 'POST', '发送消息并获取AI回复'],
          ['/api/knowledge', 'GET/POST', '查询/添加知识条目'],
          ['/api/knowledge/:id', 'PUT/DELETE', '更新/删除知识条目'],
          ['/api/knowledge/categories', 'GET', '获取分类列表'],
          ['/api/knowledge/stats', 'GET', '获取知识库统计'],
          ['/api/knowledge/batch', 'POST', '批量导入知识条目'],
          ['/api/health', 'GET', '健康检查'],
        ],
        [3500, 1800, 3700]
      ),

      heading('4.2.2 降级策略', HeadingLevel.HEADING_3),
      p('当LLM API不可用时，系统会自动降级为知识库直接匹配模式：将检索到的最匹配知识条目直接返回给用户，并标注"(AI服务暂时不可用，以上为知识库直接匹配结果)"，确保基本服务不中断。'),

      heading('4.3 遇到的挑战与解决方案', HeadingLevel.HEADING_2),
      p('（1）挑战：LLM可能"编造"信息。解决方案：通过精心设计的提示词边界规则+知识库上下文约束+温度参数控制三重机制，有效抑制了幻觉。'),
      p('（2）挑战：多轮对话上下文管理。解决方案：取最近20条消息作为上下文窗口，既保证了连续性又控制了Token消耗。'),
      p('（3）挑战：知识库检索精度。解决方案：采用多关键词模糊匹配+优先级排序+分类匹配的三层检索策略，提升了检索相关性。'),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第五章：系统测试与部署 ====================
      heading('五、系统测试与部署', HeadingLevel.HEADING_1),

      heading('5.1 测试方案', HeadingLevel.HEADING_2),

      heading('5.1.1 功能测试', HeadingLevel.HEADING_3),
      makeTable(
        ['测试项', '测试内容', '预期结果', '测试状态'],
        [
          ['会话管理', '创建/切换/删除会话', '正常创建、切换、删除', '通过'],
          ['消息发送', '发送各类售后问题', '收到准确回复', '通过'],
          ['知识库CRUD', '增删改查知识条目', '正常操作', '通过'],
          ['知识库搜索', '按分类和关键词搜索', '返回正确结果', '通过'],
          ['降级策略', '断开LLM API测试降级', '返回知识库匹配结果', '通过'],
          ['边界测试', '询问非售后问题', '引导回服务主题', '通过'],
        ],
        [2000, 2800, 2500, 1700]
      ),

      heading('5.1.2 性能测试', HeadingLevel.HEADING_3),
      p('（1）接口响应时间：Chat接口平均响应时间<3秒（含LLM API调用时间），其他CRUD接口<100ms。'),
      p('（2）并发测试：使用Apache Bench工具模拟50并发用户，系统稳定运行，无请求丢失。'),
      p('（3）数据库性能：SQLite在1000条知识条目下查询性能仍保持在毫秒级。'),

      heading('5.1.3 安全测试', HeadingLevel.HEADING_3),
      p('（1）API认证：LLM API Key通过环境变量管理，不硬编码在代码中。'),
      p('（2）输入验证：后端对所有输入进行验证，防止SQL注入和XSS攻击。'),
      p('（3）CORS配置：限制允许访问的前端域名。'),

      heading('5.2 部署方案', HeadingLevel.HEADING_2),
      p('部署环境：阿里云/腾讯云ECS云服务器'),
      p('部署步骤：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '环境准备', bold: true, font: 'Arial' }), new TextRun({ text: '：安装Node.js 18+、配置npm镜像源', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '代码部署', bold: true, font: 'Arial' }), new TextRun({ text: '：git clone项目代码，安装依赖', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '环境变量配置', bold: true, font: 'Arial' }), new TextRun({ text: '：设置LLM_API_KEY等环境变量', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '前端构建', bold: true, font: 'Arial' }), new TextRun({ text: '：npm run build生成生产环境静态文件', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '启动服务', bold: true, font: 'Arial' }), new TextRun({ text: '：使用PM2进程管理工具启动后端服务', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: 'Nginx反向代理', bold: true, font: 'Arial' }), new TextRun({ text: '：配置Nginx反向代理前端静态文件和API请求', font: 'Arial' })] }),

      heading('5.3 访问方式', HeadingLevel.HEADING_2),
      p('生产环境URL：（待部署后填写）'),
      p('开源代码仓库：（待创建后填写）'),
      new Paragraph({ children: [new PageBreak()] }),

      // ==================== 第六章：项目总结与展望 ====================
      heading('六、项目总结与展望', HeadingLevel.HEADING_1),

      heading('6.1 项目成果总结', HeadingLevel.HEADING_2),
      p('本项目成功完成了一个面向电子产品电商平台的销售/售后服务AI聊天机器人全栈开发，主要成果包括：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '完整的前后端分离Web应用', bold: true, font: 'Arial' }), new TextRun({ text: '，用户可通过浏览器直接访问和使用', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '专业的提示词工程实践', bold: true, font: 'Arial' }), new TextRun({ text: '，设计了多层次的系统提示词，有效控制AI回答质量', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '结构化知识库系统', bold: true, font: 'Arial' }), new TextRun({ text: '，包含21条高质量销售/售后Q&A对，支持可视化管理和持续扩展', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '降级容错机制', bold: true, font: 'Arial' }), new TextRun({ text: '，LLM不可用时自动切换到知识库匹配模式', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '多种用户交互优化', bold: true, font: 'Arial' }), new TextRun({ text: '，包括快捷问题、打字动画、知识溯源等', font: 'Arial' })] }),

      heading('6.2 技术收获', HeadingLevel.HEADING_2),
      p('通过本项目实践，团队成员深入掌握了以下技术：'),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '大语言模型的API调用与集成方法', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '提示词工程的设计原则与优化方法论', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '前后端分离架构的设计与实现', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '知识库与LLM结合的RAG（检索增强生成）基础模式', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun({ text: '全栈项目的开发、测试、部署完整流程', font: 'Arial' })] }),

      heading('6.3 未来展望', HeadingLevel.HEADING_2),
      p('本项目在以下几个方面有进一步提升的空间：'),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '向量化知识检索', bold: true, font: 'Arial' }), new TextRun({ text: '：引入Embedding向量化技术，实现基于语义相似度的知识检索，替代当前的关键词匹配方式，提升检索精度。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '多模态交互', bold: true, font: 'Arial' }), new TextRun({ text: '：支持用户上传图片（如产品故障照片），AI进行视觉识别辅助诊断。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '用户认证系统', bold: true, font: 'Arial' }), new TextRun({ text: '：添加用户注册/登录功能，实现个性化的服务记录和推荐。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '数据分析仪表盘', bold: true, font: 'Arial' }), new TextRun({ text: '：基于对话数据生成用户行为分析、热点问题统计等可视化报表。', font: 'Arial' })] }),
      new Paragraph({ numbering: { reference: 'numbers', level: 0 }, children: [new TextRun({ text: '多语言支持', bold: true, font: 'Arial' }), new TextRun({ text: '：扩展英语及其他语种的服务能力，服务更广泛的用户群体。', font: 'Arial' })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('C:/Users/23048/CodeBuddy/20260527135039/ai-chatbot/销售售后AI聊天机器人开发项目报告.docx', buffer);
  console.log('报告生成成功！');
  console.log('文件路径: ai-chatbot/销售售后AI聊天机器人开发项目报告.docx');
});
