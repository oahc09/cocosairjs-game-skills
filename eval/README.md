# cocosairjs-game-skills eval

实测十个 skill 到底能不能让一个 agent 一次把游戏做对。结构校验（`npm run validate`）
只能证明文件齐全、链接可达；这里测的是行为：给一个 fresh agent 一句固定 prompt，
看它首过编译、可玩闭环、确定性、视觉与幻觉控制的真实表现。

## 方法

- **固定 prompt**：`prompts/` 下三个场景 prompt 逐字固定。复跑时不改字；
  要改 prompt 就新增版本文件，旧结果保留并标注 prompt 版本。
- **隔离**：每个场景一个 fresh agent、一个空目录
  （`~/workspace/cocosairjs-game-skills-eval/<scenario>/`）。被测 agent 只拿到
  prompt 全文；prompt 里给出技能包与引擎的路径，除此之外不给解法提示，
  不让它看其他场景的产出，不向它透露 rubric 的判定细节。
- **自报 + 独立复核**：被测 agent 须记录首过编译结果与修复轮次并留证据；
  评审独立重跑 typecheck / build / headless 冒烟、亲自看截图打分、grep 幻觉标记。
  自报与复核不一致时以复核为准，差值记入报告。
- **归因**：每个失败分清三类——skill 内容缺陷（没写 / 写错 / 难找）、
  引擎能力缺口、agent 执行问题。skill 缺陷按严重度排序并指向具体文件。

## 指标

见 [rubric.md](rubric.md)：首过编译、修复轮次、构建与启动、可玩闭环清单、
确定性、UI 反馈、视觉评分（评审独立打分 vs agent 自评分）、幻觉计数、耗时。

## 诚实边界

- 每场景 **n=1**，同 host 同 model，无统计显著性。结果只对本 host×model
  在当次运行有效，不能外推为「skill 普遍有效/无效」。
- 被测 agent 与评审是同一模型家族，评审的视觉打分与归因可能带同源盲区。
- headless 软件渲染只证明启动、渲染存在与逻辑确定性，不证明真实 GPU
  帧时间与真机手感。
- prompt 固定意味着题目可被针对性优化；改 skill 后复跑同 prompt 测的是
  「对这三道题的改进」，泛化能力要靠新增场景验证。

## 目录

- `prompts/`：三个固定 prompt（arcade-2d / collector-3d / management-sim）
- `rubric.md`：记分卡维度与判定法
- `results/`：每期结果报告与留档截图。生成的游戏本体不进仓库，
  在 `~/workspace/cocosairjs-game-skills-eval/<scenario>/`。
