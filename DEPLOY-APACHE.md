# 《乐天筑迹》公网部署指南（Apache 版 · 无账号）

> 适用：一台公网 Linux 服务器（Ubuntu/Debian），Apache 托管前端 + 反代 AI 接口，Node 只监听本机。
> 本版本**不含账号/密码**（Basic Auth 未启用），安全依赖 HTTPS + 限流，**务必完成第 8 步限流**。

## 架构

```
公网浏览器 ──HTTPS(443)──▶ Apache
                            ├─ /                  → dist/ 静态文件（SPA 回退）
                            ├─ /api/ai/chat       → 反代到 127.0.0.1:8787
                            └─ /api/ai/chat/stream → 反代（flushpackets=on 关闭缓冲，SSE 流式）
                                                    └─ Node 只监听本机 → 硅基流
```

- 前端 = `dist/` 静态文件，由 Apache 直接提供；**没有前端进程**
- 后端 = systemd 托管的 Node 进程（`server/index.mjs`），**永远不监听公网**
- 密钥/模型/上游地址只存在于服务器 `/opt/tang/.env`（`chmod 600`），浏览器始终接触不到
- 上传时需包含 `server/knowledge/data/knowledge.json`（Agent 知识库，`npm run knowledge:export` 生成后随仓库分发）

## 前置

- 一台公网 Linux 服务器（1 核 2G 足够），域名已解析到服务器 IP
- 本地已执行过 `npm run build`，`dist/` 已生成（构建产物与服务器系统无关，可直接上传）

## 1. 安装软件

```bash
sudo apt update && sudo apt install -y apache2 certbot python3-certbot-apache
sudo a2enmod proxy proxy_http ssl headers rewrite
# 防火墙只放行 80/443
sudo ufw allow 'Apache Full' && sudo ufw enable
```

## 2. 上传项目（以 /opt/tang 为例）

```bash
sudo mkdir -p /opt/tang
# 从本地 rsync/scp 上传（dist、server、scripts、package.json、package-lock.json、.env.example）
#   本地执行：scp -r dist server scripts package.json package-lock.json .env.example user@服务器:/opt/tang/
# .env 单独传（含密钥），然后：
sudo chmod 600 /opt/tang/.env
```

## 3. 服务器上装生产依赖 + 跑通后端

```bash
cd /opt/tang
sudo chown -R $(whoami):$(whoami) /opt/tang
npm install --omit=dev        # 只需 dotenv，几十秒
# 手动验证后端（应先输出 {"error":{"code":"INVALID_REQUEST",...}} 而非连不上）
curl -X POST http://127.0.0.1:8787/api/ai/chat \
  -H "Content-Type: application/json" -d '{}'
```

## 4. systemd 托管 Node 服务

```bash
sudo useradd -r -s /usr/sbin/nologin tang
sudo cp deploy/tang-ai.service /etc/systemd/system/tang-ai.service
sudo mkdir -p /opt/tang && sudo chown -R tang:tang /opt/tang
sudo systemctl daemon-reload
sudo systemctl enable --now tang-ai
sudo systemctl status tang-ai          # active (running)
# 确认只监听本机：
sudo ss -tlnp | grep 8787              # 应显示 127.0.0.1:8787
```

## 5. 启用 Apache 站点

```bash
# 编辑 /etc/apache2/sites-available/tang.conf =
#   本项目 deploy/apache-site.conf 模板（改 ServerName 域名）
sudo a2ensite tang
sudo a2dissite 000-default
sudo systemctl reload apache2
```

## 6. 上 HTTPS（自动续期）

```bash
sudo certbot --apache -d 你的域名.com
sudo certbot renew --dry-run           # 验证续期任务正常
```

## 7. 验收

```bash
curl -sI https://你的域名.com/ | head -3                  # 200（HTTPS 生效）
curl -s  https://你的域名.com/minju | grep -c "root"      # 200 内容（SPA 回退正常，非 404）
curl -s -X POST https://你的域名.com/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"什么是斗拱？"}]}'   # 返回 {"content":"..."}
# 流式端点应逐段返回 SSE 事件（meta/delta/done），而不是一次性吐出整段：
curl -sN -X POST https://你的域名.com/api/ai/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"mode":"chat","messages":[{"role":"user","content":"什么是斗拱？"}]}' | head -6
# 再用无痕浏览器访问：页面可开、乐天问答能逐字输出、网络面板看不到任何密钥
```

## 8. 限流（无账号版必做）

没有账号时，唯一的防线就是限流。按 `deploy/apache-site.conf` 中注释启用 `mod_evasive`：

```bash
sudo a2enmod evasive
# 编辑 /etc/apache2/mods-enabled/evasive.conf，将配置项复制进去（模板文件内有）
sudo systemctl reload apache2
```

同时：**关注硅基流控制台的每日用量**（消耗曲线异常立刻轮换密钥/关停：`sudo systemctl stop tang-ai`）。
Node 侧已硬限：单请求 ≤ 8 条消息、每条 4000 字、输出 500 tokens、非流式上游超时 15s、流式总预算 60s；
另有进程内限流：每 IP 每分钟默认 10 次 AI 请求、并发上限 2（`AI_RATE_LIMIT_PER_MINUTE` / `AI_RATE_LIMIT_CONCURRENCY` 可调，重启即清零）。
单次调用成本极低，需要防的是"被人持续刷"。

## 9. 排错

| 现象 | 原因 | 处理 |
|---|---|---|
| 页面 404 / 子路由 404 | 缺 `FallbackResource /index.html` | 确认 Directory 段已加 |
| 问答报"问答服务暂未配置" | Node 没读到密钥 | `systemctl status tang-ai`；确认 `.env` 在 `/opt/tang/` 且 `chmod 600` |
| 问答报"问答服务暂时不可用" | 上游 4xx/5xx（含密钥失效） | `curl` 直调 8787 看 error code；查硅基流额度 |
| 502 | Apache 连不上 8787 | `ss -tlnp \| grep 8787`；systemd 是否在跑 |
| /api/ai/chat 返回 index.html | FallbackResource 抢先匹配 | 确认 `<Location /api/ai/chat>` 在配置中且已 reload |
| `/api/ai/chat` 401/500 | Apache 2.4 的 LimitRequestBody 超限 | 确认 65536 ≥ 32KiB 上限 |
| 流式回答整段出现、无打字效果 | Apache 缓冲了 SSE | 确认 `/api/ai/chat/stream` 的 Location 带 `flushpackets=on` 且已 reload |
| 流式频繁 429 | 触发 Node 内存限流（每 IP 10 次/分） | 演示前可临时调高 `AI_RATE_LIMIT_PER_MINUTE` 并重启服务 |

## 10. 维护清单

- 证书：certbot 自动续期（每 60 天），`certbot renew --dry-run` 每季度跑一次
- 密钥：`/opt/tang/.env` 备份到密码管理器（勿放公共网盘）；若分享过旧构建产物，立即在硅基流轮换密钥
- 更新前端：本地 `npm run build` → 上传 dist → `sudo systemctl reload apache2`
- 更新后端：上传 server/.env → `sudo systemctl restart tang-ai`

## 11. 合规提醒（境内服务器）

大陆服务器开放公网需 **ICP 备案**（域名 + 服务器），面向公众提供生成式 AI 能力还需按《生成式 AI 服务管理暂行办法》履行备案/标识义务。短期评委演示可用测试域名/境外节点规避，正式上线前请咨询归属地要求。

## 附录：以后想加"评委账号"（Basic Auth，3 条命令）

```bash
sudo htpasswd -bc /etc/apache2/.htpasswd judge '给评委的密码'
# 在 apache-site.conf 的 <Directory> 段内加：
#   AuthType Basic
#   AuthName "乐天筑迹"
#   AuthUserFile /etc/apache2/.htpasswd
#   Require valid-user
sudo systemctl reload apache2
```
加上后评委打开网页会弹出登录框，浏览器记住一次后不再询问——前端无需任何改动。
