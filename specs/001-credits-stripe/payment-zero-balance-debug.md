# 支付成功但点数为 0 的排查方案

目标：在支付成功后定位“未入账”的原因，补充足够日志以确认环节。

## 可能原因

1) **Webhook 没有收到**
- Stripe 没有向 `/points/webhook` 发送事件。
- 本地未开启 `stripe listen`，或未使用正确的 webhook secret。

2) **Webhook 收到但验签失败**
- `STRIPE_WEBHOOK_SECRET` 与实际监听的 `whsec_...` 不一致。
- Body 被 JSON 解析器提前消费导致验签失败。

3) **Webhook 收到但事件类型未处理**
- 只处理了 `checkout.session.completed`，但实际触发了其他事件。

4) **purchase 记录未创建 / session_id 不匹配**
- `/points/purchase` 生成的 session_id 与 webhook 的 session_id 对不上。

5) **creditPurchase 未执行或失败**
- `creditPurchase` 事务失败
- 账户 ID 没写入/读取错误

---

## 建议添加日志位置（后端）

> 目标：确认“请求是否到达 → 验签是否通过 → session_id 是否匹配 → 数据库是否写入”。

### A) `backend/src/api/points.ts`
- 记录 webhook 进入时的头部、body length、事件类型：
  - `stripe-signature`
  - `payload.length`
  - `event.type`

### B) `backend/src/services/payments.ts`
- `createCheckoutSession`：
  - 记录 `session.id`、`userId`、`packageId`、`points`。

- `handleStripeEvent`：
  - 记录 `event.type`。
  - 记录 `session.id`。
  - 记录 `purchase` 是否存在、当前 `status`。
  - 记录 `creditPurchase` 是否执行成功。

### C) `backend/src/services/points.ts`
- `creditPurchase`：
  - 记录入账参数 `userId`, `purchaseId`, `points`。
  - 记录是否已存在同 reference。

---

## Stripe CLI 排查步骤

1. 确认监听正在运行：
   ```bash
   stripe listen --forward-to http://localhost:3001/points/webhook
   ```

2. 在终端观察是否出现 `checkout.session.completed` 事件。

3. 手动触发事件测试：
   ```bash
   stripe trigger checkout.session.completed
   ```

---

## 本地验证步骤

1. 发起购买请求：`POST /points/purchase`
   - 确认返回 checkoutUrl。
2. 完成支付流程。
3. 观察 `backend.log`：
   - 是否收到 webhook
   - event.type 是否正确
   - purchase 是否存在
   - credit 是否成功
4. 重新请求：`GET /points/balance`

---

## 建议的日志输出格式

```
[payments] checkout session created: sessionId=... userId=... packageId=... points=...
[payments] webhook received: type=checkout.session.completed
[payments] webhook sessionId=... purchaseId=... status=created
[points] credit purchase: userId=... purchaseId=... points=...
```

---

## 下一步

如需我直接在代码中加入这些日志并重新验证，请告诉我。
