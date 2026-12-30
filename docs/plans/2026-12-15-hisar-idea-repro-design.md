# HiSAR 思路简单复现（旁路小实验）

日期：2026-12-15  
状态：旁路已实现（toy + HCC 合成）  
范围：只学思路，不对齐 MIMIC / 论文表数字；**不改**主链路结构。

## 一句话

在独立目录里，用现有合成 HCC 轨迹跑一个最小「结构化状态 + 动作调制转移」玩具模型，对照扁平拼接基线。

## 非目标

- 不改 `packages/world_model`、`schemas`、`configs/model.yaml`、Studio/API
- 不申请 MIMIC、不跑官方 HiSAR 仓库全流程
- 不上 SIGReg / JEPA / 文本基线

## 放哪

`study/hisar_idea_repro/`（主训练入口不引用）

实现：

- `study/hisar_idea_repro/train_toy.py` — 单文件：层级/扁平 + FiLM + 训练日志 + MSE 曲线
- 数据：`--source toy|hcc|dir`（默认 `hcc` = `SyntheticGenerator`）

## 层级（观测）

| 概念 | 变量 |
|------|------|
| tumor_marker | afp |
| tumor_burden | tumor_size_cm, tumor_number |
| liver_function | alt, ast, tbil, albumin, inr |
| systemic_labs | platelet, creatinine |

动作：`TreatmentModality` + `dose_intensity` → \(a_t\)（与 \(s_t\) 分开编码）。

静态基线（sex / age / BCLC / Child-Pugh）第一版可忽略或简单拼接，不进层级。

## 最小模型

1. 每变量：标准化值 + id 嵌入 + 缺失标记（有则加字段级「距上次观测天数」）
2. 同概念 mean 池化 → 再池化成 \(s_t\)
3. \(s_{t+1} = \mathrm{MLP}(\mathrm{FiLM}(s_t, a_t), \log(1+\Delta t))\)
4. MLP 解回 10 个临床特征

对照：同一转移头，输入改成「特征扁平拼接」（无层级）。

## 成功标准（合成数据）

1. 一步预测 MSE：层级版 ≤ 扁平版（允许接近，但不应明显更差）
2. 同历史、改一种治疗，解码指标有可观察差异（方向以合成器假设为准，不作临床声称）
3. Mac CPU/MPS 几分钟内能跑完一小轮

## 与主项目关系

主仓库继续：`s_t=(x_t,m_t,a_t,Δt)` + 现有 GRU/动力学。  
本实验是学习笔记级代码，结论不进默认 checkpoint。

## 后续（可选，非本阶段）

若玩具结果有用，再单独讨论是否做成研究插件；默认仍不碰主结构。
