## 1. 架构设计

```mermaid
graph TD
    subgraph "前端展示层"
        A["React 18 + TypeScript"]
        B["Tailwind CSS 3.x"]
        C["React Router Dom 6.x"]
        D["Zustand 状态管理"]
        E["Lucide React 图标库"]
    end

    subgraph "业务组件层"
        F["7个业务页面组件"]
        G["通用UI组件库"]
        H["自定义Hooks"]
    end

    subgraph "数据服务层"
        I["Mock 数据服务"]
        J["API 请求封装"]
        K["本地存储管理"]
    end

    subgraph "工具层"
        L["日期处理 (date-fns)"]
        M["导出工具 (xlsx)"]
        N["表单验证"]
    end
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript 5.x，采用函数式组件 + Hooks 开发模式
- **构建工具**：Vite 5.x，极速开发体验，按需编译
- **样式方案**：Tailwind CSS 3.x，CSS 变量主题系统，原子化样式
- **路由管理**：React Router Dom 6.x，嵌套路由 + 路由守卫
- **状态管理**：Zustand 4.x，轻量级状态管理，支持持久化
- **图标系统**：Lucide React，统一线性图标风格
- **后端服务**：使用 Mock 数据模拟后端接口，便于前端独立开发
- **数据持久化**：localStorage 存储用户偏好、本地草稿

## 3. 路由定义

| 路由路径 | 页面名称 | 功能描述 |
|-------|---------|---------------------|
| `/dashboard` | 数据看板 | 首页概览，区域排名、风险预警、核心指标 |
| `/courses` | 课程标准 | 培训包列表、新建培训包、分岗派课设置 |
| `/store-plans` | 门店计划 | 培训日历、排期管理、签到记录、进度跟踪 |
| `/staff` | 人员花名册 | 员工列表、个人档案、学习记录查看 |
| `/exams` | 考试发布 | 试卷管理、考试列表、成绩查询、补考管理 |
| `/certificates` | 证照资质 | 资质管理、项目授权、有效期预警 |
| `/inspections` | 巡检整改 | 巡检记录、违规案例、整改流程 |

## 4. 数据模型

### 4.1 核心数据模型

```mermaid
erDiagram
    COURSE ||--o{ COURSE_ASSIGNMENT : "分配给"
    COURSE ||--o{ EXAM : "关联考试"
    STORE ||--o{ STAFF : "拥有"
    STAFF ||--o{ LEARNING_RECORD : "产生"
    STAFF ||--o{ EXAM_RESULT : "产生"
    STAFF ||--o{ CERTIFICATE : "持有"
    CERTIFICATE ||--o{ PROJECT_AUTH : "授权"
    STORE ||--o{ TRAINING_PLAN : "制定"
    INSPECTION ||--o{ RECTIFICATION : "生成"
    REGION ||--o{ STORE : "包含"

    COURSE {
        string id "课程ID"
        string title "课程名称"
        string type "培训包/新项目"
        array positions "适用岗位"
        string deadline "截止日期"
        string status "草稿/已发布/已过期"
    }

    STAFF {
        string id "员工ID"
        string name "姓名"
        string position "岗位:医生/护士/咨询师/前台"
        string storeId "所属门店"
        date hireDate "入职日期"
    }

    EXAM {
        string id "考试ID"
        string courseId "关联课程"
        array passScores "分岗及格线"
        int maxAttempts "最大考试次数"
    }

    EXAM_RESULT {
        string id "成绩ID"
        string staffId "员工ID"
        string examId "考试ID"
        int score "分数"
        int attempt "第几次考试"
        boolean passed "是否通过"
    }

    CERTIFICATE {
        string id "资质ID"
        string staffId "员工ID"
        string type "资质类型"
        string certificateNo "证件编号"
        date expireDate "有效期至"
    }

    STORE {
        string id "门店ID"
        string name "门店名称"
        string region "所属区域"
        string manager "门店负责人"
    }

    TRAINING_PLAN {
        string id "计划ID"
        string storeId "门店ID"
        string courseId "课程ID"
        datetime planTime "计划时间"
        string avoidPeak "是否避峰"
    }

    LEARNING_RECORD {
        string id "记录ID"
        string staffId "员工ID"
        string courseId "课程ID"
        datetime signInTime "签到时间"
        int duration "学习时长(分钟)"
    }

    INSPECTION {
        string id "巡检ID"
        string inspectorId "督导ID"
        string storeId "门店ID"
        date inspectDate "巡检日期"
        array issues "发现问题"
    }

    RECTIFICATION {
        string id "整改ID"
        string inspectionId "巡检ID"
        string status "待整改/整改中/已完成"
        date deadline "整改截止"
    }
```

### 4.2 岗位及格线配置

```typescript
export const POSITION_PASS_SCORES = {
  doctor: 85,
  nurse: 80,
  consultant: 75,
  reception: 70,
} as const;

export const POSITION_LABELS = {
  doctor: '医生',
  nurse: '护士',
  consultant: '咨询师',
  reception: '前台',
} as const;
```

### 4.3 高峰时段配置

```typescript
export const PEAK_HOURS = [
  { start: '09:00', end: '11:00', label: '上午接诊高峰' },
  { start: '14:00', end: '16:00', label: '下午接诊高峰' },
];
```

## 5. 项目目录结构

```
src/
├── components/           # 通用UI组件
│   ├── Layout/          # 布局组件
│   ├── Table/           # 数据表格组件
│   ├── Chart/           # 图表组件
│   ├── Form/            # 表单组件
│   └── common/          # 通用组件(按钮、卡片、弹窗等)
├── pages/               # 业务页面
│   ├── Dashboard/       # 数据看板
│   ├── Courses/         # 课程标准
│   ├── StorePlans/      # 门店计划
│   ├── Staff/           # 人员花名册
│   ├── Exams/           # 考试发布
│   ├── Certificates/    # 证照资质
│   └── Inspections/     # 巡检整改
├── hooks/               # 自定义Hooks
├── store/               # Zustand状态管理
├── types/               # TypeScript类型定义
├── utils/               # 工具函数
│   ├── date.ts          # 日期处理
│   ├── export.ts        # 导出功能
│   └── validation.ts    # 表单验证
├── mock/                # Mock数据
├── router/              # 路由配置
├── App.tsx
└── main.tsx
```

## 6. 核心功能实现要点

### 6.1 新项目强制培训流程
1. 总部创建培训包时标记 `isMandatory: true`
2. 系统根据 `applicablePositions` 自动推送至对应员工
3. 每 24 小时检查 `deadline`，向未完成员工发送提醒
4. 员工完成学习、考试、签字确认后状态变为 `completed`

### 6.2 分岗派课机制
1. 课程关联多个 `positionIds`
2. 员工登录时根据 `staff.position` 过滤可见课程
3. 考试时根据岗位自动应用对应 `passScore`

### 6.3 自动补考逻辑
1. 考试未通过时自动创建 `examResult` 记录 `passed: false`
2. 检查 `attempt < maxAttempts`，自动生成补考安排
3. 3次补考仍未通过时标记 `trainingStatus: 'pending'` 并触发风险预警

### 6.4 门店排班避峰校验
1. 选择培训时间时校验是否在 `PEAK_HOURS` 范围内
2. 高峰时段给出红色警告并阻止提交
3. 提供推荐时段自动填充功能

### 6.5 资质与项目授权关联
1. 医美项目 `requiredCertificates` 字段定义所需资质
2. 员工操作项目前校验其有效资质
3. 资质到期前 90/60/30 天触发多级预警

### 6.6 数据导出功能
使用 `xlsx` 库实现 Excel 导出，支持：
- 自定义导出列
- 按时间范围筛选
- 多 sheet 导出
- 导出前数据预览
