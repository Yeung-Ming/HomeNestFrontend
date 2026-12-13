# FanControl · HomeNest 前端

HomeNest 树莓派智能家居的 Web 控制端，基于 Vue 3 + Vuetify 3，对接 HomeNest V2 后端。

前端不直接操作 GPIO：设备实例、继电器状态与定时调度全部由后端维护，页面只负责采集输入、发起请求与展示结果。

> 版本说明：当前 `feat/v2` 分支完成了请求层、路由、设备注册/编辑与定时能力的重构；`main` 分支仍对应 v1 实现，其 `README.md` 保持原样。

## 目录

1. [项目简介](#1-项目简介)
2. [本次新增功能（v2）](#2-本次新增功能v2)
3. [技术栈](#3-技术栈)
4. [快速开始](#4-快速开始)
5. [环境与请求链路](#5-环境与请求链路)
6. [目录结构](#6-目录结构)
7. [架构说明](#7-架构说明)
8. [路由与页面](#8-路由与页面)
9. [API 一览](#9-api-一览)
10. [定时任务](#10-定时任务)
11. [设备类型（typeCode）扩展指南](#11-设备类型typecode扩展指南)
12. [已知限制](#12-已知限制)
13. [开发约定](#13-开发约定)
14. [许可](#14-许可)

## 1. 项目简介

HomeNest 是一套运行在树莓派上的智能家居系统。FanControl 是其配套的前端控制台，提供以下能力：

- 查看房间内的设备列表与开关状态；
- 进入设备详情页控制继电器；
- 注册新设备、编辑已有设备；
- 为设备配置每周重复的长期定时；
- 设置「N 分钟后切换一次」的短期定时。

设备标识统一使用后端的数字 `device.id`，URL 形如 `/device/12`，不再使用设备名称作为主键。

## 2. 本次新增功能（v2）

### 2.1 设备注册

- 新增路由 `/device/new`，对应 `src/views/deviceEdit/DeviceEdit.vue`。
- 页面加载时获取 IO 列表（`GET /io`）与后端支持的设备类型（`GET /device/types`）。
- 表单包含：设备名称、设备类型、输出引脚与触发方式、可选的输入引脚与触发方式，以及长期定时规则。
- 提交 `POST /device`；若同时启用了长期定时，会把 `timerTask` 一并带上，由后端在创建设备时直接建立规则。
- 保存成功后跳转到新设备的详情页。

### 2.2 设备编辑

- 新增路由 `/device/:id/edit`，与新增页复用同一组件。
- 回填设备基础信息与长期定时规则。
- 当前不允许在编辑时修改设备类型（下拉框禁用），避免误触发后端实例重建。
- 关闭已启用的长期定时时，会弹出确认框，让用户选择「忽略当天」或「直接关闭」。

### 2.3 长期定时

- 规则由「重复星期 + 触发时间 + 到点状态 + 保持时长」组成。
- 支持多选星期、精确到秒的触发时间；只选到分钟时前端会自动补 `:00`。
- 保持时长以毫秒提交，`0` 表示切换后不自动恢复。
- 详情页卡片展示规则摘要，支持编辑、关闭、忽略当天、取消忽略。
- 新增设备时可以把规则随设备一起创建。

### 2.4 短期定时

- 在详情页为当前设备安排「N 秒/分钟后切换一次」的任务。
- 提供 5、10、30、60 分钟的快捷选项，默认 30 分钟。
- 任务列表每秒刷新剩余时间，到点后自动重新拉取设备状态与任务列表。
- 支持按方向取消任务。
- 短期任务只存在于后端内存中，服务重启即丢失。

### 2.5 IO 选择器

- 新增 `src/components/IoSelect.vue`。
- 选项展示「物理地址 · 功能 · `pi_io.id`」，并标注「已占用」或「本设备占用」。
- 已被其他设备占用的 IO 禁止选择；编辑本设备时，自己已占用的 IO 仍可继续选中。
- **提交的是 `pi_io.id`，不是物理引脚号 `address`。**

### 2.6 设备详情页重构

- 设备、长期定时、短期任务三路数据并行加载，互不阻塞。
- 控制逻辑拆分到 `src/views/devices/switch/Switch.vue`，定时逻辑拆分为独立卡片组件。
- 页面重新获得焦点时自动刷新数据。
- 兼容 Android WebView 的返回键：监听 `native-back` 事件与 `window.onNativeBack`，连续按两次才退出应用。
- 非 `switch` 类型统一落到 `src/views/Error.vue` 兜底。

### 2.7 统一请求层

- 新增 `src/api/http.js`：单例 axios、统一响应解包、统一错误类型 `ApiError`。
- 新增 `src/api/device.js`、`src/api/io.js`：按领域拆分接口函数。
- 页面不再手写 `response.data.success` 判断，也不再通过 `inject('axios')` 取实例。

### 2.8 环境化配置

- 新增 `.env.development` 与 `.env.production`，把 `baseURL`、代理目标、超时从源码中抽离。
- `vite.config.js` 增加 `/api` 代理，开发期直接指向树莓派后端。

### 2.9 列表与交互细节

- 设备列表按名称排序后再渲染，避免后端返回顺序不稳定造成跳动。
- 增加加载态、空态、错误态与重试按钮。
- 设备卡片展示类型图标、类型名称与开关状态标签。

### 2.10 工程清理

- 删除 v1 遗留的 `src/request/index.js`、`src/components/OpenState.vue`。
- 从版本库删除误入库的生产构建产物 `HomeControlFrontEnd/` 与 `HomeControlFrontEnd.zip`，并加入 `.gitignore`。

## 3. 技术栈

| 类别 | 选型                              | 版本      |
| ---- | --------------------------------- | --------- |
| 框架 | Vue                               | 3.5       |
| 构建 | Vite（`rolldown-vite`）           | 7.2       |
| UI   | Vuetify                           | 3.11      |
| 路由 | Vue Router                        | 4.6       |
| 请求 | Axios                             | 1.13      |
| 图标 | `@mdi/js`、`@jamescoyle/vue-icon` | 7.4 / 0.1 |
| 工具 | `lodash-es`                       | 4.17      |

运行环境要求：Node.js 20+、pnpm。

## 4. 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器（0.0.0.0:5173，便于手机或局域网访问）
pnpm dev

# 生产构建（输出到 dist/，已被 .gitignore 忽略）
pnpm build

# 本地预览构建产物
pnpm preview
```

默认后端地址由 `.env.development` 中的 `VITE_PROXY_TARGET` 决定，当前为 `http://192.168.3.10:8080`。修改后端地址时只改环境变量，不要改源码。

## 5. 环境与请求链路

### 5.1 环境变量

| 变量                | 开发环境                   | 生产环境 | 说明                                         |
| ------------------- | -------------------------- | -------- | -------------------------------------------- |
| `VITE_API_BASE_URL` | `/api`                     | `/`      | axios 的 `baseURL`，开发期带前缀便于代理识别 |
| `VITE_PROXY_TARGET` | `http://192.168.3.10:8080` | 不设置   | 仅 Vite 开发服务器使用，生产构建会忽略       |
| `VITE_API_TIMEOUT`  | `10000`                    | `10000`  | 请求超时，单位毫秒                           |

> `VITE_` 前缀的变量会被打包进客户端代码，**不要放任何密钥**。

### 5.2 开发环境请求流程

开发期通过 Vite 的 proxy 转发，浏览器只看到同源的 `/api/*`，因此不存在跨域问题。

```mermaid
sequenceDiagram
    participant V as 页面组件
    participant A as api/device.js
    participant H as api/http.js
    participant P as Vite Dev Server
    participant B as 树莓派后端

    V->>A: listDevices({ pageNo: 1, pageSize: 50 })
    A->>H: http.get("/device", { params })
    H->>P: GET /api/device?pageNo=1&pageSize=50
    P->>B: GET /device?pageNo=1&pageSize=50（rewrite 去掉 /api）
    B-->>P: 200 { success, code, message, data }
    P-->>H: 200 { success, code, message, data }
    H-->>A: data（拦截器已解包）
    A-->>V: 设备数组
```

具体步骤：

1. 页面调用 `src/api/device.js` 中的函数，例如 `listDevices()`。
2. `http.js` 使用 `baseURL = /api` 拼出 `/api/device?...`。
3. `vite.config.js` 中 `server.proxy['/api']` 命中请求，转发到 `VITE_PROXY_TARGET`。
4. 代理的 `rewrite` 去掉 `/api` 前缀，后端实际收到 `/device?...`。
5. 后端返回统一响应结构，响应拦截器解包并只把 `data` 交给页面。

### 5.3 生产环境请求流程

生产构建读取 `.env.production`，`VITE_API_BASE_URL=/`，因此 axios 产生的请求是 `GET /device` 这样的同源相对路径。

```mermaid
sequenceDiagram
    participant V as 页面组件
    participant H as api/http.js
    participant S as 静态服务器 / 反向代理
    participant B as 后端

    V->>H: listDevices()
    H->>S: GET /device（baseURL = /）
    S->>B: 按部署规则转发 /device
    B-->>S: { success, code, message, data }
    S-->>H: 同上
    H-->>V: data
```

部署时需要满足以下任一条件：

1. **同源反向代理（推荐）**：Nginx 等把 `/device`、`/io` 等接口路径转发到后端，静态资源仍由前端目录提供。
2. **后端直接托管前端**：把 `dist/` 放到后端的静态资源目录，保证接口与页面同源。
3. **跨域部署**：前后端不同源时，需要后端开启 CORS，并把 `VITE_API_BASE_URL` 改成后端的绝对地址（例如 `https://api.example.com/`），然后重新构建。

另外，前端使用 `createWebHistory`，生产服务器必须配置 SPA fallback（找不到文件时回退到 `index.html`），否则刷新 `/device/12` 会 404。

> 注意：生产环境**不会**自动补 `/api` 前缀。如果网关确实以 `/api` 转发，请把 `VITE_API_BASE_URL` 显式改为 `/api`。

### 5.4 响应解包与错误处理

后端统一响应结构：

```json
{
  "success": true,
  "code": 200,
  "message": "ok",
  "data": {}
}
```

`src/api/http.js` 的响应拦截器规则：

- 响应体包含 `success` 字段且为 `false`：抛出 `ApiError(message, code, body)`。
- 响应体包含 `success` 字段且为 `true`：直接返回 `body.data`。
- 响应体不是上述结构：原样返回，兼容非标准接口。
- HTTP 错误或网络异常：统一转换为 `ApiError`。
  - 超时（`ECONNABORTED`、`timeout`、`超时`）→ `code = 'TIMEOUT'`，提示「设备未响应（请求超时）」。
  - 其他网络错误 → `code = 'NETWORK'`，提示「网络请求失败，请检查网络连接」。

页面侧只需要 `try/catch` 并读取 `error.message`：

```js
try {
  const data = await listDevices()
  devices.value = data || []
} catch (error) {
  errorMessage.value = error.message
}
```

### 5.5 修改后端地址

- 开发环境：修改 `.env.development` 的 `VITE_PROXY_TARGET`，重启 `pnpm dev`。
- 生产环境：修改 `.env.production` 的 `VITE_API_BASE_URL`，重新执行 `pnpm build`。
- 不要把地址写回 `vite.config.js` 或 `src/api/http.js`，否则会重新变成硬编码。

## 6. 目录结构

```text
FanControl/
├─ .env.development            # 开发环境变量（/api + 代理目标）
├─ .env.production             # 生产环境变量（同源 /）
├─ index.html                  # 应用入口 HTML
├─ vite.config.js              # Vite、Vuetify 自动导入、/api 代理
├─ package.json
├─ public/                     # 静态资源（设备图标等，按 /xxx.png 访问）
├─ src/
│  ├─ main.js                  # 应用入口：路由、Vuetify
│  ├─ App.vue                  # 根组件，仅承载 router-view
│  ├─ api/
│  │  ├─ http.js               # axios 单例、响应拦截器、ApiError
│  │  ├─ device.js             # 设备、定时、短期任务接口
│  │  └─ io.js                 # IO 列表接口
│  ├─ components/
│  │  ├─ DeviceComponent.vue   # 设备列表卡片
│  │  ├─ IoSelect.vue          # IO 选择器
│  │  └─ timer/
│  │     ├─ LongTermTimerCard.vue    # 长期定时展示与操作
│  │     ├─ TemporaryTimerCard.vue   # 短期定时表单与任务列表
│  │     ├─ TimerRuleForm.vue        # 长期定时规则表单
│  │     ├─ TimerDisableDialog.vue   # 关闭定时的二选一确认框
│  │     └─ DurationInput.vue        # 秒/分钟时长输入
│  ├─ constants/
│  │  └─ device.js             # 设备类型、触发方式、星期常量
│  ├─ plugins/
│  │  ├─ message.js            # 全局 toast（success/warn/error）
│  │  ├─ Message.vue           # toast 组件
│  │  └─ LoadingOverlay.vue    # 加载遮罩
│  ├─ router/
│  │  └─ index.js              # 路由表
│  ├─ utils/
│  │  └─ timer.js              # 定时规则的纯函数（格式化、校验、序列化）
│  ├─ views/
│  │  ├─ index/Devices.vue             # 设备列表
│  │  ├─ deviceDetail/DeviceDetail.vue # 设备详情编排
│  │  ├─ deviceEdit/DeviceEdit.vue     # 设备注册/编辑
│  │  ├─ devices/switch/Switch.vue     # 开关控制面板
│  │  ├─ devices/speeder/Speeder.vue   # v1 遗留，未接入路由
│  │  └─ Error.vue                     # 未支持类型的兜底页
│  ├─ assets/                  # 图片资源（设备图标实际放在 public/）
│  └─ style.css                # 全局样式（当前未在 main.js 中引入）
└─ dist/                       # 构建产物，已忽略
```

## 7. 架构说明

### 7.1 分层

```mermaid
flowchart TD
    V["views/* 页面"] --> C["components/* 展示与交互组件"]
    V --> U["utils/* 纯函数"]
    C --> A["api/* 领域接口"]
    V --> A
    A --> H["api/http.js axios 单例 + 拦截器"]
    H --> N["HomeNest 后端 REST API"]
```

职责边界：

- `views/*`：路由级页面，负责加载数据、编排组件、处理页面级状态。
- `components/*`：可复用的展示与交互组件，不直接依赖路由。
- `api/*`：唯一的网络出口，函数名即业务语义。
- `utils/*`：无副作用的纯函数，便于单独测试。
- `constants/*`：所有枚举值与中文标签的唯一来源（新增代码应尽量向此收拢）。

### 7.2 与 v1 的差异

| 维度       | v1                                      | v2                                               |
| ---------- | --------------------------------------- | ------------------------------------------------ |
| 请求入口   | `app.provide('axios')` + 页面 `inject`  | `src/api/*` 模块化封装                           |
| 后端地址   | 硬编码 `http://192.168.3.12:8080`       | 环境变量 + Vite 代理                             |
| 超时       | 3000 毫秒                               | 10000 毫秒，可配置                               |
| 响应处理   | 每个页面手写 `success` / `message` 判断 | 拦截器统一解包，`ApiError` 统一抛出              |
| 设备标识   | 设备名称 `deviceName`                   | 数字 `device.id`                                 |
| 路由       | `/detail/:deviceType?/:deviceName?`     | `/device/:id`、`/device/new`、`/device/:id/edit` |
| 详情页     | 页面内直接请求并内联控制逻辑            | 页面只做数据编排，控制与定时拆分为组件           |
| 定时能力   | 无                                      | 长期定时 + 短期定时                              |
| 设备类型   | 组件内分散 map                          | `constants/device.js` + 后端类型列表             |
| 错误提示   | 页面内零散调用                          | `ApiError` + 全局 toast                          |
| 构建产物   | `HomeControlFrontEnd/` 入库             | 已删除并加入 `.gitignore`                        |
| 死代码     | `OpenState.vue`、`request/index.js`     | 已删除                                           |
| 未处理路由 | 无兜底                                  | 未知路径重定向到首页                             |

### 7.3 关键约定

1. **设备 ID 一律用数字**：路由参数进入页面后立即 `Number(route.params.id)`，接口路径直接拼接。
2. **IO 一律传 `pi_io.id`**：`switch_do` / `switch_di` 不是物理引脚号；`IoSelect` 已经做了这层映射。
3. **保存设备会重建后端实例**：`POST /device` 更新基础信息后，服务端会按新配置重建设备实例，长期定时与短期任务可能被清空。保存成功后应重新拉取详情与定时数据。
4. **短期任务只在内存中**：服务重启会丢失；同一方向的新任务会替换旧任务。
5. **保持后端字段拼写**：`temporaySwitchTask` 是后端既有拼写（少了 `r`），前端在 `src/api/device.js` 中做了映射并保持兼容，**不要单方面纠正**，否则接口会静默丢失短期任务。
6. **时间格式**：`whatTime` 使用 `HH:mm:ss`；`taskDuration`、`hopeHowLongChangeStatus` 使用毫秒；`ignoreDate` 使用浏览器本地日期 `YYYY-MM-DD`。前端与树莓派后端需处于同一时区（UTC+8）。
7. **类型判断集中化**：新增代码不要散落 `deviceType === 'switch'` 的字符串比较，应通过 `constants/device.js` 提供的判断函数（详见第 11 节）。

## 8. 路由与页面

| 路径               | 路由名          | 页面组件                              | 说明             |
| ------------------ | --------------- | ------------------------------------- | ---------------- |
| `/`                | `index`         | `views/index/Devices.vue`             | 设备列表         |
| `/device/new`      | `device-new`    | `views/deviceEdit/DeviceEdit.vue`     | 注册设备         |
| `/device/:id/edit` | `device-edit`   | `views/deviceEdit/DeviceEdit.vue`     | 编辑设备         |
| `/device/:id`      | `device-detail` | `views/deviceDetail/DeviceDetail.vue` | 详情、控制与定时 |
| `/:pathMatch(.*)*` | —               | —                                     | 重定向到 `/`     |

页面与接口对应关系：

| 页面     | 主要接口                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| 设备列表 | `GET /device`                                                                                                   |
| 设备详情 | `GET /device/{id}`、`POST /device/operate`、`GET /device/{id}/timer`、`GET /device/{id}/temporary-tasks`        |
| 注册设备 | `GET /io`、`GET /device/types`、`POST /device`                                                                  |
| 编辑设备 | `GET /device/{id}`、`GET /device/{id}/timer`、`GET /io`、`POST /device`、`PUT /device/{id}/timer`、忽略相关接口 |

## 9. API 一览

### 9.1 接口列表

> 下表路径均为「后端实际路径」。开发环境由 axios 自动加 `/api` 前缀，再由代理去掉。

| 方法   | 路径                                       | 说明                             | 前端封装              |
| ------ | ------------------------------------------ | -------------------------------- | --------------------- |
| GET    | `/device?pageNo=&pageSize=`                | 设备分页列表                     | `listDevices`         |
| GET    | `/device/{id}`                             | 设备详情                         | `getDevice`           |
| GET    | `/device/types`                            | 后端支持的设备类型列表           | `listDeviceTypes`     |
| POST   | `/device`                                  | 新增设备；带 `deviceId` 时为更新 | `registerDevice`      |
| POST   | `/device/operate`                          | 开关控制，可附带短期任务         | `operateDevice`       |
| GET    | `/device/{id}/timer`                       | 读取长期定时                     | `getDeviceTimer`      |
| PUT    | `/device/{id}/timer`                       | 保存或停用长期定时               | `saveDeviceTimer`     |
| POST   | `/device/ignore/create_ignore`             | 忽略当天（跳过下一次触发）       | `createIgnore`        |
| POST   | `/device/ignore/remove_ignore`             | 取消忽略                         | `removeIgnore`        |
| GET    | `/device/{id}/temporary-tasks`             | 短期任务列表                     | `listTemporaryTasks`  |
| DELETE | `/device/{id}/temporary-tasks/{direction}` | 取消指定方向的短期任务           | `cancelTemporaryTask` |
| GET    | `/io?driverBoard=`                         | IO 列表，可按驱动板过滤          | `listIo`              |

### 9.2 设备对象与提交字段

设备详情返回示例：

```json
{
  "id": 12,
  "name": "卫生间抽风机",
  "deviceType": "switch",
  "open": false,
  "switch": {
    "doIoId": 3,
    "diIoId": 4,
    "triggerDo": "Height",
    "triggerDi": "Low"
  }
}
```

新增设备（同时启用长期定时）：

```json
{
  "deviceType": "switch",
  "deviceName": "卫生间抽风机",
  "switch_do": 3,
  "trigger_do": "Height",
  "switch_di": 4,
  "trigger_di": "Low",
  "timerTask": {
    "enable": true,
    "dayListForTimerTask": ["MONDAY", "WEDNESDAY"],
    "whatTime": "18:30:00",
    "taskHopeState": true,
    "taskDuration": 1800000
  }
}
```

更新设备：

```json
{
  "deviceId": 12,
  "deviceType": "switch",
  "deviceName": "卫生间抽风机",
  "switch_do": 3,
  "trigger_do": "Height",
  "switch_di": 4,
  "trigger_di": "Low"
}
```

字段说明：

- `deviceId`：只在更新时出现；新增时不传。
- `timerTask`：只在新增且启用了长期定时时随设备一起提交；编辑时定时规则通过 `PUT /device/{id}/timer` 单独保存。
- `switch_di` / `trigger_di`：未绑定输入引脚时完全省略，避免后端把 `0` 当成有效 IO。
- `trigger_do` / `trigger_di`：取值 `Height`（高电平触发）或 `Low`（低电平触发），大小写敏感。

IO 对象示例（`GET /io`）：

```json
{
  "id": 3,
  "address": 17,
  "feature": "GPIO",
  "description": "继电器 1",
  "used": true
}
```

### 9.3 定时相关字段

长期定时规则：

| 字段                  | 类型     | 说明                                         |
| --------------------- | -------- | -------------------------------------------- |
| `enable`              | boolean  | 是否启用                                     |
| `dayListForTimerTask` | string[] | `MONDAY` 至 `SUNDAY`                         |
| `whatTime`            | string   | `HH:mm:ss`，前端会把 `HH:mm` 补成 `HH:mm:ss` |
| `taskHopeState`       | boolean  | 到点后的目标状态，`true` 为开，`false` 为关  |
| `taskDuration`        | number   | 切换后保持的毫秒数，`0` 表示不自动恢复       |
| `ignores`             | string[] | 只读，已忽略的日期列表                       |

短期任务字段：

| 字段                      | 类型    | 说明                                    |
| ------------------------- | ------- | --------------------------------------- |
| `hopeSwitchStatus`        | boolean | 到点后希望的状态                        |
| `hopeHowLongChangeStatus` | number  | 延迟毫秒数                              |
| `direction`               | string  | 任务方向，由后端返回，取消接口原样使用  |
| `fireAt`                  | string  | 预计执行时间，ISO 8601 字符串           |
| `remainingMs`             | number  | 剩余毫秒数，`fireAt` 解析失败时作为兜底 |

## 10. 定时任务

### 10.1 长期定时

用户可见的操作路径：

1. **详情页卡片**（`LongTermTimerCard.vue`）展示规则摘要：星期、时间、到点状态、保持时长。
2. 点击「设置规则」或「编辑规则」，在弹窗中编辑（`TimerRuleForm.vue`），保存时调用 `PUT /device/{id}/timer`。
3. 点击「关闭定时」，弹出 `TimerDisableDialog.vue`，提供两种方式：
   - **忽略当天**：调用 `POST /device/ignore/create_ignore`，只跳过下一次触发，规则继续保留；
   - **直接关闭**：调用 `PUT /device/{id}/timer` 并提交 `{ "enable": false }`，规则不再触发。
4. 已设置忽略时，卡片显示「已设置跳过下一次触发」，可以调用 `POST /device/ignore/remove_ignore` 取消。
5. **新增设备**时，规则以 `timerTask` 字段随 `POST /device` 一起提交，不额外交互。

校验规则（`src/utils/timer.js` 的 `validateTimerRule`）：

- 启用时至少选择一天；
- 必须选择触发时间；
- 保持时长必须是非负整数。

### 10.2 短期定时

- 表单默认把「到点状态」设为当前状态的反面；设备状态变化时会跟随更新。
- 提交时调用 `POST /device/operate`，请求体形如：

```json
{
  "id": 12,
  "deviceOpen": false,
  "temporaySwitchTask": {
    "hopeSwitchStatus": true,
    "hopeHowLongChangeStatus": 1800000
  }
}
```

- 任务列表通过 `GET /device/{id}/temporary-tasks` 获取，前端每秒计算剩余时间。
- 到达执行时间后，前端会隔 3 秒触发一次刷新，直到后端把任务从列表中移除。
- 取消任务调用 `DELETE /device/{id}/temporary-tasks/{direction}`。

> 短期任务是内存态数据：服务重启即丢失；对同一方向再次下达任务会替换旧任务；保存设备基础信息也可能导致实例重建、任务失效。

## 11. 设备类型（typeCode）扩展指南

### 11.1 当前类型码的流转

设备类型在代码中统一叫 `deviceType`；后端 `GET /device/types` 返回的 `code` 即类型码（typeCode）。当前只实现了 `switch` 的控制面板。

```mermaid
flowchart LR
    T["GET /device/types"] --> N["normalizeTypes()<br/>失败时回退到 DEVICE_TYPE_OPTIONS"]
    N --> S["v-select 绑定 form.deviceType"]
    S --> P["POST /device<br/>{ deviceType, ... }"]
    P --> D["GET /device/{id}<br/>device.deviceType"]
    D --> Q{"isSwitchType(deviceType)?"}
    Q -->|"是"| W["SwitchView + 长期/短期定时"]
    Q -->|"否"| E["ErrorView 兜底"]
```

当前使用类型码的位置比较分散，扩展前应先了解：

- `src/constants/device.js`：`DEVICE_TYPE_SWITCH`、`DEVICE_TYPE_OPTIONS`、`DEVICE_TYPE_LABELS`；
- `src/views/deviceEdit/DeviceEdit.vue`：表单默认值 `'switch'`、编辑守卫 `deviceType !== 'switch'`、`normalizeTypes()`、提交字段；
- `src/views/deviceDetail/DeviceDetail.vue`：`isSwitch` 判断；
- `src/components/DeviceComponent.vue`：图标与类型名称映射；
- `src/views/Error.vue`：未支持类型的兜底文案。

### 11.2 场景一：`switch` 的 typeCode 变更或新增别名

如果后端把 `switch` 改成 `Switch`、`switch_v2` 等新值，或需要同时兼容新旧写法，**不要逐个页面改字符串**，而是先在常量层提供判断函数：

```js
// src/constants/device.js
export const DEVICE_TYPE_SWITCH = 'switch'

// 兼容后端历史写法与新类型码
export const SWITCH_TYPE_CODES = new Set(['switch', 'Switch', 'switch_v2'])

export function isSwitchType(code) {
  return SWITCH_TYPE_CODES.has(String(code ?? '').trim())
}
```

然后替换所有直接比较：

| 文件                  | 原写法                           | 改成                                            |
| --------------------- | -------------------------------- | ----------------------------------------------- |
| `DeviceDetail.vue`    | `deviceType === 'switch'`        | `isSwitchType(device.value?.deviceType)`        |
| `DeviceEdit.vue`      | `device.deviceType !== 'switch'` | `!isSwitchType(device.deviceType)`              |
| `DeviceEdit.vue`      | `deviceType: 'switch'`           | `deviceType: DEVICE_TYPE_SWITCH` 或类型列表首项 |
| `DeviceComponent.vue` | `map['switch']`                  | 用 `isSwitchType()` 判断后取常量图标            |
| `Error.vue`           | 写死「只实现了 switch」          | 改为通用文案或按类型展示                        |

注意事项：

1. **提交给后端的值必须保持后端认可的原样**。编辑时优先使用 `device.deviceType` 原值，不要统一 `toLowerCase()` 后再提交。
2. `DEVICE_TYPE_OPTIONS` 是 `GET /device/types` 失败时的兜底，必须与后端当前值同步。
3. 如果 typeCode 变更的同时后端还改了 `switch_do` 等字段名，需要同步修改 `buildBasePayload()` 与本文档的字段表。
4. 修改后逐一验证：列表、详情、注册、编辑、长期定时、短期定时六条链路。

### 11.3 场景二：接入新的设备类型

以新增 `speeder`（调速器）为例，推荐按以下顺序改造：

1. **常量**：在 `src/constants/device.js` 增加 `DEVICE_TYPE_SPEEDER`、选项、标签、图标以及 `isSpeederType()`。
2. **列表卡片**：`DeviceComponent.vue` 的图标与名称映射改为从常量读取，避免每加一种类型改一次组件。
3. **详情页分发**：在 `DeviceDetail.vue` 按类型渲染不同控制面板：

```vue
<SwitchView v-if="isSwitchType(device.deviceType)" :device="device" @refresh="loadDevice" />

<SpeederView v-else-if="isSpeederType(device.deviceType)" :device="device" @refresh="loadDevice" />

<ErrorView v-else :device="device" />
```

4. **控制组件**：在 `src/views/devices/speeder/` 下新增组件，统一通过 `src/api/*` 发请求。
   > `src/views/devices/speeder/Speeder.vue` 是 v1 遗留实现，依赖已被移除的 `inject('axios')` 和旧接口签名，**不要直接复用**。
5. **注册/编辑表单**：把 `switch` 专属字段（`switch_do`、`switch_di`、`trigger_do`、`trigger_di`）从 `DeviceEdit.vue` 抽成子组件，按类型注册：

```js
const TYPE_FORM_REGISTRY = {
  switch: {
    component: SwitchFormFields,
    buildPayload: buildSwitchPayload,
    validate: validateSwitchForm,
  },
}
```

6. **定时能力**：当前长期/短期定时只对 `switch` 展示；新类型是否需要定时，由后端能力决定，前端不要默认渲染。
7. **接口封装**：新类型专属接口加到 `src/api/`，不要在组件里直接写 URL。
8. **兜底文案**：更新 `Error.vue`，避免出现「只支持 switch」这类过期描述。

### 11.4 场景三：编辑时允许修改 typeCode

当前编辑页把类型下拉框禁用（`:disabled="isEdit || deviceTypes.length <= 1"`），加载时也会拒绝非 `switch` 设备。如果产品要求「编辑时可以把 switch 改成其他类型」，需要成组修改：

1. **放开选择**：去掉禁用条件中的 `isEdit`，仅保留「只有一种类型时禁用」。
2. **增加确认**：类型变化属于破坏性操作，提交前弹窗提示：类型专属配置会被清空、长期定时可能失效、短期任务会被取消。
3. **加载不再硬失败**：`load()` 中去掉「当前只支持编辑 switch 设备」的抛错，改为按类型回填对应表单。
4. **构建类型专属 payload**：按新类型重新生成字段，主动省略旧类型的 `switch_*` 字段，避免后端把残留字段当真。
5. **保留 `deviceId`**：确保 `POST /device` 走更新而不是新建。
6. **保存后重新拉取**：类型切换会触发后端实例重建，必须重新请求设备详情、长期定时与短期任务。
7. **确认后端契约**：如果后端不允许修改类型，前端应保持禁用并提示「请删除后重新注册」，不要只放开 UI。

### 11.5 扩展检查清单

| 位置                                      | 作用                     | typeCode 变化时要做什么                         |
| ----------------------------------------- | ------------------------ | ----------------------------------------------- |
| `src/constants/device.js`                 | 类型、触发方式、星期常量 | 更新 code、标签、选项与 `isXxxType()`           |
| `src/views/deviceEdit/DeviceEdit.vue`     | 注册/编辑表单            | 默认值、编辑守卫、类型列表归一化、payload、校验 |
| `src/views/deviceDetail/DeviceDetail.vue` | 详情编排                 | 选择控制组件、决定是否展示定时卡片              |
| `src/components/DeviceComponent.vue`      | 列表卡片                 | 图标与中文名称映射                              |
| `src/views/Error.vue`                     | 未知类型兜底             | 更新提示文案                                    |
| `src/api/device.js`                       | 接口封装                 | 新类型专属接口；确认字段拼写                    |
| 后端 `GET /device/types`                  | 类型码来源               | 确认返回的 `code` 与前端一致                    |
| 后端 `POST /device`                       | 类型码落库               | 确认是否接受新 code、是否允许编辑时切换         |

> 现存的小问题：`constants/device.js` 已定义 `TRIGGER_METHOD_OPTIONS`、`DEVICE_TYPE_LABELS`，但 `DeviceEdit.vue` 仍使用内联的 `triggerItems`，`DeviceComponent.vue` 也维护了自己的 map。扩展类型时建议顺手统一到常量层，减少遗漏。

## 12. 已知限制

- 仅实现 `switch` 的控制与定时；其他类型统一显示 `ErrorView`。
- `src/views/devices/speeder/Speeder.vue` 为 v1 遗留代码，未接入路由，且依赖已删除的全局 axios，仅作历史参考。
- 短期任务保存在后端内存中，服务重启即丢失。
- 保存设备基础信息（`POST /device`）会重建后端实例，可能取消待执行的定时任务。
- 设备列表固定请求第 1 页、每页 50 条，暂无分页 UI；设备更多时需要补充分页。
- 生产托管方式（同源反向代理、后端托管或跨域）尚未固定，部署前需确认。
- 项目暂无自动化测试与 lint 脚本，改动后需手动回归六条主链路。
- `src/style.css` 当前未在 `main.js` 中引入，属于历史残留。

## 13. 开发约定

1. **网络请求只走 `src/api/`**：页面与组件禁止直接 `import axios`。
2. **类型判断集中化**：新增 `isXxxType()` 工具函数，避免字符串比较散落。
3. **字段命名以后端为准**：`switch_do` 等保持 snake_case，`temporaySwitchTask` 保持后端拼写，不做「顺手修正」。
4. **新增枚举先加常量**：设备类型、触发方式、星期等统一放在 `src/constants/`。
5. **提交信息遵循约定式提交**：正文中的列表行以中文句号「。」结尾；破坏性变更使用 `type!:` 标记。
6. **构建产物不入库**：`dist/`、`HomeControlFrontEnd/`、`HomeControlFrontEnd.zip` 均已忽略。
7. **不要提交 `node_modules/` 与本地 `.env` 私密内容**；`VITE_` 变量会进入客户端包，禁止存放密钥。

## 14. 许可

本项目为 <a href="https://github.com/Yeung-Ming">YeeungMing</a> 的图一乐项目，暂未附带开源许可证。未经授权请勿外传或用于商业用途。
