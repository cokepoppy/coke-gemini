# Stripe 环境变量配置调研与说明

## 结论概览
- `STRIPE_SECRET_KEY`：来自 Stripe Dashboard → Developers → API keys。
- `STRIPE_WEBHOOK_SECRET`：来自你在 Stripe Dashboard 创建的 webhook endpoint。
- `STRIPE_SUCCESS_URL` / `STRIPE_CANCEL_URL`：**不是在 Stripe 官网配置**，而是你自己在代码里传给 Checkout 的回跳地址（即你的前端地址）。

> 因此你在 Stripe 官网找不到 `STRIPE_SUCCESS_URL` / `STRIPE_CANCEL_URL` 是正常的。

---

## 1) STRIPE_SECRET_KEY 是在哪里拿的？

**位置**：Stripe Dashboard → Developers → API keys  
**值**：Secret key（以 `sk_test_` 或 `sk_live_` 开头）  
**用途**：服务端调用 Stripe API，示例代码中的：

```js
const stripe = require('stripe')('sk_test_...');
```

对应环境变量：
```
STRIPE_SECRET_KEY=sk_test_...
```

---

## 2) STRIPE_WEBHOOK_SECRET 是在哪里拿的？

**位置**：Stripe Dashboard → Developers → Webhooks  
**操作**：
1. 创建 endpoint（示例 URL：`http://localhost:3001/points/webhook`）。
2. 创建后进入该 endpoint 的详情页。
3. 复制 **Signing secret**（以 `whsec_` 开头）。

对应环境变量：
```
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 3) STRIPE_SUCCESS_URL / STRIPE_CANCEL_URL 为什么官网看不到？

这两个参数是 **你自己的前端回跳地址**，在创建 Checkout Session 时由代码传入：

```js
stripe.checkout.sessions.create({
  success_url: 'http://localhost:3000/?purchase=success',
  cancel_url: 'http://localhost:3000/?purchase=cancel',
  // ...
});
```

所以它们不是在 Stripe 官网配置的，而是你**自己定义**，通常是：
- `http://localhost:3000/?purchase=success`
- `http://localhost:3000/?purchase=cancel`

对应环境变量：
```
STRIPE_SUCCESS_URL=http://localhost:3000/?purchase=success
STRIPE_CANCEL_URL=http://localhost:3000/?purchase=cancel
```

---

## 4) 结合 Stripe 官方示例代码的解释

你提供的示例代码：

```js
const stripe = require('stripe')('sk_test_...');
```

这说明 `sk_test_...` 就是 `STRIPE_SECRET_KEY`。

而 `success_url` / `cancel_url` 是在创建 Checkout Session 或 Payment Link 的代码中传入，
并不会出现在 Dashboard 的配置项里。

---

## 5) 和当前项目实现的对应关系

当前项目实现是 Checkout 模式（预构建表单）：
- `backend/src/services/payments.ts` 中使用 `stripe.checkout.sessions.create`
- `success_url` / `cancel_url` 直接从环境变量读取

所以配置方式保持不变，只需要在 `backend/.env` 中填写。

---

## 6) 如果要验证配置是否正确

1. 确保 `STRIPE_SECRET_KEY` 是 `sk_test_...`。
2. 创建 webhook endpoint 并确认 `STRIPE_WEBHOOK_SECRET` 为 `whsec_...`。
3. 启动服务后请求 `/points/purchase`，返回 `checkoutUrl`。
4. 打开返回的 `checkoutUrl`，支付完成后应回跳到 `STRIPE_SUCCESS_URL`。

---

## 备注
- 本地测试 webhook 需要可被 Stripe 回调，建议用 Stripe CLI：
  ```bash
  stripe listen --forward-to http://localhost:3001/points/webhook
  ```
