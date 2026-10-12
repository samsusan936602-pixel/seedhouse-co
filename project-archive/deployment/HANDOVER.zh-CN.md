# ERIC MAVORA INC 部署与邮件交接

完成日期：2026-09-23（北京时间）。网站：https://ericmavora.com 。www 与 HTTP 均 301 跳转至 HTTPS 主域名。

## 网站状态

- 已部署全部 169 个产品、473 个规格，6 个商品分类。每个产品至少有一个可选购规格；保留原商品数据与价格。
- 公司名称、Provo 企业地址和 support 邮箱已更新；未公开 SSN、出生日期、个人地址、银行账号、访问密钥或 EIN。
- 保留支付品牌图标、购物车、联系信息、配送信息和订单核对流程。在线收款尚未开通；不会生成已支付订单、扣款、收集卡号或发送虚假订单确认。
- 登录/注册是当前浏览器的本地资料功能，不是服务器认证系统。姓名、邮箱、随机盐和 PBKDF2-SHA256 密码校验值保存在 localStorage；明文密码不保存、不上传。登录状态可刷新保留，可退出或删除本地资料。
- 本地账号无跨设备同步、无邮件找回；清除浏览器资料会删除账号。页面已明确说明这些限制。
- 联系表单打开用户邮件客户端，由用户确认发送；未接通的假订阅成功流程已移除。

## 服务器与多站点部署

| 项目 | 当前配置 |
|---|---|
| 服务器 | 47.85.106.42，Alibaba Cloud Linux 3 |
| 网站目录 | `/srv/ericmavora/releases/20260923-01` |
| 当前版本链接 | `/srv/ericmavora/current` |
| 服务 | `ericmavora.service`，用户 `ericmavora` |
| 应用监听 | `127.0.0.1:3210`，仅本机可访问 |
| Node.js | 22.23.2，独立目录 `/opt/ericmavora/runtime/current` |
| Next.js | 15.5.26，standalone 生产构建 |
| 反向代理 | `/etc/nginx/conf.d/ericmavora.conf` |
| 日志 | `/var/log/nginx/ericmavora.access.log`、`ericmavora.error.log`；`journalctl -u ericmavora` |
| TLS | Let's Encrypt，主域名与 www；初始证书到期 2026-12-22 |
| 自动续期 | `certbot-renew.timer`，续期后校验并平滑重载 Nginx |
| 服务限制 | 内存上限 512 MiB；运行检查约 85 MiB；非 root 运行 |
| Cloudflare | 网站记录开启代理、Full (strict)、HTTPS 跳转、最低 TLS 1.2 |

新增网站应使用独立目录、独立服务用户、独立本机端口及新的 Nginx 域名配置，不覆盖本站文件。Nginx 的 80/443 端口可由多站点共享。2 GiB 总内存仍需按后续站点实际负载规划。

日常命令：

```sh
systemctl status ericmavora
journalctl -u ericmavora -n 100 --no-pager
nginx -t && systemctl reload nginx
systemctl restart ericmavora
certbot renew --dry-run --cert-name ericmavora.com
```

本地 deployment 目录保留了 systemd、Nginx 配置、基础安装脚本及首次部署脚本。`build-release.sh` 的版本目录固定为首次发布目录，后续部署应先改用新的版本目录，构建成功后再切换 current；已有版本保留以便回滚。

## Cloudflare 爬虫与邮件

- Bot Fight Mode、AI 爬虫拦截、托管 robots.txt 和 Browser Integrity Check 均关闭；Security Level 为 essentially_off。
- 未发现自定义挑战/防爬规则。Cloudflare 平台基础 DDoS 防护保留。
- robots.txt 允许公开页面抓取；账号、登录、购物车、结账和 API 不参与索引。站点地图包含 190 个 URL。
- 收信仅 `support@ericmavora.com` → `cupsofchai2021@gmail.com`，目标邮箱已验证。
- Email Routing enabled=true、synced=true、status=ready；指定 support 规则启用，Catch-all 关闭。
- Brevo 域名 verified=true、authenticated=true，support 发件人 active=true。

## 完整 DNS 列表

下面是本次完成后的实际记录。Cloudflare 邮件路由管理的 MX/SPF/DKIM 记录请保留，MX 优先级是服务自动配置值。

| 类型 | 名称 | 内容 | MX 优先级 | 代理 |
|---|---|---|---|---|
| A | `@` | `47.85.106.42` | — | 代理开启 |
| CNAME | `brevo1._domainkey` | `b1.ericmavora-com.dkim.brevo.com` | — | DNS only |
| CNAME | `brevo2._domainkey` | `b2.ericmavora-com.dkim.brevo.com` | — | DNS only |
| CNAME | `www` | `ericmavora.com` | — | 代理开启 |
| MX | `@` | `route3.mx.cloudflare.net` | 29 | DNS only |
| MX | `@` | `route2.mx.cloudflare.net` | 39 | DNS only |
| MX | `@` | `route1.mx.cloudflare.net` | 89 | DNS only |
| TXT | `cf2024-1._domainkey` | `"v=DKIM1; h=sha256; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAiweykoi+o48IOGuP7GR3X0MOExCUDY/BCRHoWBnh3rChl7WhdyCxW3jgq1daEjPPqoi7sJvdg5hEQVsgVRQP4DcnQDVjGMbASQtrY4WmB1VebF+RPJB2ECPsEDTpeiI5ZyUAwJaVX7r6bznU67g7LvFq35yIo4sdlmtZGV+i0H4cpYH9+3JJ78k" "m4KXwaf9xUJCWF6nxeD+qG6Fyruw1Qlbds2r85U9dkNDVAS3gioCvELryh1TxKGiVTkg4wqHTyHfWsp7KD3WQHYJn0RyfJJu6YEmL77zonn7p2SRMvTMP3ZEXibnC9gz3nnhR6wcYL8Q7zXypKTMD58bTixDSJwIDAQAB"` | — | DNS only |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` | — | DNS only |
| TXT | `@` | `"v=spf1 include:_spf.mx.cloudflare.net ~all"` | — | DNS only |
| TXT | `@` | `brevo-code:ec4993d28719372929dfcc3ad7e5c9a5` | — | DNS only |

SPF 说明：根域仅有一条 `v=spf1 include:_spf.mx.cloudflare.net ~all`。当前 Brevo 账户返回的域名认证要求是两条 DKIM CNAME、所有权 TXT 和 DMARC，没有要求另加根域 SPF。Brevo 共享基础设施负责实际退信域 SPF，DMARC 可通过域名 DKIM 对齐通过。创建发件人时 API 返回过 `spfError:true`，但同一域名认证全部通过、发件人处于 active；这不代表已经验证过真实邮件的 SPF/DMARC 结果。最终需以发出邮件的原始邮件头为准。

依据：[Brevo 域名配置说明](https://help.brevo.com/hc/en-us/articles/35852083084178-Domain-setup-for-better-email-deliverability)。未自行加入第二条 SPF 或 Google MX。DMARC 目前为 p=none 观察策略，不是拒收策略。

## Gmail 由你完成的设置

登录 `cupsofchai2021@gmail.com` → 设置 → 查看所有设置 → 账号和导入 → 以其他地址发送邮件 → 添加其他电子邮件地址。

1. 名称填写 `ERIC MAVORA INC`，地址填写 `support@ericmavora.com`，作为自己的客服地址可保留“视为别名”。
2. 输入下表 SMTP 设置。
3. 在 Brevo 的 SMTP & API 页面切换到 SMTP，创建专用 SMTP Key（例如命名 Gmail-support），复制后在 Gmail 密码栏粘贴。不要填写 Brevo API Key、Gmail 密码或服务器密码。
4. Gmail 验证邮件会发到 support，再经 Cloudflare 转入该 Gmail；点击验证链接或填写验证码。
5. 验证后可将 support 设为默认发件人，并选择“从收到邮件的同一地址回复”。

| 字段 | 值 |
|---|---|
| SMTP 服务器 | `smtp-relay.brevo.com` |
| 端口 | `587` |
| 加密 | TLS / STARTTLS |
| 用户名 | `bac4ca001@smtp-brevo.com` |
| 密码 | 你在 Brevo 创建的 SMTP Key |
| 发信地址 | `support@ericmavora.com` |

[Brevo SMTP 设置](https://app.brevo.com/settings/keys/smtp) · [Brevo SMTP 官方说明](https://developers.brevo.com/docs/smtp-integration)

## 验证结果与边界

已通过：本地与 Linux 生产构建、TypeScript 检查、首页检查、2 项本地账号自动测试、依赖审计 0 个已知漏洞、Nginx 配置校验、证书续期演练、169 个产品详情页检查、516 张商品图片检查、公共 DNS MX/TXT/DKIM/DMARC 查询、Brevo 域名验证、SMTP 587/TLS 1.3 握手。

浏览器检查覆盖注册、错误密码拒绝、正确密码登录、刷新保留资料、退出、本地资料删除、加购、数量修改、必填校验、结账核对、支付停用提示及手机布局。测试数据仅在专用测试浏览器内，结束后清理。

Googlebot、GPTBot、ClaudeBot 用户代理经公网访问首页均返回 HTTP 200；这是访问配置验证，不是收录承诺。

尚需你完成：Gmail SMTP 认证与别名验证，以及随后实际收发一封邮件。推荐从另一个邮箱发往 support 验证转寄，再从 Gmail 选择 support 发往另一个邮箱，查看原始邮件中的 SPF、DKIM、DMARC 结果。尚未进行带 SMTP 凭证的真实投递，不宣称垃圾邮件评分、收件箱投递率或评级已经通过。


> 支付状态已于 2026-10-09 更新：请参阅 [支付交接](PAYMENTS-HANDOVER-20261009.zh-CN.md)。本文件的支付未开通描述是 2026-09-23 的历史部署记录。
