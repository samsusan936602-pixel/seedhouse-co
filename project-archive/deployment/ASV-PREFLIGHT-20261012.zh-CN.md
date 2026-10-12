# ASV 预防性修复与复扫准备记录

日期：2026-10-12（北京时间）。目标：ericmavora.com / 47.85.106.42。

**结论 C：仍有公网管理入口暴露，不建议将当前状态视为已经满足完整复扫条件。**

已完成真实 Nginx 升级、TLS 和 SSH 算法修复、应用端口防护、真实灰云扫描入口与付款页验证。SSH 22 按用户要求保留，密码登录和 root 登录策略未改变；云安全组与平台范围仍未获得独立确认。没有正式 ASV PDF/CSV，不存在“已确认零 FAIL”或“PCI 已通过”的结论。公开 SSH 并不自动等同于 ASV FAIL，具体判定必须以 ASV 报告和审阅为准；本结论是对未收敛的管理暴露采取保守建议。

## 1. 报告状态与扫描前根因

没有收到完整 PDF 或 CSV。PCI Compliant? = FAIL 数量、按漏洞名称/CVE/端口/主机去重后的数量均为**未知**，不能填 0。Passing Vulnerabilities、Potential Problems、Special Notes、发现的关联域名/MX、人工声明事项尚不能按报告统计。后续应读取完整文件再关联根因，本次不依漏洞名称猜测扫描结果。

| 项目 | 只读/外部证据 | 归因与处理 |
|---|---|---|
| Nginx | 源站系统包 1.24.0，非容器；同一 Nginx 处理 80/443 和三个站点 | 基础软件版本陈旧，升级实际二进制至官方稳定 1.30.5；没有把关闭版本头当作升级 |
| SSH | 公网维护网络可取得 OpenSSH 8.0 banner 与 KEXINIT；旧 SHA-1/CBC、ssh-rsa 算法仍获宣告 | 来自 systemd 的 CRYPTO_POLICY 参数，不能只凭 sshd -T 推断实际运行配置；已覆盖实际启动参数并从外部验证旧算法消失 |
| OpenSSH 包 | openssh-server-8.0p1-30.0.1.1.al8，发行版仓库当前最新；changelog 包含 2026 年回移修复、Terrapin 修复 | 不能仅因 banner 8.0 宣称每个旧 CVE 可利用。后续如被版本规则判失败，需提供厂商包修复证据供 ASV 审核，不隐藏 banner |
| 额外端口 | ss 仅显示公网 22/80/443，应用 3210/3211 仅 127.0.0.1；主机无防火墙规则 | 增加专用 nftables 规则，拒绝公共应用、数据库、RDP/Cockpit 端口；保留 loopback、已有会话和 22/80/443 |
| DNS | 主域及 www A/AAAA 指向 Cloudflare 边缘；新 scan A 直指源站，无 AAAA | 原 IPv6 是 Cloudflare 边缘地址，未发现 scan 指向另一源站；不能据此排除云内其他实例/安全组 |
| TLS | 配置后在工作电脑从公网源站 IP + SNI 实测协议 | TLS 1.0/1.1 收到 protocol_version 拒绝；1.2/1.3 握手成功，不将 SSH 问题误称为 TLS 问题 |
| PHP/MyBB 路径 | /member.php、/newreply.php、/editpost.php 均真实 404，没有 MyBB/WordPress/PHP 证据 | 无正式误报证据，因此没有提前添加 410 或通配封禁 |
| 付款页 | 动态请求、nonce CSP、禁止缓存，限定脚本/连接域名，服务器交易验证和签名 Webhook | 保留真实付款功能与原订单数据；仅精确允许主域和 scan 的 HTTPS Origin，未扩大为任意来源 |

## 2. 修改、路径、命令与备份

变更前备份目录：`/root/asv-backups/20261012`（700）。

- `nginx-config.tar.gz`：原 /etc/nginx、仓库设置和 Nginx systemd 文件。
- `nginx-binary-before`、`packages-before.txt`：升级前二进制和包清单。
- `nft-before.conf`：原规则（为空）。
- `sshd-sysconfig-before`：原 /etc/sysconfig/sshd；不包含 SSH 私钥。
- `previous-release.txt`：原应用发布路径。旧发布目录保留，订单数据留在发布目录之外。
- 没有复制支付环境密钥、SSH 私钥、证书私钥或身份资料到本地/报告。

| 修改 | 文件或对象 | 执行方式 |
|---|---|---|
| 官方 Nginx 稳定仓库 | /etc/yum.repos.d/nginx-official.repo | 固定 RHEL8 官方 HTTPS 包地址；gpgcheck=1；验证官方公开签名指纹后导入 |
| Nginx 升级 | nginx-1:1.30.5-1.el8.ngx | `dnf install -y --disablerepo='*' --enablerepo=nginx-stable nginx-1.30.5`，预演只升级一个包 |
| 默认 TLS 与安全密码套件 | /etc/nginx/nginx.conf | TLSv1.2/TLSv1.3；ECDHE+GCM/ChaCha20；关闭 session tickets；全局 server_tokens off |
| 新 HTTP/2 配置语法 | /etc/nginx/conf.d/{ericmavora,janizorvex,chriszelvora}.conf | listen 443 ssl 与 http2 on，保持站点业务路由 |
| 扫描入口 | /etc/nginx/conf.d/ericmavora-scan.conf | 同一真实 Next.js 127.0.0.1:3210 反代；独立有效证书和日志；80 跳同一 scan HTTPS |
| 证书 | /etc/letsencrypt/live/scan.ericmavora.com | `certbot certonly --webroot -w /var/www/ericmavora-acme -d scan.ericmavora.com --cert-name scan.ericmavora.com`；到期 2027-01-10 |
| 主机端口防护 | /etc/nftables-ericmavora-baseline.conf；ericmavora-exposure-guard.service | nft --check 后加载并设置开机启动；仅阻断公网 3000/3210/3211/3389/3306/5432/6379/9090，不改 SSH 来源 |
| SSH 算法 | /etc/sysconfig/sshd 的 CRYPTO_POLICY | 去除 CBC、SHA-1 KEX/MAC、ssh-rsa 主机签名；保留 Curve25519/ECDH/DH-SHA2、AES-GCM/CTR、ChaCha20、SHA2 MAC |
| 扫描别名来源校验 | nextjs/lib/payments/core.mjs、http.ts；tests/scan-origin.test.mjs | 精确允许 https://scan.ericmavora.com，拒绝 HTTP、伪装子域、null 和其他来源 |
| 应用发布 | /srv/ericmavora/releases/20261012-asv-01 | 23 项测试、类型检查和 Linux 生产构建后切换 current；更新无收费验收，不触动订单数据库 |

所有 Nginx 生效步骤均先 `nginx -t` 后 reload/restart。升级实际二进制后执行 restart；其他配置修改执行 reload。三个原有站点检查均 200。

SSH 变更遵循用户后续指示不重复验证 Workbench：先启动仅本机 2222 的隔离 sshd，通过 SSH 隧道用原密钥成功认证，才应用正式配置；设 120 秒自动回滚。正式 22 重新认证成功后取消回滚，关闭临时 sshd 与隧道。现有密码/root 登录方式保持不变。备用云管理通道未在本次独立验证，这是与初始安全条件之间的明确限制。

后续新增网站继续用独立域名、目录和本机端口。3210/3211 通过 loopback 正常访问；若今后确需公网开放被拒绝端口，应在变更审查中修改专用规则。

## 3. 公网验证证据

以下文件来自服务器外部网络，或明确标注独立探测服务；不把 localhost 测试当作公网证据。

- `asv-independent-ports-20261012.json`：portchecker.io 独立节点返回 80/443 reachable；3000/3210/3211/3389/9090/3306/5432/6379/8080 not reachable。该节点的 22 结果为 not reachable，但工作电脑确实取得 SSH banner、算法和密钥登录，故 22 按“从部分公网网络可达”记录，不能声明 closed。
- `asv-external-ssh-after-20261012.json`：外部实际 KEXINIT 中无 SHA-1/CBC/ssh-rsa，legacyAlgorithmsRemaining=false。
- `asv-external-tls-after-20261012.json`：主域源站和 scan 四版本 TLS 实测。
- `asv-external-http-20261012.json`：证书严格校验成功，主域及 scan 返回 200；www 返回 301 到唯一主域；其他两个网站正常。
- `asv-external-route-check-20261012.json`：主域/scan 的 checkout 和 health 200，付款页有 nonce CSP/no-store；旧路径 404。scan checkout 初次网络超时已外部重试为 200。
- `asv-dns-evidence-20261012.json`：公共 DNS DoH 查询 A/AAAA/MX；scan 无 IPv6，邮件 MX 完整保留。
- 浏览器实际走通 scan 商品加购→地址→订单→Secure payment，SDK 正常加载，服务器订单总额 $82.94；不提交卡资料、不创建收费交易。
- 运行依赖 npm audit --omit=dev 返回 0 个已知漏洞；不是 ASV FAIL 统计。完整构建仍有已知开发工具链审计项，未将其误称为暴露于公网的已证实漏洞。
- 扫描子域证书自动续期演练成功。

初始工作电脑 TCP connect 探测受透明代理影响，多个未监听端口被假阳性标为 open。该文件已显式标为 NOT ACCEPTED AS PORT EVIDENCE，废弃结果不能用于证明暴露。免费的 HackerTarget 检查返回需要 API Key，也不作为端口证据。当地无可用 nmap，以上使用真实协议握手与独立公网节点检测，不能冒称已执行 nmap -sV。

## 4. Scope、Special Notes 与脚本声明

- 建议向 ASV 提交 `scan.ericmavora.com` 和实际源站 IP 的对应关系，由 ASV 确认完整范围；不能以新别名把支付环境、22 或共用服务排除。
- 主站保持 Cloudflare 代理，scan 为 DNS only。没有隐藏源站、针对 ASV 阻断流量或提供扫描专用空白站。
- `www.ericmavora.com` 已 301 canonical redirect，可按实际 redirect-only alias 申请范围说明，不由本次直接宣布 out of scope。
- Cloudflare route1/route2/route3.mx.cloudflare.net 是入站转寄基础设施，记录未删除。共享服务的职责与范围应由 ASV 接受实际说明，不应自动扫描为自有邮件服务器或自行伪造排除。
- janizorvex/chriszelvora 与源站共用 Nginx，不能只凭“另一域名”就宣称不相关。实际职责、支付业务、共享资产及分段由商户/ASV确认。

支付页资源清单：`asv-payment-resources-20261012.json`；第一方静态脚本及 SHA256 清单：`asv-first-party-script-inventory-20261012.json`（58 个脚本）。

| 资源 | 实际职责 | 声明边界 |
|---|---|---|
| CDN 商品图片 | HTTPS 图像，没有执行脚本或支付表单 | 可据实说明不处理卡资料；保留时不能选择 Disabled or Removed |
| Visa 等图标 | 本地 SVG/React，品牌展示 | 不承载卡输入，未调用各品牌独立支付服务 |
| Accept.js/AcceptCore.js | HTTPS 支付 tokenization SDK | **确实处理并向支付服务传输卡资料**；不能声明“不接触持卡人数据”。该自有表单属于 SAQ A-EP 接入范围，工程措施不代表完成 PCI 审计 |
| 第一方脚本 | 商品、购物车、结账交互 | 付款页 nonce CSP，no-store/no-transform，限定执行与连接来源；不将密钥放进公开 bundle |

第三方 SDK 当前内容摘要用于变更审查，不是 SRI 已固定、供应商不可能变更或持续篡改监控已完成的证明。上线前后应审查清单变化、业务用途、依赖漏洞和 CSP 变更，并保留审批记录。持续监控和平台声明仍需商户建立或确认。

## 5. 未完成的云控制台与审批事项

1. 用户明确保留 SSH 22；尚未收紧云安全组来源、关闭密码登录或实现独立堡垒机。需要商户决定长期管理入口控制并由 ASV 评估，不能声称“SSH 不纳入扫描”。
2. 没有阿里云安全组/负载均衡/实例 API 权限。多安全组、旧实例、公网 IPv6/其他负载均衡的全账户盘点未完成；主机检测不等于云控制台检查。
3. 提供完整 ASV PDF 和 CSV 后再统计实际 FAIL、去重、归因及必要 dispute。保留厂商 OpenSSH 回移修复证据；不按旧 banner 盲目重编译 SSH。
4. 完成 Scope Validation、Special Note Declaration、必要 Vulnerability Dispute、Final Approval。平台没有按钮时，请收单机构/PCI 平台/ASV 支持启用 attestation workflow，不通过重复改服务器代替审批。
5. 只有新 ASV 报告为 0 FAIL 且完成审阅/声明，最终 ASV 批准的 AoSC 可下载后，才能确认通过。

目前网站与扫描入口可供检查，已修复的措施保留。但因公网管理入口和范围仍有未确认事项，最终采用 **C**，不宣称满足完整复扫条件或 PCI 已通过。

参考：[Nginx 官方安全公告](https://nginx.org/en/security_advisories.html)、[官方包安装说明](https://nginx.org/en/linux_packages.html)、[支付脚本官方说明](https://developer.authorize.net/api/reference/features/acceptjs.html)。
