# Site-010 Seedhouse & Co. — 交接文档

## 项目概述

**站点**: Site-010 Seedhouse & Co. — 园艺 & 种子入门独立站
**框架**: Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
**目标市场**: 美国（仅美国境内发货）
**dev server**: `http://localhost:3210`（端口 3210）
**项目路径**: `D:\site-factory\sites\site-010-garden-seeds\nextjs\`

---

## 快速启动

```powershell
# 杀旧进程
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
# 清缓存启动
Remove-Item -LiteralPath "D:\site-factory\sites\site-010-garden-seeds\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3210" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-010-garden-seeds\nextjs"
# 验证（首次编译需 60-90 秒）
Start-Sleep -Seconds 60
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3210,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
```

---

## 当前站点状态

### 路由清单（25路由，全部 HTTP 200）

| 路径 | 类型 | 说明 |
|------|------|------|
| `/` | 页面 | 首页（Minimal Editorial Hero + Trust Bar + Accordion Categories + Carousel Products + Growing Guides + Brand Story + Product Gallery + Newsletter） |
| `/shop` | 页面 | 商城页（分类过滤 + 排序 + pills） |
| `/shop?cat=xxx` | 页面 | 分类过滤 |
| `/product/[id]` | 页面 | 产品详情（JSON-LD + SKU + Specs + variety/size选择 + 相关推荐 + notFound） |
| `/cart` | 页面 | 购物车 |
| `/checkout` | 页面 | 3步结账（Contact→Shipping→Review）+ guest checkout |
| `/search` | 页面 | 实时搜索 + 分类过滤 |
| `/login` | 页面 | 登录（表单 + loading + 错误提示 + auth store） |
| `/register` | 页面 | 注册（表单 + 密码验证 + auth store） |
| `/account` | 页面 | 账户（登录后dashboard / 未登录提示） |
| `/about` | 页面 | 品牌故事（无虚构历史，含真实产品图） |
| `/contact` | 页面 | 联系表单 |
| `/faq` | 页面 | FAQ（18题 + 6分类 + 手风琴交互） |
| `/garden-guide` | 页面 | 园艺指南（6品类种植建议） |
| `/privacy` | 政策 | 19条（CCPA+CPRA+COPPA+CAN-SPAM+数据泄露+DNT+Sale定义+PCI+Do Not Sell） |
| `/terms` | 政策 | 30条（仲裁JAMS+FAA+集体诉讼放弃+责任上限+不可抗力+UGC+Severability+Waiver+Entire Agreement+Survival+Assignment） |
| `/shipping` | 政策 | 11条（PO Box+APO/FPO+HI/AK+关税+延迟免责） |
| `/returns` | 政策 | 10条（7天窗口+换货+退货标签+高价值$500+损坏品48h） |
| `/refund` | 政策 | 10条（部分退款+换货差价+取消订单+非退款项） |
| `/warranty` | 政策 | 9条（工具1年+种子30天发芽+不可转让） |
| `/accessibility` | 政策 | 7条（WCAG 2.1 AA + ADA） |
| `/cookie-policy` | 政策 | 8条（独立 Cookie Policy） |
| `/prop65` | 政策 | 8条（铅/镉披露+处理种子+肥料+OEHHA链接） |
| `/api/products` | API | 产品列表（支持 id/sort/category/limit） |
| `/api/categories` | API | 分类列表（含产品计数） |
| `/api/search` | API | 全文搜索 |
| `/api/auth/login` | API | Mock 登录 |
| `/api/auth/register` | API | Mock 注册 |
| `/api/auth/logout` | API | Mock 登出 |
| `/sitemap.xml` | SEO | 动态 sitemap |
| `/robots.txt` | SEO | robots.txt |

### 产品数据
- **169 个真实产品**（6 分类，全部 Shopify CDN 图片）
  - vegetable-seeds: 30
  - herb-seeds: 29
  - flower-seeds: 23
  - starter-kits: 29
  - garden-tools: 30
  - grow-supplies: 28
- 全部含 SKU（SDH-VEG-0001 格式）
- 全部含 Materials（按品类匹配）
- 全部含 Specs（5-6 项/产品）
- **全部 169 产品变体已分离 variety + size**
- Variant 标题已替换 "Default Title" → 具体规格
- 0 个 Default Title / 0 个 Unsplash / 0 占位图 / 0 图片复用 / reviewCount === reviews.length（全 0）
- 产品来源：stokeseeds.com（82个）+ botanicalinterests.com（50个）+ westcoastseeds.com（37个）
- 12项质量门禁全部 PASS

### 设计系统
- **色调**: Forest #1A3C2E + Gold #C9A227 + Linen #F5F2EB
- **字体**: Spectral (display, serif) + Plus Jakarta Sans (body, sans) — 不在已用16种内
- **CSS**: Tailwind v4 + CSS 变量 + `@theme inline` + globals.css + 42 named classes
- **动画**: Framer Motion（RevealOnScroll + Magnetic hover + accordion）
- **Hero**: Minimal Editorial（大留白 + 大serif字 + 单产品标本图）— 与已有9站完全不同
- **标志性特征**: Seed Catalog 编号美学 — 编号条目 + 植物学编辑式排版

### 购物车 & 结账
- **无需登录即可加购物车和结账**（游客完整流程）
- CartDrawer: 居中弹窗 + spring 动画 + Zustand persist
- Checkout: 3步 (Contact→Shipping→Review) + guest checkout
- ProductCard: quick-add 按钮 + Sold Out 状态 + h-full + flex-col + mt-auto
- Product Detail: 品种选择 + 规格选择（分开）+ 数量 + 相关推荐（同分类4产品）+ 价格联动

### 登录/注册/账户
- 登录: 完整表单（邮箱+密码+图标）+ loading状态 + 错误提示 + 成功跳转/account
- 注册: 完整表单（姓名+邮箱+密码+确认密码）+ 密码匹配验证 + 最少6字符 + 成功跳转
- 账户: 登录后显示dashboard（用户信息+cart摘要+订单+登出）；未登录显示sign in提示
- Auth store: Zustand + persist + login/register/logout API调用
- Header: User图标（未登录→/login，已登录→/account）+ 移动端菜单含Sign in/Create account

### Header
- sticky top-0 z-50
- User 图标 → /login 或 /account
- 购物车图标 + 数量 badge
- 移动菜单（含 Account 链接 + Sign in + Create account）

### Footer
- Newsletter 订阅表单（有成功反馈）
- 5 列布局：Brand / Shop / Support / Legal / Newsletter
- Support 列含 Garden Guide 链接
- Legal 列：Privacy, Cookie Policy, Terms, Refund, Prop 65, Do Not Sell My Info, Accessibility
- 底栏：版权 + 6个SVG支付图标组件（Visa/Mastercard/AMEX/Discover/PayPal/ApplePay）
- 物理地址：500 Madison Ave, Suite 18, New York, NY 10022

---

## 审计结果

### 78项代码审计：78/78 PASS，0 FAIL，0 WARN

**产品质量（12/12 PASS）**
- 每分类≥20 ✅
- 总数≥80 ✅ (169)
- 无重复slug ✅
- 无图片复用 ✅ (0 dups)
- 无Unsplash ✅
- 全Shopify CDN ✅
- 无Default Title ✅
- 价格>0 ✅
- 有图片 ✅
- reviewCount===reviews.length ✅
- 全SKU ✅
- 全Materials ✅

**变体审计 PASS**
- 169/169 variety+size 分离
- 0 混合，0 占位图

**路由审计：23/23 HTTP 200**

**构建审计：`npx next build` 通过（Next.js 15.5.22）**

---

## 合规要点（美国 DTC 独立站）

### 政策页对标（112条总计）
| 政策页 | 条款数 | 关键内容 |
|--------|--------|----------|
| Terms | 30 | 仲裁(JAMS+FAA) / 集体诉讼放弃 / 责任上限 / 不可抗力 / UGC / Severability / Waiver / Entire Agreement / Survival / Assignment |
| Privacy | 19 | CCPA+CPRA / COPPA / CAN-SPAM / 数据泄露72h / 第三方处理器 / DNT信号 / Sale定义 / PCI / Do Not Sell |
| Shipping | 11 | PO Box / APO-FPO / HI-AK附加费 / 关税 / 延迟免责 / 丢失包裹 |
| Returns | 10 | 7天窗口 / 换货流程 / 退货标签 / 高价值$500+保险 / 损坏品48h |
| Refund | 10 | 原路退回 / 部分退款 / 换货差价 / 取消订单 / 非退款项 |
| Warranty | 9 | 工具1年 / 种子30天发芽 / 不可转让 / 付费维修 |
| Cookie | 8 | 4类必要cookie / 未来规划 / 浏览器管理 / CCPA |
| Prop 65 | 8 | 铅/镉披露 / 处理种子 / 肥料 / OEHHA链接 |
| Accessibility | 7 | WCAG 2.1 AA / ADA / 已知限制 |

### 退货窗口
- **7 天**（在 config/site.ts 的 `returnsWindowDays` 统一定义）
- 全站同步：Returns / Refund / Terms / FAQ / Product Detail / Trust Strip

### Footer 必备链接
- "Do Not Sell My Info" → `/privacy#ccpa`
- "Prop 65 Warning" → `/prop65`
- "Cookie Policy" → `/cookie-policy`
- "Accessibility" → `/accessibility`

---

## 设计差异化声明（与已有9站对比）

| 维度 | Site-009 (latest) | SITE-010 |
|------|-------------------|----------|
| Hero | Grid Collage (4-tile mosaic) | Minimal Editorial (大serif + 单标本) |
| 配色 | Dark Teal + Amber | Forest #1A3C2E + Gold #C9A227 |
| 字体 | Newsreader + Manrope | Spectral + Plus Jakarta Sans |
| 分类 | Large feature cards stacked | Dropdown Accordion (catalog TOC) |
| 产品 | Masonry waterfall | Horizontal Carousel |
| 导航 | Floating capsule | Standard sticky bar |
| 动画 | staggered + accordion | Magnetic hover + accordion |
| 签名 | Grid Collage mosaic | Seed Catalog editorial aesthetic |

---

## 关键文件路径

```
sites/site-010-garden-seeds/nextjs/
├── app/
│   ├── page.tsx                 # 首页（8区段）
│   ├── layout.tsx               # 根布局（Spectral + Plus Jakarta Sans）
│   ├── globals.css              # 全局样式 + CSS变量 + @theme inline + 42 named classes
│   ├── sitemap.ts / robots.ts
│   ├── icon.svg
│   ├── product/[id]/
│   │   ├── page.tsx             # Server Component (generateStaticParams + notFound + JSON-LD)
│   │   └── ProductDetailClient.tsx  # Client Component (品种/规格分开选择 + 相关推荐)
│   ├── shop/page.tsx            # Suspense + useSearchParams
│   ├── cart/page.tsx
│   ├── checkout/page.tsx        # 3步 + guest checkout + 表单验证
│   ├── search/page.tsx          # Suspense
│   ├── login/register/account/
│   ├── about/contact/faq/garden-guide/
│   ├── privacy/terms/refund/returns/shipping/warranty/
│   ├── accessibility/cookie-policy/prop65/
│   └── api/
│       ├── products/route.ts
│       ├── categories/route.ts
│       ├── search/route.ts
│       └── auth/{login,register,logout}/route.ts
├── components/
│   ├── layout/{Header,Footer,CookieBanner}.tsx
│   ├── product/ProductCard.tsx  # h-full + flex-col + mt-auto + Sold Out
│   ├── cart/CartDrawer.tsx      # 居中弹窗 + spring
│   ├── animations/{RevealOnScroll,MagneticButton}.tsx
│   ├── ui/{Toast,button,PaymentIcons}.tsx
│   └── Reveal.tsx               # 兼容 shim
├── lib/
│   ├── data/products.ts         # 169产品数据（含SKU/Materials/Specs/variety+size变体）
│   ├── api/{types,client}.ts
│   ├── store/{cart,ui,auth}.ts  # Zustand + persist
│   ├── format.ts / utils.ts
├── config/site.ts               # 品牌配置 + 分类 + 导航 + returnsWindowDays=7
├── fetch-products.cjs           # 产品抓取脚本
├── enrich-products.cjs          # 产品数据充实脚本
├── fix-categories.cjs           # 分类修正脚本
├── topup.cjs                    # 补充产品脚本
├── fix-descs.cjs                # 描述修复脚本
├── audit-full.cjs               # 78项综合审计脚本
├── start-dev.ps1                # dev server 启动脚本
├── package.json / tsconfig.json / next.config.ts
├── postcss.config.mjs / eslint.config.mjs
└── SITE-PLAN.md
```

---

## 关键约束（17条）

1. 不使用 Unsplash 占位图 — 产品图全部 Shopify CDN
2. 不编造评价/评分/创始故事 — reviewCount === reviews.length
3. 退货窗口统一 7 天（config/site.ts 的 returnsWindowDays）
4. Footer 必须包含 "Do Not Sell My Info" + "Prop 65 Warning" 链接
5. Terms 必须包含仲裁条款（JAMS + FAA + 集体诉讼放弃）
6. 所有政策页必须有物理地址：500 Madison Ave, Suite 18, New York, NY 10022
7. 政策页之间必须有交叉引用链接
8. 品牌色：Forest #1A3C2E + Gold #C9A227，字体：Spectral + Plus Jakarta Sans
9. Header 用 sticky 不用 fixed
10. CartDrawer 居中弹窗（不用右侧滑出）
11. CookieBanner necessary-only 单按钮
12. Checkout 禁止任何 demo 提示 — 不出现 "demo" / "no payment" 文本
13. ProductCard h-full + flex-col + mt-auto
14. 变体默认选 find(v=>v.available)
15. **购物车和结账不需要登录** — 游客可完整流程
16. 不用 output: 'export'；必须有 postcss.config.mjs
17. 验证 localhost 用 node http.get（不用 PowerShell，有代理问题）

---

## 已知问题 & 待办

### 待优化（后续在 Codex 进行）
1. **公司资料补充** — 替换 config/site.ts 中的占位信息：
   - 公司名称：Seedhouse & Co. → 实际公司名
   - 地址：500 Madison Ave, Suite 18, New York, NY 10022 → 实际地址
   - 电话：+1-800-555-0310 → 实际电话
   - 邮箱：support@seedhouse.shop → 实际邮箱
   - 域名：seedhouse.shop → 实际域名
2. **支付功能** — 当前结账无支付处理，需接入 Stripe/PayPal
3. **用户认证** — Mock API，需接入真实后端
4. **产品评价** — 数据结构已预留，但无实际评价数据
5. **AWS 部署** — 需提供 AWS 凭证 + 域名 + deploy-config.json
6. **产品图片优化** — next/image 配置
7. **Google Search Console** — 提交 sitemap

---

## Codex 新对话提示词

```
你正在接手 Site-010 Seedhouse & Co. 园艺种子独立站的后续开发和部署工作。

## 项目位置
D:\site-factory\sites\site-010-garden-seeds\nextjs\

## 框架
Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11

## 当前状态
- 25 路由全部 HTTP 200，构建通过（Next.js 15.5.22）
- 169 个真实园艺产品（6分类×23-30），全部 Shopify CDN 图片
- 每个产品含 SKU + Materials + Specs + 品种/规格分离变体
- 7天退货窗口（config/site.ts 的 returnsWindowDays）
- 美国市场，仅美国境内发货
- 政策页已对标头部 DTC 站（112条总计：Terms 30 / Privacy 19 / Shipping 11 / Returns 10 / Refund 10 / Warranty 9 / Cookie 8 / Prop65 8 / Accessibility 7）
- 仲裁JAMS+FAA / 集体诉讼放弃 / CCPA+CPRA / COPPA / CAN-SPAM / Prop65 全部就位
- 设计：Forest #1A3C2E + Gold #C9A227 / Spectral + Plus Jakarta Sans / Minimal Editorial Hero
- 购物车和结账不需要登录（游客可完整流程）
- 登录/注册/账户页面完整（Mock auth store）
- 变体审计：169/169 variety+size 分离
- 78项代码审计全 PASS，0 FAIL
- Checkout 无任何 demo 提示文本

## dev server
端口 3210。启动前先杀旧进程：
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3210" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-010-garden-seeds\nextjs"
首次编译需 60-90 秒。验证用 node http.get（不用 PowerShell Invoke-WebRequest，有代理问题）。

## 关键约束
1. 不使用 Unsplash 占位图 — 产品图全部 Shopify CDN
2. 不编造评价/评分/创始故事 — reviewCount === reviews.length
3. 退货窗口统一 7 天（config/site.ts 的 returnsWindowDays）
4. Footer 必须包含 "Do Not Sell My Info" + "Prop 65 Warning" 链接
5. Terms 必须包含仲裁条款（JAMS + FAA + 集体诉讼放弃）
6. 所有政策页必须有物理地址
7. 政策页之间必须有交叉引用链接
8. 品牌色：Forest #1A3C2E + Gold #C9A227，字体：Spectral + Plus Jakarta Sans
9. Header 用 sticky 不用 fixed
10. CartDrawer 居中弹窗（不用右侧滑出）
11. CookieBanner necessary-only 单按钮
12. Checkout 禁止任何 demo 提示 — 不出现 "demo" / "no payment" 文本
13. ProductCard h-full + flex-col + mt-auto
14. 变体默认选 find(v=>v.available)
15. 购物车和结账不需要登录 — 游客可完整流程
16. 不用 output: 'export'；必须有 postcss.config.mjs
17. 验证 localhost 用 node http.get（不用 PowerShell，有代理问题）

## 交接文档
完整信息见 D:\site-factory\sites\site-010-garden-seeds\HANDOFF.md

## 待办优先级
1. 补充公司资料（名称/地址/电话/邮箱/域名）→ 修改 config/site.ts
2. 接入真实支付（Stripe/PayPal）
3. 接入真实用户认证后端
4. 产品评价系统
5. AWS 部署（需 deploy-config.json + AWS 凭证 + 域名）
6. Google Search Console 提交 sitemap
7. 产品图片 next/image 优化

## 工厂级文档
- D:\site-factory\FACTORY-HANDOFF.md — 工厂交接文档
- D:\site-factory\BUILD-STANDARDS.md — 建站标准
- D:\site-factory\AGENT-SYSTEM.md — Agent 架构
- D:\site-factory\ERROR-LOG.md — 75条错误教训
```

---

## 建站脚本清单

| 脚本 | 用途 |
|------|------|
| `fetch-products.cjs` | 从 stokeseeds/botanicalinterests/westcoastseeds 抓取真实产品 |
| `enrich-products.cjs` | 添加 SKU + Materials + Specs |
| `fix-categories.cjs` | 修正错误分类 + 移除占位图产品 |
| `topup.cjs` | 补充不足30的分类（需要时运行） |
| `fix-descs.cjs` | 修复短描述 |
| `audit-full.cjs` | 78项综合审计 |
| `start-dev.ps1` | dev server 启动脚本 |
