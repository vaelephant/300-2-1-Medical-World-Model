# MWM 全病程随访 · Remotion 介绍片

基于 [`../2-全病程随访-Remotion介绍动画脚本.md`](../2-全病程随访-Remotion介绍动画脚本.md)  
Remotion skill：`remotion-best-practices`

## 构图

| id | 说明 |
| --- | --- |
| `MwmFollowupIntro` | 75s+ 主片（时长随口播 `calculateMetadata`） |
| `MwmFollowupIntro45s` | 45s 展台循环（无口播） |

## 命令

```bash
npm run voiceover   # edge-tts 中文女声 → public/voiceover/
npm run dev         # Remotion Studio
npm run render      # out/mwm-followup-intro-1080p.mp4
npm run render:45s  # out/mwm-followup-intro-45s-loop.mp4
```

画幅 1920×1080 · 30fps · 品牌红 `#D92D35` · 底 `#F5F5F7`
