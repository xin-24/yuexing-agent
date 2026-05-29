# 约行 Agent — CLAUDE.md

## 项目简介

约行 Agent 是一个本地生活规划执行 Agent 比赛 Demo。

用户输入一句自然语言需求，系统自动解析约束，基于本地 Mock 数据生成行程方案；用户确认后，系统 Mock 完成预约、购票和消息通知，并返回执行摘要。

当前阶段目标：优先跑通 MVP 主链路，不追求复杂架构。

## 当前版本范围

主场景：亲子家庭半日出行
辅场景：朋友聚会 Profile 快速切换

当前只实现：

1. 自然语言输入
2. 规则解析用户约束
3. 使用本地 Mock JSON 数据生成一个推荐方案
4. 前端展示 Agent 工具调用过程和方案卡片
5. 用户点击确认执行
6. 后端 Mock 预约、购票、发送消息
7. 返回执行摘要

## 暂不实现

以下能力暂时不要实现，除非我明确要求：

* 不接入真实大模型 API
* 不接入真实高德 API
* 不引入 LangChain
* 不引入数据库
* 不做登录、注册、权限系统
* 不做局部重规划
* 不创建 replan.py
* 不做复杂多方案排序
* 不做真实支付、真实下单、真实短信发送
* 不过度封装，不提前设计插件系统

## 技术栈

### 后端

* Python 3.11+
* FastAPI
* Uvicorn
* 本地 JSON Mock 数据

### 前端

* React
* TypeScript
* Vite
* 普通 CSS 或 CSS Module

## 推荐项目结构

```text
yuexing-agent/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── services/
│   │   ├── intent_parser.py
│   │   ├── planner.py
│   │   └── executor.py
│   ├── tools/
│   │   ├── poi_mock_tool.py
│   │   ├── restaurant_mock_tool.py
│   │   ├── booking_mock_tool.py
│   │   └── message_mock_tool.py
│   └── data/
│       ├── family_profile.json
│       ├── friends_profile.json
│       ├── mock_pois.json
│       └── mock_restaurants.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── api/
│   │   │   └── client.ts
│   │   ├── components/
│   │   │   ├── ScenarioSwitch.tsx
│   │   │   ├── AgentTrace.tsx
│   │   │   ├── PlanCard.tsx
│   │   │   └── ExecuteSummary.tsx
│   │   └── styles/
│   │       └── app.css
│   └── package.json
│
├── README.md
└── CLAUDE.md
```

## 后端接口

### POST /api/plan

用途：解析输入并生成行程方案。

请求示例：

```json
{
  "scenario": "family",
  "message": "今天下午想带 5 岁孩子出去玩，老婆在减肥，别太远，帮我安排一下"
}
```

返回结构：

```json
{
  "intent": {},
  "trace": [],
  "plan": {}
}
```

### POST /api/execute

用途：用户确认方案后，Mock 执行预约、购票和消息通知。

请求示例：

```json
{
  "plan_id": "plan_family_001",
  "plan": {}
}
```

返回结构：

```json
{
  "status": "success",
  "summary": {},
  "actions": []
}
```

## Mock 数据要求

Mock 数据必须放在 `backend/data/` 目录，不要硬编码在业务逻辑里。

Mock POI 至少包含：

* id
* name
* type
* distance_km
* duration_minutes
* child_friendly
* tags
* why_recommended
* mock_address

Mock 餐厅至少包含：

* id
* name
* cuisine
* distance_km
* avg_price
* low_calorie
* family_friendly
* queue_minutes
* tags
* why_recommended
* mock_address

## Agent Trace 展示要求

前端需要展示简化版 Agent 工具调用过程，用于比赛演示。

示例：

```text
1. 解析用户需求：识别为亲子家庭半日出行
2. 提取约束：5 岁孩子、轻食低卡、距离近、下午时间段
3. 查询亲子活动地点：找到儿童友好 POI
4. 查询轻食餐厅：筛选低卡、适合家庭的餐厅
5. 组合行程：生成 14:00-18:00 半日方案
6. 等待用户确认执行
```

## 前端页面要求

当前只做一个页面，布局建议：

```text
左侧：场景切换 + 用户输入
中间：Agent 工具调用过程
右侧：行程方案卡片 + 确认执行按钮
底部：执行摘要
```

优先保证功能跑通，再优化 UI。

## 开发进度

* [ ] 项目骨架
* [ ] 后端 Mock 数据
* [ ] POST /api/plan
* [ ] POST /api/execute
* [ ] 前端输入框
* [ ] 前端场景切换
* [ ] 前端 Agent Trace 展示
* [ ] 前端方案卡片展示
* [ ] 前端确认执行
* [ ] 执行摘要展示

## 编码原则

* 先保证可运行，再考虑优化
* 不要为了"架构完整"引入复杂依赖
* 不要生成当前阶段用不到的文件
* 不要把 Mock 数据写死在函数里
* 不要引入数据库
* 不要引入认证系统
* 不要修改已经跑通的接口结构，除非我明确要求
* 所有新增功能都要服务于比赛 Demo 展示

## 后续增强方向

以下是后续可选增强，不属于当前 MVP：

1. 接入高德 API，替换部分 Mock POI 查询
2. 接入大模型，用于更自然的意图解析和文案生成
3. 增加朋友聚会完整流程
4. 增加方案传阅文案
5. 增加局部重规划
6. 增加异常降级策略
7. 美化 UI，增强比赛展示效果