# Fresh run — 黄昏海岸塔防-lite（换题验证，2026-12-20）

n=1，单题单 host/model，不作统计结论。Executor 隔离执行（只读技能包
v0.3.10 + 引擎，未看 run7-b 与历史报告），写完源码后两次被系统执行
风险检查拦在 npm install，用户两次明确批准后由续跑负责人验证。
工程：`~/workspace/cocosairjs-game-skills-eval/polished-coastal-td/`。

## 记分卡（rubric）

| 维度 | 结果 |
|---|---|
| 首过编译 | typecheck:local 首过零错误（默认 typecheck 因 cocosair.js 未上 npm、无 tarball 失败，属预期本地别名路线） |
| 修复轮次 | 2（见下） |
| 构建与启动 | build 成功（5.64MB/gzip 1.20MB）；修复后 headless 零 pageerror、零 console error |
| 可玩闭环 | 菜单/游玩/暂停/胜负/重开齐全；无塔步进至 wave 3 灯塔 HP 0 → `over` 实测；键盘 P 暂停/R 重开实测；双塔型+经济+6 波 |
| 确定性 | 同种子两次 reset+place+step(3600)：gold 266/kills 18/HP 20/wave 3 完全一致 |
| UI 反馈 | 按下反馈与塔卡齐全；但底部 hint 右缘裁切、标题压字（评审实见） |
| 视觉评分 | 独立评审均值 **3.1**，最低维 3.0（五维并列），polished 全维 ≥4.5 未达 |
| 幻觉计数 | 0（无 .scene/prefab/cc./ccclass） |
| 耗时 | executor 约 25 分钟写码；验证续跑约 1 小时（SwiftShader 截图每张约 1 分钟） |

## 修复轮次

1. **emissiveScale 传 Vec4 → 引擎抛 AIR_E_MATERIAL_TYPE，boot 死在
   hooks 注册前**（与 run6 同类第二次）。改 Vec3 后全通。归因：skill
   内容缺陷——textures.md 只列属性名未标类型。已回填。
2. **smoke 测试 60s 超时**误报键盘失败；交互复现证明键盘正常，
   SwiftShader 启动+步进吃掉默认超时。测试加 `setTimeout(240_000)`
   后 1 passed。已回填 browser-resolution。

## 硬门（quality-gates，busy/gallery/title）

8 PASS / 3 REPORT，零豁免：过曝近白 0.28–0.31%（上限 1%）、最大白池
0.19%（上限 0.5%）、uiRects 5 矩形在 8px 安全区内、峰值 drawCount
247 ≤ recipe 预算 320（反馈峰值口径，executor 主动埋点）。
**但边门漏检**：底部 hint 文本右缘裁切不在 uiRects 声明内、像素法
看不见无边框文本。已回填完整性契约。

## 独立评审六维（只看图+filmstrip）

构图 3.0 / 光影 3.0 / 材质 3.0 / 色彩 3.5 / UI 3.0 / 动效 3.0，
均值 3.1。第一眼缺陷：绿板漂在紫虚空不像海岸、草地正午亮不像
黄昏、**敌人路径不可见**、地面斜向明暗分界像渲染 bug（
RangedDirectionalLight 盒边）、建造垫黄半环像香蕉、标题压字、
hint 裁切。Bypass 判断：光照与纹理两机制都真有效（关掉明显变平/
塑料化），光照收益被盒边分界吃掉大半。

对照量级（评审口径不同，只作参考）：collector 首轮 polished 均值
3.92（旧口径），打磨后地板 3.5。换题首帧 3.1 低于原题首轮——
机制迁移了，画面完成度没有自动迁移。

## 泛化结论

**迁移了（代码/机制层）**：九槽 recipe 先行、布光按场景推导非照抄
（key 52000/ambient 14% 封顶/点光通量公式）、双相机 HUD、峰值
draw 埋点、确定性钩子+纯逻辑、check/bypass 开关、四图证据结构、
硬门全过、幻觉 0、首过编译。

**没迁移（画面判断层）**：背景身份（海岸/黄昏只剩紫色清屏色）、
路径可读性、光体积盒边审计、UI 文本完整性——recipe 里写了
（渐变天/海/沙径/盒边离框），帧里没兑现，且 executor 的自检
没有抓住，因为这些检查此前只存在于 collector 题的打磨经验里、
没有写成通用帧审计项。本轮已回填三项帧审计（route read /
light-volume boundary / backdrop identity）到 scale-and-depth
check 表。

一句话：技能包让 fresh agent 一次写出可玩、确定性、过硬门的
新品类游戏（工程泛化成立）；polished 画面仍需逐题打磨轮，
首帧离 4.5 差一整档（视觉泛化不成立）。

## 协议回填（v0.3.11）

- textures.md：emissiveScale 是 Vec3，错型 boot 即死。
- quality-gates.md：uiRects 完整性含所有文本行。
- scale-and-depth.md：route read / light-volume boundary /
  backdrop identity 三项帧审计入 check 表。
- browser-resolution.md：SwiftShader smoke 显式超时。

证据图：fresh-coastal-td-four-pack.png / -busy-play.png /
-filmstrip.png（同目录，瘦身快照不含图）。真实 GPU 帧时间、
真机触摸、音频 UNVERIFIED。
