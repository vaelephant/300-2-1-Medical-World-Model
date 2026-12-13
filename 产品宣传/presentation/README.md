# TSD · MWM 1.0 发布会演示（20 页）

按 `../ppt 制作脚本.md` 实现的 1920×1080 网页演示文稿。

## 篇章

| 篇章 | 页码 |
| --- | --- |
| WHY | P01–P04 |
| TECHNOLOGY | P05–P09 |
| VALIDATION | P10–P13 |
| APPLICATION | P14–P18 |
| FUTURE | P19–P20 |

## 启动

```bash
cd 产品宣传/presentation
npm install
npm run dev
```

操作：

- `←` / `→` / 空格：翻页
- `Home` / `End`：首尾页
- `G`：跳转指定页
- `F`：全屏
- `#p01` … `#p20`：深链

## 架构图（Archify）

源文件在 `产品宣传/.archify/`：

- P05 `architecture-mwm-core-*`
- P07 `architecture-neural-ode-*`
- P19 `architecture-hospital-deploy-*`

静态副本：`public/diagrams/`

## 数据

- P12 / P13：`src/data/evaluation.json`（来自 `artifacts/releases/tsd-mwm-1.0/evaluation.json`）
- 应用页截图：`public/screenshots/`
- 品牌资产：来自 `ppt 模板.pptx`（DR.SeeK logo）
