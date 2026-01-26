# 本地测试 Stripe Webhook 的处理方式

Stripe Webhook 端点要求公网可访问的 URL。`http://localhost:3001/points/webhook`
默认不满足该要求，因此需要使用 Stripe CLI 或公网转发工具。

## 推荐方案：Stripe CLI

### 1) 安装并登录
- 安装参考：`https://docs.stripe.com/stripe-cli`
- 登录：

```bash
stripe login
```

### 2) 启动本地转发

```bash
stripe listen --forward-to http://localhost:3001/points/webhook
```

运行后终端会输出一个 `whsec_...`，这就是你的 `STRIPE_WEBHOOK_SECRET`。

### 3) 配置环境变量

```text
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 4) 触发测试事件（可选）

```bash
stripe trigger checkout.session.completed
```

此命令会向本地服务转发事件，便于验证 webhook 逻辑。

---

## Dashboard 操作要点（创建事件目的地）

当你在 Stripe Dashboard 创建 Webhook 端点时：
- **端点 URL** 必须是公网可访问的地址。
- 本地测试时，请使用 Stripe CLI 或公网转发工具。

如果你坚持在 Dashboard 创建：
- 可使用 **Stripe CLI 提供的公网 forwarding 地址**，或
- 通过 ngrok / cloudflared 等工具生成公网 URL。

---

## 常见问题

**Q: Dashboard 提示 URL 必须可公开访问怎么办？**
- 这是正常提示。请用 Stripe CLI 或公网转发工具。

**Q: 为什么 CLI 能用？**
- CLI 会在 Stripe 端创建临时 webhook，并把事件转发到你的本地地址。

**Q: 生产环境要怎么做？**
- 使用部署后的公网域名，并在 Dashboard 创建正式 webhook。
