# LocalAgent - 本地优先的个人AI工作流自动化平台

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)
![Express](https://img.shields.io/badge/Express-4.18-green.svg)
![SQLite](https://img.shields.io/badge/SQLite-3-lightgrey.svg)

**在你的电脑上运行一个安全、强大、可扩展的AI助手，自动化日常工作流。**

</div>

---

## 功能特性

### 核心功能

- **智能体管理** - 创建自定义AI助手，配置角色、提示词、温度和模型
- **可视化工作流** - 拖拽式节点编辑器，支持条件判断、循环、变量等节点
- **多模型支持** - 集成 Mimo 2.5 Pro、DeepSeek V3、Qwen 3 等国内大模型
- **工具集成** - 文件系统、终端、浏览器、邮件、日历等工具
- **本地优先** - 所有数据存储在本地 SQLite，无需联网
- **深色主题** - 现代化深色主题界面，护眼舒适

### 技术特点

- 全栈 TypeScript，严格类型检查
- 前后端分离，Monorepo 架构
- 流式响应，实时显示AI输出
- 组件化设计，高度可复用
- Docker 一键部署

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 14 + TypeScript + Tailwind CSS |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | SQLite（better-sqlite3） |
| 状态管理 | Zustand |
| 工作流编辑器 | React Flow |
| AI集成 | OpenAI SDK（兼容多模型） |
| 部署 | Docker + Docker Compose |

## 项目结构

```
localagent/
├── client/                 # 前端 Next.js 应用
│   └── src/
│       ├── app/            # Next.js App Router 页面
│       ├── components/     # React 组件
│       │   ├── ui/         # 基础 UI 组件
│       │   ├── layout/     # 布局组件
│       │   ├── chat/       # 聊天组件
│       │   └── workflow/   # 工作流组件
│       ├── lib/            # 工具函数
│       └── store/          # Zustand 状态管理
├── server/                 # 后端 Express 服务器
│   └── src/
│       ├── database/       # SQLite 数据库
│       ├── middleware/      # Express 中间件
│       ├── routes/         # API 路由
│       ├── services/       # 业务服务
│       ├── utils/          # 工具函数
│       └── scripts/        # 脚本
├── shared/                 # 共享类型和工具
│   └── src/
│       ├── types/          # TypeScript 类型定义
│       ├── utils/          # 工具函数
│       └── constants.ts    # 常量
├── docker/                 # Docker 配置
├── docker-compose.yml      # Docker Compose 配置
└── package.json            # 根 package.json
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装

```bash
# 克隆项目
git clone https://github.com/yourusername/localagent.git
cd localagent

# 安装依赖
npm install

# 复制环境变量
cp .env.example .env
cp server/.env.example server/.env
```

### 开发

```bash
# 同时启动前端和后端
npm run dev

# 或者分别启动
npm run dev:server   # 后端: http://localhost:3001
npm run dev:client   # 前端: http://localhost:3000
```

### 构建

```bash
npm run build
```

### 启动

```bash
npm start
```

## Docker 部署

```bash
# 构建并启动
docker-compose up -d

# 或者分开操作
docker-compose build
docker-compose up -d

# 停止
docker-compose down
```

访问 http://localhost:3000 即可使用。

## 使用指南

### 1. 配置 API 密钥

进入「设置」页面，配置你的 AI 模型 API 密钥：

| 模型 | 提供商 | 获取地址 |
|------|--------|----------|
| Mimo 2.5 Pro | Mimo | https://mimo.ai |
| DeepSeek V3 | DeepSeek | https://platform.deepseek.com |
| Qwen 3 | 通义千问 | https://dashscope.aliyun.com |
| GPT-4 | OpenAI | https://platform.openai.com |

### 2. 创建智能体

进入「智能体」页面，创建你的第一个 AI 助手：

- 设置名称和角色描述
- 编写系统提示词
- 选择 AI 模型
- 配置温度和最大 token 数
- 选择可用工具

### 3. 开始对话

进入「对话」页面，选择智能体开始聊天：

- 支持多轮对话
- 流式响应，实时输出
- Markdown 渲染，代码高亮

### 4. 编排工作流

进入「工作流」页面，创建自动化流程：

- 拖拽添加节点
- 连接节点形成流程
- 支持条件分支和循环
- 一键运行工作流

### 5. 管理工具

进入「工具」页面，管理可用工具：

- 文件系统：读写本地文件
- 终端：执行命令（沙箱隔离）
- 浏览器：网页抓取
- 支持自定义工具扩展

## API 文档

### 智能体 API

```
GET    /api/agents          # 获取所有智能体
GET    /api/agents/:id      # 获取单个智能体
POST   /api/agents          # 创建智能体
PUT    /api/agents/:id      # 更新智能体
DELETE /api/agents/:id      # 删除智能体
```

### 工作流 API

```
GET    /api/workflows       # 获取所有工作流
GET    /api/workflows/:id   # 获取单个工作流
POST   /api/workflows       # 创建工作流
PUT    /api/workflows/:id   # 更新工作流
DELETE /api/workflows/:id   # 删除工作流
```

### 工具 API

```
GET    /api/tools           # 获取所有工具
GET    /api/tools/:id       # 获取单个工具
POST   /api/tools           # 创建工具
PUT    /api/tools/:id       # 更新工具
DELETE /api/tools/:id       # 删除工具
POST   /api/tools/:id/execute  # 执行工具
```

### 对话 API

```
GET    /api/chat/conversations      # 获取所有会话
GET    /api/chat/conversations/:id  # 获取单个会话
POST   /api/chat/conversations      # 创建会话
POST   /api/chat/messages           # 发送消息（SSE流式）
DELETE /api/chat/conversations/:id  # 删除会话
```

### 设置 API

```
GET    /api/settings          # 获取设置
PUT    /api/settings          # 更新设置
POST   /api/settings/api-keys # 添加 API 密钥
POST   /api/settings/backup   # 导出备份
```

## 许可证

MIT License
