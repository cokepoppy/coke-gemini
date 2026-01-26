# 启动服务需要代理的处理方案

## 问题现象
在调用 Google 服务（OAuth2 / Gemini API）时出现网络超时：

```
TypeError: fetch failed sending request
```

这是由于运行环境需要代理才能访问外网。

## 已有处理（项目内现状）

- `backend/src/config/proxy.ts`：启动时读取 `HTTP_PROXY` / `HTTPS_PROXY`，并配置全局代理。
- `scripts/dev-start.sh`：会从 `scripts/config.sh` 导出 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`。

因此**不需要每次手动 `export http_proxy=...`**，只要写进配置文件并用 `npm run dev:start` 启动即可。

## 推荐方案（避免重复出错）

### 方案 A：写入 `scripts/config.sh`（推荐）

编辑 `scripts/config.sh`，设置：

```
HTTP_PROXY="http://172.25.64.1:7890"
HTTPS_PROXY="http://172.25.64.1:7890"
NO_PROXY="localhost,127.0.0.1"
```

然后使用脚本启动：

```bash
npm run dev:start
```

### 方案 B：写入 `backend/.env`

如果想在独立启动后端时也带代理，可在 `backend/.env` 添加：

```
HTTP_PROXY=http://172.25.64.1:7890
HTTPS_PROXY=http://172.25.64.1:7890
NO_PROXY=localhost,127.0.0.1
```

然后启动后端：

```bash
npm run dev --prefix backend
```

> 注意：`backend/.env` 只对后端生效，前端仍建议使用 `npm run dev:start`。

## 如何验证代理是否生效

1. 启动服务后观察 `logs/backend.log` 是否有 OAuth2/Gemini 的超时报错。
2. 在服务运行时请求 `/conversations/.../messages`，应返回正常响应。

## 常见错误排查

- 仍然超时：检查代理地址是否可访问（`http://172.25.64.1:7890` 是否有效）。
- 代理未生效：确认是通过 `npm run dev:start` 启动，而不是手动启动。
- WSL 环境：代理监听地址需可从 WSL 访问。
