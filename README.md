# Living interfaces · 有生命的界面

A skill for Claude Code (and other agents that read `SKILL.md`) that teaches front ends to feel physical: things turn
into each other part by part, answer the finger, land with weight, have depth, and do not look like plastic.

让前端“活”起来的 skill：东西真的一件件变形，手指按下就有反应，落地有分量，画面有纵深，材质不像塑料。

![Books become drawers, one after the other](docs/books-to-drawers.jpg)

---

## 中文

### 它解决什么

人说的是感觉，每种感觉背后的原因不一样，治法有时还相反。这个 skill 先帮 AI 听懂，再动手。

| 你说 | 多半是因为 |
|---|---|
| “就是单纯换掉了，没有变形” | 用了淡入淡出，没有让零件一一对应 |
| “不丝滑” | 画面推进不均匀，两段动作之间有停顿 |
| “没有实感” | 按下没反应、起步太慢、结尾慢慢停住而没有落地 |
| “像张壁纸” | 只有一个平面，光影不随视角变化 |
| “有塑料感” | 所有材质共用一种颗粒，没有真正的暗部，金属没有反射 |

### 里面有什么

- **`SKILL.md`**：从一句抱怨找到原因，以及做事的顺序。
- **`references/`**：动效、帧节奏与测量、纵深与光、材质、严格评审的任务书、和人配合的方法。
- **`scripts/motion.js`**：弹簧、落地、手机倾斜与鼠标视角、灯光呼吸。没有任何依赖。
- **`scripts/motion-probe.js`**：贴进网页就能把时间停住、一步步走，并把动效量成数字。
- **`examples/demo.html`**：一摞书变成抽屉柜，附一个普通淡入淡出的开关作对比。下载后直接双击打开。

### 安装

```bash
git clone https://github.com/TomiWebPro/living-interfaces ~/.claude/skills/living-interfaces
```

Windows PowerShell：

```powershell
git clone https://github.com/TomiWebPro/living-interfaces "$env:USERPROFILE\.claude\skills\living-interfaces"
```

之后直接说话就行，例如“这个切换不够丝滑”“按下去没有实感”“看起来有点塑料”。也可以用 `/living-interfaces` 直接调用。

### 从哪来

来自一次真实的长期合作：一个人不断说出哪里不对劲，Claude 找原因、测量、修改，再交给严格的评审。规则基本都是先踩坑再总结的。
数字是好用的起点，不是定律，凭眼睛判断的都有标注。

---

## English

### What it is for

People describe a feeling. Each feeling has its own cause, and the cures sometimes contradict each other. The skill maps
"it just changes", "not silky", "I don't feel it", "flat" and "plastic" to causes, and gives the order in which to fix
them.

### What is inside

- **`SKILL.md`**: from complaint to cause, and the order of work.
- **`references/`**: motion, pacing and measuring, depth and light, materials, briefs for strict reviewers, working with
  the person.
- **`scripts/motion.js`**: springs, landing, gaze from phone tilt or mouse, breathing light. No dependencies.
- **`scripts/motion-probe.js`**: paste it into a page to stop time, step it, and turn a movement into numbers.
- **`examples/demo.html`**: a stack of books that becomes a chest of drawers, with a plain cross-fade to compare with.
  Download and open it.

### Install

```bash
git clone https://github.com/TomiWebPro/living-interfaces ~/.claude/skills/living-interfaces
```

Then just talk: "this transition is not smooth", "the tap has no substance", "it looks like plastic". Or call
`/living-interfaces`.

### Where it comes from

One long real collaboration: a person who kept saying what felt wrong, and Claude looking for the cause, measuring,
changing, and handing the result to strict reviewers. The numbers are starting points that worked. Those judged by eye
are marked.

![The demo](docs/demo.jpg)

## Status

The scripts and the demo were tested in Microsoft Edge at desktop and phone size. The tilt code has not been tried on a
real phone yet. Reports are welcome.

脚本和演示页在 Microsoft Edge 里按桌面和手机尺寸测过。手机倾斜那部分还没有在真机上试过，欢迎反馈。

## License

[MIT](LICENSE)
