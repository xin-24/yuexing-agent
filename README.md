# 约行 Agent

本项目是本地生活规划执行 Agent 比赛 Demo。当前阶段优先跑通 MVP 主链路。

## 当前进度

- [✅] 项目骨架
- [✅] 后端 Mock 数据
- [✅] POST /api/plan
- [✅] POST /api/execute
- [✅] 前端输入框
- [✅] 前端场景切换
- [ ] 前端 Agent Trace 展示
- [ ] 前端方案卡片展示
- [ ] 前端确认执行
- [ ] 执行摘要展示

## 后端启动

首次启动先创建并激活虚拟环境：

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

后续启动只需要：

```bash
cd backend
source .venv/bin/activate
python -m uvicorn main:app --reload
```

健康检查：

```bash
curl http://localhost:8000/api/health
```

## 前端启动

```bash
cd frontend
npm install
npm run dev
```
