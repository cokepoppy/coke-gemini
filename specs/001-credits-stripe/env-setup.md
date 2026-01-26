# 环境变量配置指引

本文档说明 `backend/.env` 中所需关键参数的获取与配置方式。

## 1) GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URL

用途：Google OAuth2 登录。

步骤：
1. 进入 Google Cloud Console → APIs & Services → Credentials。
2. 创建 OAuth 2.0 Client ID（类型选择 Web application）。
3. 配置 Authorized redirect URI：
   - 本地开发示例：`http://localhost:3001/auth/google/callback`
4. 创建后会生成 Client ID 和 Client Secret。
5. 在 `backend/.env` 中填写：
   - `GOOGLE_CLIENT_ID=...`
   - `GOOGLE_CLIENT_SECRET=...`
   - `GOOGLE_REDIRECT_URL=http://localhost:3001/auth/google/callback`

提示：
- 如果你使用了自定义端口或域名，请替换回调地址。
- Google 控制台里可配置 “测试用户”，未加入测试用户的帐号无法登录。

## 2) SESSION_SECRET

用途：服务端会话加密。

配置方法：
- 生成一个随机安全字符串（建议至少 32 位），例如：
  - Linux/macOS：`openssl rand -base64 32`
  - Node.js：`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- 在 `backend/.env` 中填写：
  - `SESSION_SECRET=...`

## 3) GEMINI_API_KEY

用途：调用 Gemini 生成服务。

步骤：
1. 进入 Google AI Studio 创建 API Key。
2. 在 `backend/.env` 中填写：
   - `GEMINI_API_KEY=...`

## 4) STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET / STRIPE_SUCCESS_URL / STRIPE_CANCEL_URL

用途：Stripe 点数购买支付。

步骤：
1. 进入 Stripe Dashboard：`https://dashboard.stripe.com/`（测试环境：`https://dashboard.stripe.com/test`）。
2. 获取测试 Secret Key：
   - 在左侧菜单进入 “Developers” → “API keys”。
   - 复制 “Secret key”（形如 `sk_test_...`）。
3. 创建 webhook（指向后端）：
   - 左侧菜单进入 “Developers” → “Webhooks” → “Add endpoint”。
   - Endpoint URL 填：`http://localhost:3001/points/webhook`。
   - 选择事件：`checkout.session.completed`、`checkout.session.expired`。
   - 创建后复制 “Signing secret”（形如 `whsec_...`）。
4. 设置支付成功/取消跳转地址（前端）：
   - 成功：`http://localhost:3000/?purchase=success`
   - 取消：`http://localhost:3000/?purchase=cancel`
5. 在 `backend/.env` 中填写：
   - `STRIPE_SECRET_KEY=...`
   - `STRIPE_WEBHOOK_SECRET=...`
   - `STRIPE_SUCCESS_URL=http://localhost:3000/?purchase=success`
   - `STRIPE_CANCEL_URL=http://localhost:3000/?purchase=cancel`

提示：
- 如果后端端口或前端地址不同，请替换对应 URL。
- 本地调试 Stripe webhook 通常需要使用官方 CLI 或反向代理工具。
- 使用 Stripe CLI 的参考命令：`stripe listen --forward-to http://localhost:3001/points/webhook`

## 5) DATABASE_URL

用途：MySQL 连接字符串。

示例：
- `DATABASE_URL=mysql://root:password@127.0.0.1:3306/gemini_ui`

请确保容器或本地 MySQL 已启动，并存在对应数据库。

---

完成配置后，可执行：

```bash
npm run dev:start
```

如需检查日志：

```bash
npm run dev:logs
```
