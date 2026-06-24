const knowledgeService = require('./services/knowledgeService');
const { db } = require('./models/database');
const { v4: uuidv4 } = require('uuid');

// 种子数据：电子产品电商平台的销售/售后知识库
const seedData = [
  // ========== 退换货政策 ==========
  {
    id: uuidv4(), category: '退换货政策',
    question: '退换货的期限是多久？',
    answer: '根据我们的退换货政策：\n1. 自签收之日起7天内，支持无理由退货（商品需保持原样，不影响二次销售）\n2. 自签收之日起15天内，如商品出现质量问题，可申请换货\n3. 自签收之日起30天内，如商品出现国家三包规定的性能故障，可申请维修或换货\n\n温馨提示：退货时请确保商品完整，配件齐全，包装完好。',
    keywords: '退货,换货,期限,退换,退款',
    priority: 10
  },
  {
    id: uuidv4(), category: '退换货政策',
    question: '退货的运费由谁承担？',
    answer: '关于退货运费：\n• 因商品质量问题导致的退货：运费由我们承担，请选择到付方式寄回\n• 因个人原因退货（7天无理由）：运费由您自行承担\n• 换货：我们承担寄回运费和重新发出的运费\n\n建议您在退货前先联系客服确认，获取退货地址和注意事项。',
    keywords: '运费,退货,退款,谁出,到付',
    priority: 9
  },
  {
    id: uuidv4(), category: '退换货政策',
    question: '退款多久能到账？',
    answer: '退款时效如下：\n• 收到退货商品后1-3个工作日内完成审核\n• 审核通过后，退款到账时间根据支付方式不同：\n  - 微信/支付宝：1-3个工作日\n  - 银行卡：3-7个工作日\n  - 信用卡：7-15个工作日\n\n您可以在"我的订单"中实时查看退款进度。',
    keywords: '退款,到账,时间,退款进度',
    priority: 9
  },
  {
    id: uuidv4(), category: '退换货政策',
    question: '哪些商品不支持退货？',
    answer: '以下商品不支持7天无理由退货：\n1. 已拆封的软件、游戏、影音制品等数字化商品\n2. 已激活的手机、电脑等需要激活使用的电子产品\n3. 贴身衣物、耳机等涉及个人卫生的商品\n4. 已损坏、影响二次销售的商品\n5. 定制类商品\n\n具体请查看商品页面的退货说明。',
    keywords: '不支持,退货,不能退,特殊商品',
    priority: 8
  },

  // ========== 订单查询 ==========
  {
    id: uuidv4(), category: '订单查询',
    question: '如何查询我的订单状态？',
    answer: '您可以通过以下方式查询订单：\n1. 登录我们的APP或网站，进入"我的订单"页面\n2. 在订单列表中可以看到所有订单及状态\n3. 点击具体订单可查看详细信息，包括物流轨迹\n4. 也可以通过订单号直接搜索\n\n订单状态包括：待付款 → 待发货 → 已发货 → 运输中 → 已签收',
    keywords: '订单,查询,状态,物流,在哪里看',
    priority: 10
  },
  {
    id: uuidv4(), category: '订单查询',
    question: '快递到哪了？怎么查物流？',
    answer: '查询物流信息的方法：\n1. 进入"我的订单"，找到对应订单点击"查看物流"\n2. 我们将展示完整的物流轨迹，包括揽件、运输、派送等环节\n3. 您也可以复制快递单号到快递公司官网查询\n4. 如物流信息长时间未更新（超过48小时），请联系客服处理\n\n我们的主要合作快递：顺丰、京东物流、中通、圆通、韵达。',
    keywords: '快递,物流,到哪了,发货,单号',
    priority: 10
  },
  {
    id: uuidv4(), category: '订单查询',
    question: '可以修改收货地址吗？',
    answer: '关于修改收货地址：\n• 未发货订单：可在订单详情页直接修改收货地址\n• 已发货订单：无法直接修改地址，建议联系快递公司尝试转寄，或联系客服协助处理\n• 已出库未揽件：尽快联系客服，可尝试拦截并修改\n\n建议下单时仔细核对收货地址，避免不必要的麻烦。',
    keywords: '地址,修改,改地址,收货地址',
    priority: 8
  },

  // ========== 产品咨询 ==========
  {
    id: uuidv4(), category: '产品咨询',
    question: '如何选择适合我的手机？',
    answer: '选择手机时，建议从以下维度考虑：\n1. **预算**：确定价格区间，我们覆盖1,000-10,000元各价位\n2. **使用需求**：拍照→关注摄像头参数；游戏→关注处理器和散热；办公→关注续航和屏幕\n3. **品牌偏好**：花伟、小谷、欧珀、薇沃、菠萝等主流品牌均有售\n4. **屏幕尺寸**：6.1-6.3英寸便于单手操作，6.5英寸以上适合影音娱乐\n5. **存储**：建议至少128GB起步，重度用户选择256GB或以上\n\n您可以在商品详情页查看详细参数对比，也可咨询在线客服获取个性化推荐。',
    keywords: '选手机,推荐,买什么,怎么选,手机推荐',
    priority: 8
  },
  {
    id: uuidv4(), category: '产品咨询',
    question: '电脑保修政策是怎样的？',
    answer: '电脑产品的保修政策：\n• 整机保修：自购买之日起1年\n• 主要部件（主板、CPU、内存、硬盘、显示屏）：2年保修\n• 电池：1年保修（正常使用损耗不属于保修范围）\n• 配件（电源适配器、键盘、鼠标）：1年保修\n\n保修需提供购买凭证（电子发票或订单号）。人为损坏、进水、私自拆卸等情况不在保修范围内。',
    keywords: '保修,电脑,笔记本,保修期,维修',
    priority: 9
  },
  {
    id: uuidv4(), category: '产品咨询',
    question: '你们的商品是正品吗？',
    answer: '请您放心！我们郑重承诺：\n✅ 所有商品均为品牌官方授权正品\n✅ 提供正规电子发票（可在税务局官网查验）\n✅ 支持品牌官方售后验证\n✅ 假一赔十，如果发现非正品，我们承诺10倍赔偿\n\n我们与花伟、小谷、菠萝、四松等品牌均有官方授权合作关系。',
    keywords: '正品,真假,真货,保证,发票',
    priority: 10
  },

  // ========== 故障排查 ==========
  {
    id: uuidv4(), category: '故障排查',
    question: '手机开不了机怎么办？',
    answer: '手机无法开机的排查步骤：\n1. **充电检查**：连接充电器等待15-30分钟，可能是电量彻底耗尽了\n2. **强制重启**：\n   - 安卓：长按电源键10-15秒\n   - 所有智能机：快速按音量+、音量-，再长按电源键\n3. **检查充电口**：清理灰尘，更换充电线和充电器测试\n4. **屏幕问题**：来电是否有声音？可能是屏幕损坏而非不开机\n\n如果以上方法都无效，请申请售后维修服务。还在保修期内可免费维修。',
    keywords: '不开机,死机,黑屏,开不了,无法开机,重启',
    priority: 9
  },
  {
    id: uuidv4(), category: '故障排查',
    question: 'WiFi连不上或经常断连怎么办？',
    answer: 'WiFi连接问题的排查方法：\n1. **重启设备**：关闭WiFi再重新打开\n2. **忘记网络重新连接**：在WiFi设置中"忽略此网络"，重新输入密码连接\n3. **重启路由器**：拔掉路由器电源，等待30秒后重新插上\n4. **检查路由器设置**：确认没有开启MAC地址过滤\n5. **网络重置**：在手机设置中"还原网络设置"（注意：会清除保存的WiFi密码）\n6. **系统更新**：检查是否有系统更新可用\n\n如仍无法解决，可能是硬件问题，建议联系售后检测。',
    keywords: 'WiFi,wifi断连,连不上网,网络问题',
    priority: 8
  },
  {
    id: uuidv4(), category: '故障排查',
    question: '电池不耐用了，耗电很快怎么办？',
    answer: '电池耗电快的解决方法：\n1. **查看电池使用情况**：设置→电池，查看哪些应用耗电最多\n2. **开启省电模式**：在电池设置中开启\n3. **关闭后台应用刷新**：减少不必要的后台活动\n4. **降低屏幕亮度**和**缩短自动锁屏时间**\n5. **关闭不常用的功能**：蓝牙、GPS、NFC 等\n6. **避免极端温度**：不要边充电边玩大型游戏\n\n如果电池健康度低于80%（可在系统设置中查看电池健康），建议更换电池。',
    keywords: '电池,耗电,不耐用,电量,掉电快',
    priority: 8
  },

  // ========== 支付与优惠 ==========
  {
    id: uuidv4(), category: '支付与优惠',
    question: '支持哪些支付方式？',
    answer: '我们支持多种支付方式：\n• 微信支付\n• 支付宝\n• 银联云闪付\n• 信用卡/借记卡\n• 分期付款（花呗分期、信用卡分期，3/6/12/24期可选）\n• 货到付款（部分城市支持）\n\n大额订单建议使用分期付款，减轻一次性支付压力。',
    keywords: '支付,付款,怎么支付,微信,支付宝,分期',
    priority: 9
  },
  {
    id: uuidv4(), category: '支付与优惠',
    question: '有什么优惠活动吗？',
    answer: '当前优惠活动：\n🎉 新用户首单立减20元（满100元可用）\n🎉 学生认证享专属95折\n🎉 以旧换新：旧手机/电脑可抵扣最高2000元\n🎉 会员积分：消费1元=1积分，积分可抵现或兑换礼品\n\n更多限时活动请关注首页"促销"频道或订阅我们的推送通知。',
    keywords: '优惠,活动,打折,便宜,优惠券,促销',
    priority: 8
  },
  {
    id: uuidv4(), category: '支付与优惠',
    question: '发票怎么开？',
    answer: '关于发票：\n• 我们默认开具电子普通发票（增值税普通发票）\n• 下单时可在结算页面选择"开具发票"并填写抬头信息\n• 电子发票在确认收货后自动发送至您的邮箱\n• 支持开具增值税专用发票（需在结算时选择并填写税号等完整信息）\n• 发票内容默认为商品明细，不可更改为其他内容\n\n如需补开发票，请在订单完成后30天内在"我的订单"中申请。',
    keywords: '发票,开发票,电子发票,税号',
    priority: 8
  },

  // ========== 账号问题 ==========
  {
    id: uuidv4(), category: '账号问题',
    question: '忘记密码怎么办？',
    answer: '重置密码步骤：\n1. 在登录页面点击"忘记密码"\n2. 输入注册时使用的手机号或邮箱\n3. 接收验证码并验证\n4. 设置新密码（需包含字母和数字，8-20位）\n5. 使用新密码登录\n\n如果手机号已更换无法接收验证码，请联系人工客服进行身份验证后重置。',
    keywords: '密码,忘记密码,登录,重置,账号',
    priority: 9
  },
  {
    id: uuidv4(), category: '账号问题',
    question: '如何注销账号？',
    answer: '账号注销流程：\n1. 进入"我的" → "设置" → "账号安全" → "注销账号"\n2. 阅读注销须知（注销后所有数据将被永久删除，无法恢复）\n3. 验证身份（手机验证码）\n4. 确认注销\n\n⚠️ 注意：注销后将无法使用该账号登录，所有订单记录、积分、优惠券将被清空。有未完成订单时无法注销。',
    keywords: '注销,删除账号,销户',
    priority: 7
  },

  // ========== 售后服务 ==========
  {
    id: uuidv4(), category: '售后服务',
    question: '如何联系人工客服？',
    answer: '您可以通过以下方式联系人工客服：\n📞 客服热线：400-XXX-XXXX（7×24小时）\n💬 在线客服：APP/网站右下角"联系客服"按钮\n📧 邮件：support@example.com\n🕐 人工客服工作时间：\n  - 电话客服：全天24小时\n  - 在线客服：每天8:00-22:00\n  - 邮件：24小时内回复\n\n建议简单问题可以在聊天中问我，复杂问题转接人工客服会更高效。',
    keywords: '客服,人工,电话,联系方式,投诉',
    priority: 10
  },
  {
    id: uuidv4(), category: '售后服务',
    question: '手机屏幕碎了可以保修吗？',
    answer: '屏幕碎裂属于**人为损坏**，不在免费保修范围内。\n\n可选解决方案：\n1. **官方售后维修**：价格较高但保证原装品质，维修后不影响保修\n2. **碎屏险理赔**：如果您购买了碎屏险，可以低价或免费换屏\n3. **第三方维修**：价格较低但可能影响后续官方保修\n\n建议您在购买手机时加购碎屏险（仅需XX元/年），可享受一次低价换屏服务。',
    keywords: '屏幕,碎屏,碎了,摔了,屏幕坏了,换屏',
    priority: 9
  },
  {
    id: uuidv4(), category: '售后服务',
    question: '产品延保服务怎么购买？',
    answer: '延保服务说明：\n• 延保服务可在购买商品时同时加购（推荐）\n• 也可在商品保修期内随时购买（需通过设备检测）\n• 延保期限：可选+1年或+2年\n• 延保范围：与官方保修范围一致\n\n价格参考：\n- 手机延保1年：约商品价格的5-8%\n- 电脑延保1年：约商品价格的8-12%\n\n购买延保后保修期内不限次免费维修（人为损坏除外）。',
    keywords: '延保,延长保修,保险,续保',
    priority: 7
  },
];

// ============================================================
// 商品种子数据
// ============================================================
const productSeedData = [
  { id: uuidv4(), name: '花伟 Meta 70 Pro', description: '旗舰芯片 | 6.8英寸OLED曲面屏 | 5000万像素AI影像 | 5000mAh大电池 | 88W超级快充', price: 6999, original_price: 7499, image: '📱', category: '手机', stock: 156, sales: 2830, rating: 4.9, specs: '12GB+256GB, 12GB+512GB' },
  { id: uuidv4(), name: '菠萝 16 Pro Max', description: 'A18 Pro芯片 | 6.9英寸超视网膜XDR | 4800万像素融合式摄像头 | 钛金属设计', price: 8999, original_price: 9999, image: '📱', category: '手机', stock: 89, sales: 1950, rating: 4.8, specs: '8GB+256GB, 8GB+512GB, 8GB+1TB' },
  { id: uuidv4(), name: '小谷 15 Ultra', description: '骁龙8 Gen4 | 光学全焦段四摄 | 2K微曲屏 | 5500mAh+90W快充', price: 5999, original_price: 6499, image: '📱', category: '手机', stock: 210, sales: 1820, rating: 4.7, specs: '12GB+256GB, 16GB+512GB' },
  { id: uuidv4(), name: '欧珀 Find X8 Pro', description: '天玑9400 | 3K钻石屏 | 大师影像系统 | 100W超级闪充 | IP68防水', price: 5299, original_price: 5799, image: '📱', category: '手机', stock: 178, sales: 1350, rating: 4.7, specs: '12GB+256GB, 16GB+512GB' },
  { id: uuidv4(), name: '薇沃 X200 Pro', description: '2亿像素超级长焦 | 天玑9400 | 6000mAh蓝海电池 | 80W闪充', price: 4999, original_price: 5299, image: '📱', category: '手机', stock: 145, sales: 1180, rating: 4.6, specs: '12GB+256GB, 16GB+512GB' },
  { id: uuidv4(), name: '光耀 Magic7 Pro', description: '骁龙8 Gen4 | AI自然光绿洲护眼屏 | 2亿像素潜望长焦 | 青海湖电池', price: 5699, original_price: 6199, image: '📱', category: '手机', stock: 92, sales: 960, rating: 4.6, specs: '12GB+256GB, 16GB+512GB' },

  { id: uuidv4(), name: 'ManGoBook Pro 14 M4', description: 'M4 Pro芯片 | 14.2英寸Liquid Retina XDR | 18小时续航 | 雷雳5接口', price: 12999, original_price: 14999, image: '💻', category: '电脑', stock: 45, sales: 820, rating: 4.9, specs: '16GB+512GB, 18GB+1TB, 36GB+1TB' },
  { id: uuidv4(), name: '花伟 MateBook X Pro', description: 'Ultra 9处理器 | 14.2英寸OLED原色屏 | 980g超轻薄 | 触控全面屏', price: 8999, original_price: 9999, image: '💻', category: '电脑', stock: 63, sales: 750, rating: 4.8, specs: '16GB+1TB, 32GB+1TB' },
  { id: uuidv4(), name: '想联 ThinkPro X1 Carbon', description: 'Ultra 7处理器 | 14英寸2.8K OLED | 1.08kg | 军工级耐用 | 4G LTE', price: 9999, original_price: 10999, image: '💻', category: '电脑', stock: 38, sales: 520, rating: 4.7, specs: '16GB+512GB, 32GB+1TB' },
  { id: uuidv4(), name: '华锁 ROG 幻16 Air', description: 'Ultra 9+RTX4060 | 16英寸2.5K OLED 240Hz | 1.85kg轻薄全能本', price: 11999, original_price: 13499, image: '💻', category: '电脑', stock: 27, sales: 430, rating: 4.7, specs: '16GB+1TB, 32GB+1TB' },
  { id: uuidv4(), name: '小谷 RedBook Pro 16', description: 'Ultra 7处理器 | 16英寸3.1K 165Hz | 99Wh大电池 | 全金属机身', price: 5999, original_price: 6499, image: '💻', category: '电脑', stock: 85, sales: 680, rating: 4.5, specs: '16GB+512GB, 16GB+1TB' },
  { id: uuidv4(), name: 'iSlab Pro M4 11英寸', description: 'M4芯片 | Ultra Retina XDR | 手写笔支持 | 超薄5.1mm', price: 6799, original_price: 7499, image: '📋', category: '平板', stock: 72, sales: 580, rating: 4.8, specs: '8GB+256GB, 16GB+1TB, 16GB+2TB' },

  { id: uuidv4(), name: 'SmartWrist Ultra 3', description: '49mm钛金属 | 精准双频GPS | 100米防水 | 橙键操作 | 36小时续航', price: 6299, original_price: 6999, image: '⌚', category: '穿戴', stock: 55, sales: 420, rating: 4.8, specs: 'GPS版, GPS+蜂窝版' },
  { id: uuidv4(), name: '花伟 Watch GT 5 Pro', description: '钛合金表壳 | 14天续航 | ECG心电图 | 高尔夫球场模式 | IP68', price: 2488, original_price: 2788, image: '⌚', category: '穿戴', stock: 120, sales: 890, rating: 4.7, specs: '46mm, 42mm' },
  { id: uuidv4(), name: '小谷手环 9 Pro', description: '1.74英寸AMOLED | 14天续航 | 150+运动模式 | 睡眠监测 | NFC', price: 399, original_price: 449, image: '⌚', category: '穿戴', stock: 380, sales: 3200, rating: 4.6, specs: '标准版, NFC版' },
  { id: uuidv4(), name: '四松 Galaxy Buds3 Pro', description: '智能降噪 | 360度空间音频 | 30小时总续航 | IP57防水 | AI增强', price: 1299, original_price: 1599, image: '🎧', category: '穿戴', stock: 160, sales: 650, rating: 4.6, specs: '银色, 黑色' },

  { id: uuidv4(), name: 'EarPods Pro 3', description: 'H3芯片 | 自适应降噪 | 个性化空间音频 | USB-C | 6小时续航', price: 1799, original_price: 1999, image: '🎧', category: '音频', stock: 95, sales: 1560, rating: 4.9, specs: '标准版' },
  { id: uuidv4(), name: '花伟 FreeBuds Pro 4', description: '旗舰音频芯片 | 静谧通话 | 空间音频2.0 | 30小时续航 | 星闪连接', price: 1199, original_price: 1399, image: '🎧', category: '音频', stock: 140, sales: 920, rating: 4.7, specs: '陶瓷白, 冰霜银' },
  { id: uuidv4(), name: '嗦泥 WH-1000XM6', description: '行业标杆降噪 | 30小时续航 | 快充3分钟听3小时 | 多点连接', price: 2499, original_price: 2899, image: '🎧', category: '音频', stock: 48, sales: 410, rating: 4.8, specs: '黑色, 铂金银' },
  { id: uuidv4(), name: 'JLB Charge 6', description: 'IP68防水 | 20小时续航 | 蓝牙5.4 | 内置充电宝 | PartyBoost', price: 899, original_price: 1099, image: '🔊', category: '音频', stock: 200, sales: 780, rating: 4.5, specs: '黑色, 蓝色, 红色' },

  { id: uuidv4(), name: '大彊 Pocket 4', description: '1英寸CMOS | 4K/120fps | 3轴云台 | 智能追踪6.0 | 全像素对焦', price: 3499, original_price: 3799, image: '📷', category: '影像', stock: 68, sales: 560, rating: 4.8, specs: '标准版, 全能套装' },
  { id: uuidv4(), name: '全影360 X5', description: '8K全景视频 | 超级防抖 | AI剪辑 | IPX8防水 | 子弹时间3.0', price: 2999, original_price: 3299, image: '📷', category: '影像', stock: 85, sales: 380, rating: 4.7, specs: '标准版, 创作者套装' },
  { id: uuidv4(), name: 'ProCam Hero 13 Black', description: '5.3K/60fps | 2700万像素 | 超级防抖7.0 | GPS | 水下15米防水', price: 2799, original_price: 3099, image: '📷', category: '影像', stock: 105, sales: 620, rating: 4.6, specs: '标准版, 创作者套装' },

  { id: uuidv4(), name: '安壳 737 移动电源', description: '24000mAh | 140W双向快充 | 智显彩屏 | 支持笔记本充电 | 航空安全', price: 499, original_price: 599, image: '🔋', category: '配件', stock: 450, sales: 4100, rating: 4.8, specs: '单个' },
  { id: uuidv4(), name: '倍丝 65W 氮化镓充电头', description: 'GaN6氮化镓 | 65W三口快充 | 折叠插脚 | 笔记本手机通用', price: 129, original_price: 169, image: '🔌', category: '配件', stock: 600, sales: 5600, rating: 4.7, specs: '白, 黑, 蓝' },
  { id: uuidv4(), name: '闪记 2TB 移动固态硬盘', description: '读取1050MB/s | IP55防水防尘 | 口袋大小 | USB-C | 5年质保', price: 999, original_price: 1299, image: '💾', category: '配件', stock: 180, sales: 1100, rating: 4.7, specs: '1TB, 2TB, 4TB' },
];

function seed() {
  try {
    // 检查并初始化知识库数据
    const knowledgeStats = knowledgeService.getStats();
    if (knowledgeStats.total === 0) {
      const count = knowledgeService.batchImport(seedData);
      console.log(`知识库种子数据初始化完成，共导入 ${count} 条数据`);
    } else {
      console.log(`知识库已有 ${knowledgeStats.total} 条数据，跳过种子数据初始化`);
    }

    // 检查并初始化商品数据
    const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get();
    if (productCount && productCount.count === 0) {
      const insertStmt = db.prepare(
        'INSERT INTO products (id, name, description, price, original_price, image, category, stock, sales, rating, specs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      );
      let inserted = 0;
      for (const p of productSeedData) {
        insertStmt.run(p.id, p.name, p.description, p.price, p.original_price, p.image, p.category, p.stock, p.sales, p.rating, p.specs);
        inserted++;
      }
      console.log(`商品种子数据初始化完成，共导入 ${inserted} 条数据`);
    } else {
      console.log(`商品表已有 ${productCount?.count || 0} 条数据，跳过初始化`);
    }
  } catch (error) {
    console.error('种子数据初始化失败:', error.message);
  }
}

module.exports = seed;
