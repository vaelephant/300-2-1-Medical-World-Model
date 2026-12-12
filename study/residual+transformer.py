import torch
import torch.nn as nn

torch.manual_seed(42)
torch.set_num_threads(2)

# ==========================================
# 1. 生成模拟训练数据
# ==========================================

N = 1000       # 1000 个模拟患者
SEQ_LEN = 5    # 5 个历史时间点

print("=" * 60)
print("[1] 生成模拟训练数据")
print("=" * 60)

# 每个患者的初始 AFP 不同
start = torch.rand(N, 1) * 100 + 50

# 每个患者的变化速度不同（上升或下降）
speed = torch.rand(N, 1) * 20 - 10

# 生成 6 个时间点：t=0..5
# 规律：AFP(t) = start + speed * t
time = torch.arange(6).float()
data = start + speed * time

# 前 5 个时间点作为输入，第 6 个时间点作为训练目标
X = data[:, :5].unsqueeze(-1) / 100   # 归一化到约 [0.5, 2.0]
Y = data[:, 5:6] / 100

print(f"  患者数 N = {N}")
print(f"  历史长度 SEQ_LEN = {SEQ_LEN}")
print(f"  原始数据 shape: {tuple(data.shape)}  → (患者, 时间点)")
print(f"  输入 X shape:   {tuple(X.shape)}  → (患者, 时间点, 特征维=1)")
print(f"  目标 Y shape:   {tuple(Y.shape)}  → (患者, 1)")
print()
print("  举例：第 0 号患者（原始 AFP，未归一化）")
print(f"    历史 t0~t4: {data[0, :5].tolist()}")
print(f"    目标 t5:    {data[0, 5].item():.2f}")
print(f"    变化趋势:   speed={speed[0].item():+.2f} / 步")
print(f"    直觉: 若模型学会了趋势，预测 ≈ 当前值 + speed")
print()


# ==========================================
# 2. 定义 Transformer + Residual 模型
# ==========================================

class WorldModel(nn.Module):
    """
    Residual 思想：
      不直接预测「下一时刻的绝对值」，
      而是预测「相对当前状态的变化量 delta」，
      最终：prediction = current + delta

    好处：模型只需学习「变化」，当前状态直接抄过来，更稳、更好学。
    """

    def __init__(self):
        super().__init__()

        # 将 AFP 从 1 维转换成 16 维特征
        self.embedding = nn.Linear(1, 16)

        # 时间位置编码（可学习）：告诉模型「这是第几个时间点」
        self.position = nn.Parameter(
            torch.randn(1, SEQ_LEN, 16) * 0.02
        )

        # Transformer 单层结构
        layer = nn.TransformerEncoderLayer(
            d_model=16,
            nhead=4,
            dim_feedforward=32,
            dropout=0.0,
            batch_first=True
        )

        # 堆叠 2 层 Transformer
        self.transformer = nn.TransformerEncoder(
            layer,
            num_layers=2
        )

        # 将 Transformer 特征转换为变化量 delta
        self.delta_head = nn.Linear(16, 1)

    def forward(self, x, debug=False):
        """
        x: (batch, SEQ_LEN, 1)  已归一化的历史序列
        """
        # --- Step A: 取出「当前状态」—— residual 的底座 ---
        current = x[:, -1, :]   # (batch, 1)，序列最后一个时间点

        # --- Step B: 特征编码 + 时间位置编码 ---
        h = self.embedding(x) + self.position   # (batch, SEQ_LEN, 16)

        # --- Step C: Transformer 看完整段历史，抓趋势 ---
        h = self.transformer(h)                 # (batch, SEQ_LEN, 16)

        # --- Step D: 只取最后时刻的隐状态 → 预测变化量 ---
        delta = self.delta_head(h[:, -1, :])    # (batch, 1)

        # --- Step E: Residual 加法 ---
        #     prediction = current + delta
        #     即：下一时刻 ≈ 现在 + 学到的变化
        prediction = current + delta

        if debug:
            # 只打印 batch 里第 0 个样本，方便肉眼看清 residual
            c = current[0].item()
            d = delta[0].item()
            p = prediction[0].item()
            print("  ┌─ forward 内部（样本 0，归一化空间）")
            print(f"  │  current (x 最后一拍) = {c:.4f}")
            print(f"  │  delta   (模型预测变化) = {d:+.4f}")
            print(f"  │  prediction = current + delta = {c:.4f} + ({d:+.4f}) = {p:.4f}")
            print("  └─ Residual：绝对值 = 当前值 + 变化量")

        return prediction


# ==========================================
# 3. 训练模型
# ==========================================

print("=" * 60)
print("[2] 构建模型")
print("=" * 60)

model = WorldModel()

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=0.001
)

loss_fn = nn.MSELoss()

params = sum(p.numel() for p in model.parameters())
print(f"  模型参数量: {params:,}")
print("  优化器: Adam(lr=0.001)")
print("  损失函数: MSELoss  （预测值与真实下一时刻的均方误差）")
print()
print("  一次训练迭代 = 4 步：")
print("    ① forward   : 输入历史 → 得到 prediction")
print("    ② compute loss: loss = MSE(prediction, Y)")
print("    ③ backward  : 根据 loss 算每个参数的梯度")
print("    ④ optimizer.step: 用梯度更新参数（让下次 loss 更小）")
print()

# 训练前：看一眼「还没学」时 residual 长什么样
print("=" * 60)
print("[3] 训练前：随机初始化时的一次 forward（看 Residual）")
print("=" * 60)
model.eval()
with torch.no_grad():
    demo_batch = X[:1]
    demo_y = Y[:1]
    pred0 = model(demo_batch, debug=True)
    print(f"  真实目标 Y[0] = {demo_y[0].item():.4f}")
    print(f"  此时 loss    = {loss_fn(pred0, demo_y).item():.6f}")
    print("  → 刚初始化时 delta 接近随机，预测不准，后面训练会把它拉正")
print()

print("=" * 60)
print("[4] 开始训练（100 epoch，batch_size=64）")
print("=" * 60)

model.train()
EPOCHS = 100
BATCH_SIZE = 64
history_loss = []

for epoch in range(EPOCHS):

    indices = torch.randperm(N)
    epoch_losses = []

    for step, batch in enumerate(indices.split(BATCH_SIZE)):

        # ① 清空上一轮梯度（否则会累加）
        optimizer.zero_grad()

        # 是否在「第 1 个 epoch 的第 1 个 batch」详细演示一次完整训练步
        show_step = (epoch == 0 and step == 0)

        if show_step:
            print()
            print("  >>> 详细演示：Epoch 1 / Batch 1 的完整一步 <<<")
            print(f"  batch 大小 = {len(batch)}")
            print(f"  输入 X[batch] shape = {tuple(X[batch].shape)}")

        # ② forward
        prediction = model(X[batch], debug=show_step)
        loss = loss_fn(prediction, Y[batch])

        if show_step:
            # residual 对比：看「只预测 delta」vs「直接预测绝对值」的直觉
            with torch.no_grad():
                current = X[batch][:, -1, :]
                delta = prediction - current
                target_delta = Y[batch] - current
                print(f"  当前 loss = {loss.item():.6f}")
                print(f"  样本0: current={current[0].item():.4f}, "
                      f"pred_delta={delta[0].item():+.4f}, "
                      f"true_delta={target_delta[0].item():+.4f}, "
                      f"Y={Y[batch][0].item():.4f}")
                print("  → 模型真正在学的是：让 pred_delta 逼近 true_delta")
                print()
                print("  ③ loss.backward()  → 计算梯度")
                print("  ④ optimizer.step() → 更新参数")

        # ③ backward：反向传播，填充 .grad
        loss.backward()

        if show_step:
            # 看一眼某个参数的梯度范数，证明「确实在更新」
            g_norm = 0.0
            for p in model.parameters():
                if p.grad is not None:
                    g_norm += p.grad.data.norm(2).item() ** 2
            g_norm = g_norm ** 0.5
            print(f"  梯度 L2 范数 ≈ {g_norm:.4f}  （>0 说明参数会被推动）")

        # ④ 用梯度更新参数
        optimizer.step()

        epoch_losses.append(loss.item())

    # 每个 epoch 结束后，在全训练集上评估一次（关掉 dropout/BN 等，这里无）
    if (epoch + 1) % 10 == 0 or epoch == 0:
        with torch.no_grad():
            train_loss = loss_fn(model(X), Y).item()
        history_loss.append((epoch + 1, train_loss))

        # 顺带看 residual 学得怎样：平均 |pred_delta - true_delta|
        with torch.no_grad():
            pred_all = model(X)
            current_all = X[:, -1, :]
            pred_delta = pred_all - current_all
            true_delta = Y - current_all
            delta_mae = (pred_delta - true_delta).abs().mean().item()

        print(
            f"  Epoch {epoch+1:03d}/{EPOCHS} | "
            f"Loss: {train_loss:.6f} | "
            f"Delta MAE: {delta_mae:.6f}  "
            f"（变化量误差越小 → residual 学得越好）"
        )

print()
print("  Loss 下降轨迹（每 10 epoch）:")
for ep, lo in history_loss:
    bar = "█" * max(1, int(lo * 80))   # 简易可视化
    print(f"    ep{ep:03d}: {lo:.6f}  {bar}")
print()


# ==========================================
# 4. 测试模型
# ==========================================

print("=" * 60)
print("[5] 测试：看 Residual 如何工作")
print("=" * 60)

model.eval()

test_cases = [
    ([100, 110, 120, 130, 140], 150),   # 稳定上升 +10
    ([100, 95, 90, 85, 80], 75),        # 稳定下降 -5
    ([100, 100, 100, 100, 100], 100),   # 不变
]

print("\n===== 预测结果（拆开 Residual） =====")

with torch.no_grad():

    for history, expected in test_cases:

        x = torch.tensor(
            history, dtype=torch.float32
        ).reshape(1, 5, 1) / 100

        # 手动拆开 residual，对照 forward 内部
        current = x[:, -1, :]
        h = model.embedding(x) + model.position
        h = model.transformer(h)
        delta = model.delta_head(h[:, -1, :])
        prediction = current + delta

        predicted = prediction.item() * 100
        delta_raw = delta.item() * 100
        current_raw = history[-1]

        print(f"\n历史状态: {history}")
        print(f"  current = {current_raw:.2f}")
        print(f"  delta   = {delta_raw:+.2f}   ← 模型只预测这一项")
        print(f"  pred    = current + delta = {current_raw:.2f} + ({delta_raw:+.2f}) = {predicted:.2f}")
        print(f"  真实目标: {expected:.2f}")
        print(f"  误差    : {predicted - expected:+.2f}")

print()
print("=" * 60)
print("小结")
print("=" * 60)
print("  1. 数据：用线性趋势造出「历史 → 下一时刻」监督信号")
print("  2. 模型：Transformer 读历史，delta_head 输出变化量")
print("  3. Residual：prediction = current + delta（抄当前值，只学变化）")
print("  4. 训练：forward → loss → backward → step，反复把 delta 学准")
print("  5. Loss 下降 + Delta MAE 下降 = 模型在学会「下一步怎么变」")
print()
