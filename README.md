# 数据字典补全协同工作台

一个面向数据产品团队的协同工作平台，将字段发现、释义填写、owner 确认、冲突合并和发布归档串成完整流程。

## 项目概述

本项目采用前后端分离架构，提供完整的字段资产管理流程：

- **字段待办队列**：展示待处理的字段资产
- **释义编辑页**：编辑字段释义、业务公式和示例
- **Owner 确认中心**：管理确认任务和审批流程
- **冲突合并器**：处理释义冲突并合并
- **发布预览**：预览和发布字段资产
- **完整率仪表盘**：展示字段完整度统计
- **版本时间线**：查看释义版本历史

## 技术栈

### 前端
- React 18
- TypeScript 5
- Vite 5
- Mantine UI 7

### 后端
- Node.js 20
- Fastify 4
- TypeScript 5
- PostgreSQL 16

## 项目结构

```
.
├── frontend/                 # 前端项目
│   ├── src/                  # 业务代码
│   │   ├── components/       # React 组件
│   │   ├── pages/            # 页面组件
│   │   ├── hooks/            # 自定义 Hooks
│   │   ├── services/         # API 服务
│   │   ├── stores/           # 状态管理
│   │   ├── types/            # TypeScript 类型
│   │   └── utils/            # 工具函数
│   └── tests/                # 测试文件
├── backend/                  # 后端项目
│   ├── src/                  # 业务代码
│   │   ├── routes/           # API 路由
│   │   ├── services/         # 业务逻辑
│   │   ├── models/           # 数据模型
│   │   ├── repositories/     # 数据访问层
│   │   ├── types/            # TypeScript 类型
│   │   └── utils/            # 工具函数
│   └── tests/                # 测试文件
├── docker-compose.yml        # Docker Compose 配置
├── README.md
├── LICENSE
└── NOTICE
```

## 安装与初始化

### 前置要求

- Node.js >= 20.0.0
- Docker >= 24.0.0
- Docker Compose >= 2.20.0
- pnpm >= 8.0.0 (推荐) 或 npm >= 10.0.0

### 1. 克隆项目

```bash
git clone <repository-url>
cd B02331
```

### 2. 启动数据库

```bash
docker-compose up -d postgres
```

等待 PostgreSQL 启动完成（约 10 秒）。

### 3. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 4. 初始化数据库

```bash
cd ../backend
npm run db:init
npm run db:seed
```

## 启动项目

### 开发模式

#### 启动后端服务

```bash
cd backend
npm run dev
```

后端服务将运行在 `http://localhost:3001`

#### 启动前端服务

在新的终端窗口中：

```bash
cd frontend
npm run dev
```

前端服务将运行在 `http://localhost:5173`

### 生产模式

```bash
# 构建后端
cd backend
npm run build
npm start

# 构建前端
cd ../frontend
npm run build
npm run preview
```

## 测试

### 后端测试

```bash
cd backend
npm test                    # 运行所有测试
npm run test:coverage       # 运行测试并生成覆盖率报告
```

### 前端测试

```bash
cd frontend
npm test                    # 运行所有测试
npm run test:coverage       # 运行测试并生成覆盖率报告
```

## 验收演示步骤

### 1. 查看字段待办队列

1. 打开浏览器访问 `http://localhost:5173`
2. 左侧面板显示待处理字段队列
3. 字段按 `usageScore` 降序排列
4. 点击字段可查看详情

### 2. 编辑释义

1. 在左侧队列选择一个字段
2. 中间编辑器显示字段详情
3. 填写以下内容：
   - `meaningText`：字段释义
   - `businessFormula`：业务公式
   - `exampleSentence`：示例说明
4. 点击"保存"按钮
5. 验证：版本时间线新增一条记录

### 3. Owner 确认流程

1. 保存释义后，右侧面板自动创建确认任务
2. 在确认中心查看待确认任务列表
3. 点击"确认"或"退回"按钮
4. 填写确认意见
5. 验证：
   - 确认中心任务状态更新
   - 发布预览中字段状态变化
   - 版本时间线显示确认记录

### 4. 冲突合并

1. 创建释义冲突场景（两个用户编辑同一字段）
2. 右侧面板显示冲突提示
3. 选择保留哪个版本或手动合并
4. 填写合并后的最终文本
5. 验证：
   - 冲突标记消失
   - 版本时间线显示合并记录

### 5. 发布预览

1. 切换到"发布预览"标签
2. 查看待发布字段列表
3. 确认无冲突字段
4. 填写发布说明
5. 点击"发布"按钮
6. 验证：
   - 发布记录生成
   - 字段状态更新为已发布
   - 完整率仪表盘更新

### 6. 完整率仪表盘

1. 查看仪表盘统计：
   - 总字段数
   - 已释义字段数
   - 已确认字段数
   - 已发布字段数
   - 加权完整率（按 `usageScore` 计算）
2. 验证：数据与队列状态一致

### 7. 版本时间线

1. 选择任意字段
2. 查看该字段的所有版本历史
3. 每个版本显示：
   - 版本号
   - 释义内容
   - 编辑人
   - 编辑时间
   - 确认状态

### 跨模块联动验证

#### 场景 1：编辑释义触发多模块更新

1. 编辑并保存一个字段的释义
2. 验证：
   - 版本时间线新增版本记录 ✓
   - 确认中心自动创建确认任务 ✓
   - 发布预览中字段状态更新 ✓

#### 场景 2：冲突字段禁止发布

1. 创建一个有冲突的字段
2. 尝试在发布预览中发布该字段
3. 验证：
   - 发布按钮禁用 ✓
   - 显示"存在未处理冲突"提示 ✓

## API 文档

启动后端服务后，访问 `http://localhost:3001/documentation` 查看 Swagger API 文档。

### 主要 API 端点

#### 字段资产
- `GET /api/assets` - 获取字段列表
- `GET /api/assets/:assetKey` - 获取字段详情
- `GET /api/assets/completeness` - 获取完整率统计

#### 释义版本
- `POST /api/meanings` - 创建释义版本
- `GET /api/meanings/:assetKey/versions` - 获取版本历史
- `PUT /api/meanings/:assetKey` - 更新释义

#### 确认任务
- `GET /api/confirmations` - 获取确认任务列表
- `POST /api/confirmations` - 创建确认任务
- `PUT /api/confirmations/:assetKey` - 确认/退回任务

#### 冲突合并
- `GET /api/conflicts` - 获取冲突列表
- `POST /api/conflicts` - 创建冲突记录
- `PUT /api/conflicts/:assetKey` - 解决冲突

#### 发布记录
- `GET /api/publishes` - 获取发布记录列表
- `POST /api/publishes` - 创建发布记录
- `POST /api/publishes/:publishNo/rollback` - 回滚发布

## 开发指南

### 代码规范

- 使用 ESLint 进行代码检查
- 使用 Prettier 进行代码格式化
- 遵循 TypeScript 严格模式

### 提交规范

使用 Conventional Commits 规范：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `test:` 测试相关
- `refactor:` 代码重构

## 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。
