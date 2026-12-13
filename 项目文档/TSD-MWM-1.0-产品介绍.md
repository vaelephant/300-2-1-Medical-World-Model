# TSD · MWM 1.0 — Medical World Model

**医疗世界模型｜从理解疾病，到推演未来**

Temporal Intelligence · Disease Dynamics · Digital Twin

Modeling Disease. Simulating the Future.

版本：产品介绍 V1.0 · 2026-12-13  
读者：研发人员、产品人员、视频制作团队、合作伙伴  
定位：研究原型与技术发布候选版，不是已获临床验证的诊疗产品。

## 1. 我们在做什么

MWM 是面向纵向医疗数据的疾病状态建模与未来病程推演系统。它将患者不同时间点的临床观察、治疗事件及时间间隔转化为可计算的隐状态，在给定未来条件下推演状态变化，再解码为可阅读的临床指标轨迹。

首个研发场景是原发性肝癌（HCC）。长期目标是形成可扩展的疾病世界模型底座，而不是声称当前已覆盖所有疾病。

传统医疗信息系统记录过去；医疗大语言模型主要理解和生成文本；MWM 的重点是学习疾病状态随时间变化的规律。三者可以互补，不是替代关系。

## 2. 产品解决的三个问题

| 问题 | MWM 能力 | 当前边界 |
|---|---|---|
| 患者目前处于什么状态？ | 将不规则纵向观察编码为隐状态 | 隐状态不是直接可解释的临床诊断 |
| 未来可能如何变化？ | 多步状态转移及临床指标预测 | 预测依赖数据、模型和条件假设 |
| 不同未来条件下会怎样？ | 固定同一初始状态，比较不同治疗条件下的模型轨迹 | 不代表因果疗效或治疗推荐 |

## 3. 产品架构

```mermaid
flowchart LR
 A[纵向临床观察 / 时间 / 治疗] --> O[O · Observation / Transformer]
 O --> Z[当前隐状态]
 Z --> D[D · Dynamics / Neural ODE]
 T[未来时间与治疗条件] --> D
 D --> F[未来隐状态序列]
 F --> P[P · Prediction / MLP Decoder]
 P --> C[临床指标轨迹]
 C --> V[Simulation Lab / 数字孪生]
```

上图为 V1.0 候选架构的概念图，不表示所有实验版本均使用相同结构。

- O：理解现实。编码历史观察、缺失信息、时间与治疗历史，形成患者状态表示。
- D：演化现实。学习状态转移，在时间与治疗条件下递推未来状态。
- P：解释未来。将未来隐状态映射回临床指标空间。
- J：联合优化观察、动力学与预测目标的训练阶段。
- U：概率预测与不确定性实验。
- C：预测区间校准实验。
- B：统一评估与基线对比体系。

数学抽象（用于技术解释，不等同于逐行代码）：

- 状态编码：z(t) = Encoder(history ≤ t)
- 连续动力学：dz/dt = fθ(z, u, t)
- 临床输出：ŷ(t+h) = Decoder(z(t+h))

其中 u 表示给定治疗条件，h 表示未来时间跨度。Neural ODE 是候选动力学实现，另有 Residual 和 Time-gated Residual 对照实现。

### 候选模型配置

依据 configs/v1.0/mwm-v1-candidate-01.json：

| 参数 | 配置 |
|---|---|
| Encoder | Transformer，2 层，4 个注意力头，FFN 256 |
| 时间特征 | 状态变化、观察年龄、治疗历史；门控融合 |
| Dynamics | Neural ODE，配置积分步长 30 天 |
| Decoder | MLP |
| 数据集路径 | artifacts/datasets/msp-v-10000.pt |
| Observation / Dynamics | 各最多 100 epochs，batch 64，lr 0.001，patience 15 |
| Dynamics rollout | 3 步训练配置 |
| Clinical loss | 权重 0.3，horizon 3，decay 0.5 |

这些是配置值，不是实际完成的训练轮数或性能成绩。最终发布架构须与选定 checkpoint 一致；30 天积分配置也不等于所有推理场景的实际随访间隔。

## 4. 数据、训练与证据闭环

纵向数据 → 标准化与时间特征 → 患者级切分 → Observation 训练 → Dynamics / Prediction 训练 → 联合优化与概率校准实验 → 独立评估 → 权重推理 → 可视化。

目前以合成 HCC 病程为研发基础，目标数据规模为 10,000 条合成患者轨迹；实际样本数量、切分及有效观察数以本地数据报告为准。合成数据不是医院真实病例。真实临床泛化、外部验证与因果治疗效应仍需独立研究。

### 训练成果如何表达

| 证据 | 展示内容 | 解释 |
|---|---|---|
| Training Center | Train/Val Loss、Best Epoch、Checkpoint | 训练收敛，不等于临床有效 |
| Independent Benchmark B-04 | MSE、RMSE、Persistence、多步误差 | 同一测试协议下比较预测误差 |
| DX-004 | Residual / Time-gated / Neural ODE | 冻结观察模型、统一协议比较动力学 |
| Probability / Calibration | NLL、CRPS、PICP、MPIW | 同时展示覆盖率与区间宽度 |
| Simulation Lab | 历史、预测、后续观测、情景轨迹 | 展示实际模型响应及偏差 |

Persistence 是延续当前状态的朴素预测基线。MSE 是均方误差，不是百分比错误率。相对改善 = (基线误差 − 模型误差) / 基线误差 × 100%，只在同口径下使用。

DX-004 还比较 30/90/180 天时间一致性；这不是临床准确率。不得提前宣布 Neural ODE 胜出，须以正式报告为准。

## 5. 应用场景

### A. 肝癌纵向病程理解
按时间组织随访、AFP、肿瘤直径、白蛋白、总胆红素及治疗记录，展示患者历史和当前状态。

### B. 未来病程推演
选择预测起点，隐藏未来观测，运行模型，展示多个未来时点的临床指标轨迹；之后揭示合成后续观测，呈现吻合与偏差。

### C. 治疗条件情景模拟
保持患者、起点、时间跨度和模型一致，改变未来治疗条件，比较模型响应。基线定义须以实际接口为准；相对强度不是临床剂量，曲线差异不代表治疗因果效果。

### D. 患者数字孪生
将当前隐状态、未来状态轨迹、临床指标及可用的不确定性区间组织为交互式患者视图。当前是研究型数字孪生表达，不是生理器官的完整复制，也不是实时临床监护系统。

## 6. 开发人员：仓库地图与发布准备

| 位置 | 用途 |
|---|---|
| packages/data/ | 数据 Schema、合成病程、Dataset |
| packages/world_model/ | 编码、动力学、解码等模型实现 |
| packages/training/ | 训练、评估、rollout、基线 |
| configs/v1.0/ | 候选版及后续实验配置 |
| configs/experiments/dx01/ | 三种动力学对照配置 |
| scripts/benchmark_dx004.py | 统一动力学评估 |
| apps/back/ | 推理及实验数据服务 |
| apps/studio/ | 研发工作台、训练、评估、推演 |
| apps/front/ | HCC 演示及概念界面 |
| artifacts/、reports/ | 本地权重、训练与评估产物 |

Studio 默认开发地址 http://127.0.0.1:5173，Vite 代理后端 8001；实际启动命令以当前仓库快速启动文档和本地服务为准。

| 页面 | 素材用途 |
|---|---|
| Studio /patients | 患者纵向数据 |
| Studio /algorithms | 算法结构与实验 |
| Studio /training | 真实训练曲线 |
| Studio /evaluation | 模型评估 |
| Studio /benchmark | B-04、DX-004、概率评估 |
| Studio /simulation | 优先用于真实权重推演录屏 |

发布前冻结 git commit、配置、checkpoint、数据版本、评估协议及报告；记录模型 ID、数据来源、split、样本数、指标定义。Simulation Lab 支持导出推演 JSON，优先使用该数据驱动视频图表。未验证的页面不得作为模型成果。

**已发现的素材风险：** apps/front 的 /architecture 仍描述旧 GRU/MLP 架构；/digital-twin 使用含糖尿病指标的 Mock 组件；/simulation-demo 使用预设数组。三者不能直接作为新版 HCC 真实推理证据。应更新或明确标注概念演示。实际训练报告未在 Git 中提交，需从训练机器获取。

## 7. 视频制作人员：120 秒发布片

核心叙事：从患者过去的医疗记录，到当前疾病状态，再到未来的多条可能轨迹。技术证据与产品界面共同支撑品牌表达。

| 时间 | 镜头 | 画面与素材 |
|---|---|---|
| 00–10s | 医疗问题 | 时间轴、离散随访记录、肝脏医学示意 |
| 10–18s | 品牌 | TSD · MWM 1.0 / Medical World Model |
| 18–30s | 数据 | 合成患者纵向记录汇聚为状态表示 |
| 30–42s | Observation | Transformer 编码动画 |
| 42–54s | Dynamics | Neural ODE 状态轨迹演化，注明候选架构 |
| 54–62s | Prediction | MLP 解码为多指标轨迹 |
| 62–73s | Training | 真实 Train/Val 曲线与 checkpoint |
| 73–85s | Benchmark | 同协议模型对比与多步误差 |
| 85–96s | Forecast | Studio 实际运行病程预测 |
| 96–108s | Simulation | 同起点多情景轨迹分叉 |
| 108–115s | Digital Twin | 患者状态与指标联动，区间仅在可用时展示 |
| 115–120s | 收尾 | Modeling Disease. Simulating the Future. |

### 视觉与制作规范

医学科学、Apple 式极简；银白/浅灰背景，深灰文字，少量红色强调当前状态与主轨迹。建议色值 #F7F8FA、#E8EBEF、#343A43、#D12436。避免全片纯黑、过度霓虹、虚构 GPU 训练画面和传统医疗大屏。

采用真实系统录屏 + 数据驱动科学动画 + 品牌转场。Remotion 统一时间轴，SVG/KaTeX 表达架构，D3/Recharts 绘制真实报告曲线，Three.js/Canvas 可用于概念空间。AI 视频生成仅用于非证据性视觉素材。

交付：16:9，建议 4K/30fps；截图 PNG，录屏 MP4，图表原始 JSON/CSV，架构 SVG；中英文字幕英文在上、中文在下。每段录屏保留前后 2 秒余量。

素材分级：A = 实际模型输出；B = 实际报告重绘；C = 概念动画。C 不得冒充 A/B。所有合成数据画面标注 Synthetic Data / Research Only。

## 8. 统一对外介绍

**30 秒中文介绍：**

TSD · MWM 1.0 是面向疾病演化建模的医疗世界模型研究原型。它从患者纵向医疗记录中学习疾病状态表示，通过时间动力学模型推演未来状态，并将其转换为可阅读的临床指标轨迹。以肝癌为首个研发场景，我们正在构建从数据、训练、评估到病程预测和治疗条件情景模拟的完整技术闭环，为未来患者数字孪生研究提供基础。

**English:**

TSD · MWM 1.0 is a research prototype for modeling disease dynamics. It learns patient state representations from longitudinal medical observations, simulates future states under specified conditions, and decodes them into interpretable clinical trajectories. Starting with hepatocellular carcinoma, it connects data, model training, evaluation, and simulation as a foundation for patient digital twin research.

## 9. 发布边界与验收

- 不使用未经核验的成绩、准确率、临床获益或医院部署声明。
- 不将合成队列独立测试称为真实临床外部验证。
- 不将治疗情景差异称为疗效排名或最优治疗。
- 不把概念图、Mock 数据、预设曲线当作实际推理。
- 发布前由模型负责人核验架构、指标、checkpoint 和数据来源；制作人员核验画面与字幕一致性。
- 当前文档依据仓库代码与配置编写，未在训练机器上运行验收。最终模型与成绩待发布冻结。

## 10. 源码参考

- [仓库 README](../README.md)
- [V1.0 Candidate 配置](../configs/v1.0/mwm-v1-candidate-01.json)
- [DX-004 脚本](../scripts/benchmark_dx004.py)
- [Studio 路由](../apps/studio/src/main.tsx)
- [训练页面](../apps/studio/src/pages/TrainingPage.tsx)
- [Benchmark 页面](../apps/studio/src/pages/BenchmarkPage.tsx)
- [DX-004 页面](../apps/studio/src/pages/DX004Benchmark.tsx)
- [推演页面](../apps/studio/src/pages/SimulationPage.tsx)
- [历史演示流程](4-演示流程.md)（旧版参数需重新核验）
