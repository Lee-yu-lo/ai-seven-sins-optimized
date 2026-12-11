# 没有第十五站 NO·XV — UNIFIED · 1212a

《AI时代的七宗罪》数字苦修展览网站 · 界面优化版。

本仓库为 [ai-seven-sins](https://github.com/Lee-yu-lo/ai-seven-sins) 依据《网站界面优化方案》（2026-12-12）执行的落地改造版。

## 本次改造内容

| 项 | 改动 |
|----|------|
| 配色统一 | 移除 7 层皮肤 CSS（noxv / aurum / amber / vitruvian / gothic），令牌单一源 = `style.css` + `css/unified.css`；60-30-10 色卡：黑 60% · 骨白灰阶 30% · 血红 10%；尸斑青仅限机器状态、礼金仅限罗马数字/拉丁铭文（各 ≤5%） |
| 字体体系 | 手写标语 Snell Roundhand → Cormorant Garamond Italic；中文衬线 → Noto Serif SC；英文标题 → Cinzel；数据/标签保留 JetBrains Mono——全平台渲染一致 |
| 语言切换 | 中文 SINICE / EN ANGLICE 统一为单组件形态：骨白描边胶囊，激活态血红填充 |
| 内容排序 | 首屏宣言中段折叠（保留首段与结语）；研究 8 节并为 3 组档案抽屉（默认折叠，锚点自动展开）；技术资产保留 3 卡摘要 + 查看全部 |
| 交互概念 | 「滚动即苦路」：滚动进度映射 I–XV 站计数器（右下 HUD），走完 XIV 站显示 NO XV.；首屏苦路轨道当前站亮红高亮 + 礼金描边 |
| 交互统一律 | 导航血红描边生长 hover；卡片抬升 + 血红描边；面板淡入上移入场（`prefers-reduced-motion` 时禁用） |

## 运行

纯静态站点，无构建步骤：

```bash
python3 -m http.server 8000
# 访问 http://localhost:8000
```

或直接访问 GitHub Pages：https://lee-yu-lo.github.io/ai-seven-sins-optimized/

## 文件说明

- `css/unified.css` — 优化方案落地层（令牌 / 组件统一 / HUD / 抽屉 / 交互律）
- `js/optimization.js` — 行为层（站计数器 / 抽屉 / 折叠 / 入场），无依赖，JS 失败时内容仍完整可见
- 其余文件与原仓库一致
