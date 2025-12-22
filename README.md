<div align="center">
<img width="850" height="460" alt="GHBanner" src="https://github.com/Vannifaye/VF-WhatEating4-ChineseFoodMomGuide-AI/blob/af00fc9e991267e0510365640d0939e9318c9e75/%E5%B1%8F%E5%B9%95%E6%88%AA%E5%9B%BE%202025-12-23%20010226.png" />
</div>
<!-- 开源协议 / License -->
<div align="center">

## License

**Vannifaye © 2025**  
Open-sourced under the MIT License, please retain the original author information.  
Feel free to open issues & PRs—let’s make moms worry less and kids eat better.

</div>

# Run and deploy your AI Studio app
<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>
This contains everything you need to run your app locally.
> 本仓库包含「妈，吃啥？」小程序的 **AI Studio 原型** 与 **生产级双端代码**。  
> 在线预览原型 👉 
View your app in AI Studio: https://ai.studio/apps/drive/1ds3Omr2dMUvY3Dlt12CQpF1HE-CwvZBg

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

&lt;!-- 妈，吃啥？｜Mom, What’s for Dinner? --&gt;
&lt;!-- 最全 Markdown 产品档案 - 2025 版 --&gt;

&lt;div align="center"&gt;
  &lt;img src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" width="1200" height="475" alt="GHBanner"/&gt;
&lt;/div&gt;

&lt;div align="center"&gt;
  &lt;img src="assets/logo%402x.png" width="120"/&gt;
  &lt;h1&gt;妈，吃啥？&lt;/h1&gt;
  &lt;h3&gt;Mom, What’s for Dinner?&lt;/h3&gt;
  &lt;p&gt;&lt;strong&gt;像妈妈一样，3 秒告诉你今天买什么、怎么做、吃多少。&lt;br&gt;Like mom, tell you what to buy & how to cook in 3 s.&lt;/strong&gt;&lt;/p&gt;

[![Platform](https://img.shields.io/badge/Platform-WeChat%20Mini%20Program-blue)](https://developers.weixin.qq.com/miniprogram/dev/framework/)
[![Stack](https://img.shields.io/badge/Stack-Vue3%2BTypeScript%2BPinia-green)](https://vuejs.org/)
[![AI](https://img.shields.io/badge/AI-HyLLM%20Prompt%20Engineering-lightgrey)](https://cloud.tencent.com/product/hunyuan)
[![License](https://img.shields.io/badge/License-Vannifaye%20©%202025-orange)](#license)
[![Roadmap](https://img.shields.io/badge/Roadmap-v1.2%20Incoming-yellow)](#roadmap)
&lt;/div&gt;

---

## 📖 目录 Table of Contents
| 中文 | English |
| --- | --- |
| [1. 产品故事](#1-产品故事) | [1. Story](#1-story) |
| [2. 核心能力](#2-核心能力) | [2. Key Features](#2-key-features) |
| [3. 交互亮点](#3-交互亮点) | [3. UX Highlights](#3-ux-highlights) |
| [4. 快速体验](#4-快速体验) | [4. Quick Try](#4-quick-try) |
| [5. 本地开发](#5-本地开发) | [5. Local Dev](#5-local-dev) |
| [6. 技术架构](#6-技术架构) | [6. Tech Architecture](#6-tech-architecture) |
| [7. 数据模型](#7-数据模型) | [7. Data Models](#7-data-models) |
| [8. 设计系统](#8-设计系统) | [8. Design System](#8-design-system) |
| [9. 路线图](#9-路线图) | [9. Roadmap](#9-roadmap) |
| [10. 开源协议](#10-开源协议) | [10. License](#10-license) |

---

## 1. 产品故事 | 1. Story

**中文**  
目前版本：
在外漂泊的碗同学在18:30 路过菜市场，打开「妈，吃啥？」→ 点“肉类” → 再点“牛肉”→ “牛腩” → 烹饪方式“烧”，立刻出现「番茄烧牛腩」食谱：  
- 食谱有相关的叨叨和内容介绍
- 点击食谱会有需要购买的买菜清单
- 上滑清单有制作的详情页
- 可以添加到菜单
- 划掉买了的菜
- 添加到心头好收藏
智能妈妈会根据你填写的个人信息（名字称呼、年龄、身高、体重以及填写一些忌口或者病症或者你想要减肥等等的想法）来为宝贝你量身做食谱：
- 有健身减肥的套餐建议
- 食疗的一些科普内容
- 一人吃哪些比较合适
- 多个人需要多少菜
- 一些做饭小知识
- 生病时候需要怎么吃
- 等等
优化版本：
更加高效智能！
在外漂泊的碗同学在18:30 路过菜市场，打开「妈，吃啥？」→ 点“肉类” → 再点“牛肉”→ “牛腩” → 烹饪方式“烧”，立刻出现「番茄烧牛腩」：  
- AI 提醒“买 200 g 牛腩即可”  
- 菜篮子自动勾对家里剩余的番茄  
- 收藏夹置顶“契合你减脂标签”的菜谱  
全程 10 秒，像老妈在背后轻声嘱咐。

**English/Current Demo**  
At 6:30 p.m., Wandering Wan walks past the market, opens **“Mom, What’s for Dinner?”**, taps:  
`Meats → Beef → Brisket → Braise` → instant card **Tomato-Braised Brisket**:

- Recipe comes with Mom’s nagging & short intro  
- Tap the card → shopping list of what to buy  
- Swipe up the list → full cooking detail page  
- Add to **“Today’s Menu”**  
- Tick off items already bought  
- Save to **“Favorites” (My Heart)**

Smart-Mom then uses the profile you filled — name, age, height, weight, allergies, illnesses or goals like **“lose weight”** — to tailor meals for you:

- Fitness & weight-loss set menus  
- Food-therapy science bites  
- Portions for one  
- Quantities for many  
- Tiny cooking hacks  
- What to eat when sick  
- And more

---

**Optimized Pitch**  
Even faster, even smarter!  
Same 10-second path: `Meats → Beef → Brisket → Braise` → **Tomato-Braised Brisket**:

- AI nudge: *“Buy 200 g brisket”*  
- Pantry auto-ticks tomatoes already at home  
- Recipe pins to top of favorites, matching your **“weight-loss”** tag  
Whole flow: **10 seconds** — like Mom whispering over your shoulder.
---

## 2. 核心能力 | 2. Key Features

| # | Feature | 中文 | English |
| --- | --- | --- | --- |
| 1 | **Season-First** | GPS 定位到城市，首页只展示本月当地最好吃的菜。 | GPS to city level, homepage shows what’s best this month around you. |
| 2 | **Special Care** | 减肥/增肌/糖尿病/风寒/风热… 点一下直接出套餐，跳过选做法。 | Weight-loss, muscle-gain, diabetes, cold/flu… one tap gives a full menu, skips choosing method. |
| 3 | **Smart Basket** | 已购食材能做什么、差什么、一人/多人份量，AI 一次性说完。 | Real-time “what else you can cook”, “what’s missing”, “serve 1 or 5”. |
| 4 | **Multi-Profile** | 身高+体重+BMI+长期忌口，一键切换「今晚谁回家吃饭」自动排序推荐。 | Height+weight+BMI+allergies, switch “who’s home for dinner” and get instant re-rank. |
| 5 | **Mom Tone** | 加载空状态、小建议、灵感气泡全用“唠叨体”，有温度。 | Loading, empty state, tips all use “nagging but caring” copy. |

---

## 3. 交互亮点 | 3. UX Highlights
暂时没有完全优化的这么好（做了一部分）
1. **3D Flip Card**  
   - 0.4 s 自然翻转；正面大图+营养，背面食材克数&缺料自动置灰  
   - Natural 0.4 s flip; front=photo+nutrition, back=ingredient list & missing items grayed out

2. **Swipe Up Full-Screen**  
   - 轻扫进入“步骤+视频”瀑布流，无需按钮  
   - Slide into step-text + user-video waterfall, no extra button

3. **Fly to Basket**  
   - 加入菜单后食材图标沿贝塞尔曲线飞入篮子，haptic“咚”  
   - Icon flies along Bézier curve into wicker basket, haptic “thud”

4. **Swipe Left to Delete**  
   - 清单条目左滑出现垃圾桶，二次确认防误触  
   - List item left swipe shows trash can, double-check to avoid mis-deletion

---

## 4. 快速体验 | 4. Quick Try

**中文**  
1. 微信 → 发现 → 小程序 → 搜索「妈，吃啥？」  
2. 允许定位 → 点“当季番茄” → 点“减脂” → 加入菜单，完成  
3. 进入“菜篮子”查看 AI 实时建议，再点“今天做”即可收藏

**English**  
1. WeChat → Discover → Mini-Programs → search “妈，吃啥？”  
2. Allow location → tap “Seasonal Tomato” → tap “Weight-Loss” → add to today’s menu  
3. Open “Basket” to see AI real-time tips, then hit “Cook Today” to favorite

---

## 5. 本地开发 | 5. Local Dev

### ① Node.js 原型（AI Studio 分支）
```bash
git clone https://github.com/yourname/mom-guide.git
cd mom-guide
npm install
# 将 Gemini API Key 写入 .env.local
echo "GEMINI_API_KEY=your_key" &gt; .env.local
npm run dev          # http://localhost:3000


