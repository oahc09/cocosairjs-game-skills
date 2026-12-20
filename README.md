# cocosairjs-game-skills

给 AI agent 用的游戏生产层技能包：用 [cocosair.js](https://github.com/oahc09/cocosairjs)
（code-first / agent-first 的 TypeScript Web 引擎，无 Cocos Creator/Editor、无 `.scene`/`.prefab`）
从一句话需求做出可玩、可验证的浏览器游戏。

引擎仓库自带 22 个**子系统 skill**（application / scene-graph / rendering / physics / ui-2d …），
回答「这个 API 怎么用」。本包补的是它们上面缺失的**游戏生产层**，回答「给我做一个打磨过的完整游戏」：
定档与路由、核心循环与品类配方、视觉评分与自校对、特效编排、游戏 UI 与按下反馈、
调试与性能、验证阶梯与证据纪律，以及可选的 AI 资产生成支线。

## 十个 skill（v0.3.10）

| Skill | 职责 |
|---|---|
| `cocosair-game-director` | 入口。按用户原话定档（prototype / playable / polished），阶段门 loop → look → interface → qa，路由到下面九个 game skill 与引擎子系统 skill，证据契约与反幻觉纪律（禁用 Creator API，先查 `.d.ts` 再写代码） |
| `cocosair-gameplay` | 核心循环契约、纯逻辑层 + 节点同步层架构、固定步长、种子 RNG、对象池、品类配方（2D 街机收集 / 经营模拟 / 塔防）、输入相机、game feel、物理选型；自带 Vite + TS 游戏脚手架 |
| `cocosair-game-graphics` | 参考图驱动（polished 档先选 ≤3 张机制参考、像素采样提取明度结构/色板占比/强调份额、keep/change 后再填规格，不抄构图与资产）、StyleRecipe 视觉规格先行（九槽位 keep/change、check/bypass、模板与示例）、视觉评分卡（构图/光影/材质/色彩/UI 层级/动效，5 分制锚点）、截图自校对闭环（逐维打分→只改最大差距→同机位复拍）、技术美术预算、主体尺度与背景纵深门、三点布光配方（环境光上限、fill/rim、点光通量公式、阴影质量，含四轮光影 3.5 病因审计与 flat/recipe 校准对照）、建模形体层级与程序化表面纹理、HDR 调色指引、昼夜氛围、程序化美术默认路线 |
| `cocosair-game-vfx` | 特效分拍编排（蓄势→释放→命中→余烬）、particle-2d/3d 与 MotionStreak 选型、自定义 shader 路径与 shader-preflight 硬门、确定性时间线、性能预算与降级阶梯（失败不白屏） |
| `cocosair-game-ui` | Canvas HUD / 菜单 / 面板、设计分辨率与安全区、Button 按下反馈规范（当帧 squash、浮动奖励字、动作永不无响应）、小视口（背屏类 364×384）元素预算、UI 状态机、已知坑清单 |
| `cocosair-game-debug` | 症状路由表（黑屏/启动失败/点击偏移/UI 被盖/NaN/帧率/内存/移动端→最便宜判别实验→引擎 skill）、agent-session 与 visual probes、性能剖析顺序、headless 证据边界、最小复现与修复回归 |
| `cocosair-game-qa` | 验证阶梯（typecheck → build → headless 启动 → 像素非空 → 交互路径 → 确定性 bot playtest → 执行质量硬门）、测试钩子契约（含 uiRects 安全区与 drawCount 预算契约）、光强过曝/边缘裁切/预算自动检查脚本（阈值经 eval 截图校准）、截图状态清单与证据 manifest、BLOCKED / UNVERIFIED 如实标注 |

| `cocosair-game-gen-3d` | 可选支线：AI 生成 3D 资产的 provider 无关工作流（brief→生成→检查→转换→集成→验证）、GLB 集成、面数/纹理/骨骼检查、无 key 时图元降级 |
| `cocosair-game-gen-image` | 可选支线：AI 生成概念图/纹理/图标/UI 美术、SpriteFrame/atlas 集成、尺寸与透明通道规范、无 key 时程序化绘制降级 |
| `cocosair-game-gen-audio` | 可选支线：AI 生成 SFX/音乐/环境声、autoplay unlock 与通道集成、循环点规范、无 key 时 WebAudio 合成降级 |

每个 skill 的 `SKILL.md` 是入口，细节在各自的 `references/` 里按问题拆分；
`agents/openai.yaml` 给 Codex 提供显示名与 kickoff prompt。

## 安装

```bash
./install.sh --claude     # 复制到 ~/.claude/skills
./install.sh --codex      # 复制到 ~/.agents/skills
./install.sh --all --force
```

默认不覆盖同名 skill，`--force` 才覆盖。安装只是复制文件，不改宿主配置。

装好后在空目录或现有游戏里对 agent 说：

```text
Use cocosair-game-director to build a small 2D catching game with cocosair.js.
Playable loop first, then HUD and press feedback, and run the QA evidence pass before reporting done.
```

## 与引擎 22 个子系统 skill 的关系

- 本包不复制引擎 API 文档。遇到具体子系统问题，director 会路由到引擎 skill：
  优先找项目里 `node_modules/cocosair.js/skills/`，其次引擎 checkout 的 `skills/`。
- 找不到引擎 skill 时，纪律是**披露缺失、查 `.d.ts`**，而不是凭 Cocos Creator 的记忆编造 API。
- frontmatter 沿用引擎 skill 约定（`name/description/license/compatibility/allowed-tools/
  when_to_use/owns/not_for/layer/metadata`），`layer: game-production` 与引擎的
  `router/subsystem` 区分。

## 脚手架

`skills/cocosair-gameplay/assets/cocosair-vite-game/` 是一个可直接复制开工的
Vite + TypeScript 小游戏模板（接星星：纯逻辑层零引擎依赖、种子 RNG、固定步长、
键盘 + 触摸、HUD、胜负重开闭环），并暴露确定性测试钩子：

```ts
window.__COCOSAIR_GAME_TEST_HOOKS__ = { ready, reset(seed), step(n), snapshot(), state };
```

`tests/smoke.spec.ts` 是 Playwright 冒烟模板：启动零 pageerror、canvas 非空像素、
同种子两次 snapshot 一致、键盘输入真实改变状态。

## 诚实限制

- **cocosair.js 尚未发布到 npm**。脚手架走本地 SDK tarball
  （引擎仓 `npm run build:all && npm pack` 生成 `cocosair.js-1.0.0.tgz`）
  或引擎 checkout 的 Vite alias + `tsconfig.local.json` 路径，两种路径脚手架 README 都写了。
- headless 浏览器验证证明启动、渲染存在与逻辑确定性，**不证明真实 GPU 帧时间**
  与真机触摸手感；宣称性能前要在真实硬件上测。
- 三个资产生成 skill 是 **provider 无关的适配器契约，未实测**：不含任何
  provider 的具体 API endpoint/参数（以官方文档为准，标 UNVERIFIED），
  凭证只走环境变量（`TRIPO_API_KEY` / `GEMINI_API_KEY` /
  `ELEVENLABS_API_KEY`），永不入库、不进浏览器代码。先跑
  `npm run probe-credentials` 看 SET/MISSING（只报状态不打印值）；
  无 key 时走程序化降级，不阻塞主线。

- StyleRecipe 示例（霓虹街机/治愈经营）是**教学资产，非实测产物**；
  Crystal Warden hero 示例可运行并带固定机位预览与 bypass 证据，
  但仍是教学场景，不证明真实 GPU 帧时间；
  规格层的实测证据见 `eval/results/` 的 polished 场景记录（n=1，
  同 host 同 model，不作统计结论）。

## 维护校验

```bash
npm run validate
# 带引擎 checkout 一起校验引用的子系统 skill 是否真实存在：
node scripts/validate-skills.mjs --engine-skills /path/to/cocosairjs/skills
```

校验内容：frontmatter 必填字段、name 与目录一致、description 长度、
`SKILL.md` 相对链接可达、引用的引擎 skill 存在、每个 skill 带
`agents/openai.yaml`、脚手架关键文件齐全、probe 脚本存在。

发布快照为瘦身版：`eval/` 与示例目录下的证据截图（约 34MB）未随仓发布，
报告文本保留在 `eval/results/`，其中引用的图片链接在发布仓中不可达；
完整证据链保留在作者本地仓库。

## License

MIT，见 [LICENSE](LICENSE)。
