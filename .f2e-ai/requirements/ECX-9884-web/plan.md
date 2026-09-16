# ECX-9884 Web 会员签到开发计划（含 H5 响应式）

> 分支：`feature/ECX-9884-web`  
> 父任务：ECX-9884 会员签到  
> Web 子任务：ECX-10230 / 10231 / 10232 / 10233 / 10241  
> 依据：PRD `ECX-9884-member-sign-in.md`、Figma `IUFfr3uRGtIO3cXlmoadje`、Teambition 子任务备注  
> 状态：API（ECX-10227～10229/10240）仍在「开发中」；Apifox MCP 当前无法读取 OAS，前端先按 provisional 契约 + mock 推进 UI

## 1. 任务映射

| TBID | 标题 | PRD | Figma 关键帧 |
|------|------|-----|------------|
| ECX-10230 | 个人中心固定签到入口与页面结构 | F-009 | `199:12929` 个人中心、`195:7671` 个人中心-签到、`199:12931` 签到页 |
| ECX-10231 | 自然周日历与当日签到状态 | F-011 | `195:8220` 每日签到领福利（周历） |
| ECX-10232 | 签到提交与奖励结果展示 | F-012 | `1:183` 签到成功弹窗 |
| ECX-10233 | 活动进度、奖励记录与签到记录 | F-013 | `195:8300` 签到记录、`195:8394` 签到奖励、`195:8472` 连续签到奖励 |
| ECX-10241 | 漏签提醒设置 | F-014 | `1:942` 订阅签到提醒 |

**兼顾 H5（本仓库）**：同一套 Nuxt 页面用 `md:` 断点适配；H5 入口见 `195:8509`，记录/奖励见 `195:9128`/`195:9419`。  
**不在本分支**：Vshop 小程序任务 ECX-10234～10242（另仓/另分支）；Admin 配置端。

## 2. 信息架构（对齐 Figma）

1. **入口**：个人中心资料区右侧「签到」图标入口（固定入口，非侧栏菜单项）。  
   - 现状：`/account` 当前是积分页，Figma「个人中心」含头像/VIP/券/积分/余额。入口先挂在 `/account` 可见固定位；若需完整资料卡，作为同分支增强与 Figma 对齐。
2. **独立页**：`/account/sign-in`（保留 AccountMenu 壳；主区为签到内容）。  
3. **主区模块**：自然周日历 + 签到按钮；累计签到奖励列表；右侧「会员签到说明」。  
4. **弹层**：签到成功、签到记录（按月）、领奖记录、漏签提醒授权。

## 3. 业务规则（前端必守）

- 自然周固定周一～周日；时区 `Asia/Shanghai`。  
- 当日状态以服务端为准；加载完成前禁用签到。  
- 每日最多成功签到一次；跨端已签则展示已签到。  
- 日常积分按星期配置；0 则不展示日常奖励但仍可签到。  
- 活动期内累计次数；漏签不清零；活动日展示「第 X 次」。  
- 无有效活动：隐藏进度/阶梯，日常签到仍可用。  
- 未登录：跳转登录并 `redirect` 回签到页。  
- 漏签提醒默认关；授权成功才开；拒绝保持关。

## 4. Provisional API 契约（待 Apifox/后端对齐）

路径前缀与现有客户端一致：`runtimeConfig.public.apiBase` 已含 `/h5app`，请求用 `/wxapp/...`。

| 能力 | Method | Provisional Path | 对应任务 |
|------|--------|------------------|----------|
| 周历+当日状态 | GET | `/wxapp/member/signin/week` | ECX-10227 / 10231 |
| 提交签到 | POST | `/wxapp/member/signin` | ECX-10228 / 10232 |
| 活动进度+阶梯 | GET | `/wxapp/member/signin/activity/progress` | ECX-10229 / 10233 |
| 月签到记录 | GET | `/wxapp/member/signin/records?month=YYYY-MM` | ECX-10229 / 10233 |
| 奖励记录 | GET | `/wxapp/member/signin/rewards` | ECX-10229 / 10233 |
| 提醒开关读/写 | GET/PUT | `/wxapp/member/signin/reminder` | ECX-10240 / 10241 |

**联调门槛**：后端/Apifox 给出正式 path + 字段后，只改 `MemberSignInApiClient` 与类型，不改页面结构。

## 5. 落地拆分（实现顺序）

### Phase A — ECX-10230 入口与页面壳
- [ ] `MemberSignInApiClient` + types + clients 导出  
- [ ] `app/pages/account/sign-in.vue`（PC AccountMenu + H5 顶栏）  
- [ ] `/account` 固定签到入口 → `/account/sign-in`  
- [ ] `auth.global` 保护 `/account/sign-in`，登录回跳  
- [ ] i18n 文案键

### Phase B — ECX-10231 周历与状态
- [ ] `SignInWeekCalendar`：周一～周日、今日/已签/漏签/未来态  
- [ ] 签到按钮：未签 / 已签 / loading 禁用  
- [ ] composable `useMemberSignIn` 聚合 week 查询

### Phase C — ECX-10232 提交与结果
- [ ] POST 签到；成功弹窗（积分/券列表）  
- [ ] 失败保留原状态 + toast 可重试  
- [ ] 409/已签到：刷新为已签到文案

### Phase D — ECX-10233 进度与记录
- [ ] 累计奖励阶梯列表（已领取/领取奖励/待领取；前端只展示，领取动作若后端自动发则仅刷新）  
- [ ] 签到记录弹层（按月切换）  
- [ ] 领奖记录弹层  
- [ ] 无活动时隐藏进度区

### Phase E — ECX-10241 漏签提醒
- [ ] 提醒开关 UI  
- [ ] Web Notification / 浏览器授权交互；拒绝保持关闭  
- [ ] 与 reminder API 同步

### Phase F — H5 与验收
- [ ] `<md` 单列堆叠；弹层全宽底部/居中按 Figma H5  
- [ ] 结构/行为测试（入口、登录回跳、按钮禁用、空活动）  
- [ ] 接口对齐后去掉 mock，联调跨端幂等

## 6. 风险与依赖

1. **API 未就绪**：UI 用 mock；path 以 Apifox 最终版为准。  
2. **Apifox MCP 故障**：`read_project_oas_*` 认证后仍 not found，需人工贴正式文档或修好 MCP。  
3. **个人中心现状差**：当前 `/account`=积分明细，与 Figma 资料卡不一致；签到入口先固定可达，资料卡对齐可并行。  
4. **「领取奖励」按钮**：PRD 以服务端签到时幂等发放为主；若 Figma 按钮需单独领取 API，联调时确认。  
5. **Vshop**：本计划只保证 Web H5 响应式；小程序链接选择器属 ECX-10234。

## 7. 验收清单（Web）

- F-009/AC-001～003：入口进独立页；未登录引导回跳；模块齐全  
- F-011/AC-001～004：周历、已签禁用、加载禁用、跨周累计不清零  
- F-012/AC-001～007：积分/累计/多阶梯/失败重试（依赖 API）  
- F-013/AC-001～004：进度、月记录、空态、无活动隐藏  
- F-014/AC-001～003：提醒默认关、授权开、拒绝关  
- H5：375 宽度下入口与主流程可用
