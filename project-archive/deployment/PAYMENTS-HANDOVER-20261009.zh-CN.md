# 2026-10-09 支付部署交接

网站：https://ericmavora.com 。当前发布版本：`/srv/ericmavora/releases/20261009-payments-05`。

## 已上线的接入

按粘贴要求末尾的“自有结账容器”实现，采用 Authorize.net Accept.js 与服务器 createTransactionRequest，交易类型 authCaptureTransaction。ZEN 是提供该商户通道的业务方，本次通过所提供、已经验证的 Authorize.net 商户账户处理卡支付；没有调用未提供接口文档的 ZEN 直接 API。

顾客页面使用 Secure payment，不显示处理商名称或原始网关错误；浏览器开发者工具可以看到支付 SDK 的网络域名。卡资料从浏览器直接提交给支付服务，网站服务器仅接收一次性 opaque token。卡号、CVV 不写入 React 持久状态、localStorage、订单数据库或日志。

169 个产品、473 个规格均开放选购；按用户确认，将原来 71 个停用规格标记为有库存。价格由服务器根据商品和规格 ID 重算，不接受浏览器传入的金额；USD、税费 0、标准运费 $7.95、满 $75 免运费。保留原有浏览器本地登录功能。

服务端生成随机订单 ID 和唯一 20 字符商户参考号，结账会话 15 分钟到期。订单通过 HttpOnly、Secure、SameSite=Strict Cookie 绑定到当前浏览器。重复点击只能提交一次；网络超时后保留待核实状态，后台只查询交易，不自动重新扣款。

只有服务器交易详情查询核对交易号、商户参考号、金额和批准状态后，才确认订单。Webhook 验证签名后先持久化最小事件，再快速返回 200；独立定时服务查询交易详情、处理风控、撤销、退款及清算状态。退款金额与原交易关联，支持多次部分退款及退款清算追踪。确认后的订单状态通知发送到 support@ericmavora.com，由现有邮件路由转入 Gmail。

## 验证结果与收款阶段

| 阶段 | 本次结果 |
|---|---|
| 1. token 创建 | Hosted token 无收费诊断成功；正式自有表单的真实 Accept.js 卡令牌未测试，因为本次没有输入卡资料 |
| 2. 付款框加载 | 自有表单、Accept.js 和 AcceptCore.js 公网加载成功，SDK 请求均 200，无 iframe |
| 3. 交易被授权 | 未执行真实卡交易；响应码 1/2/3/4 的反馈使用本地浏览器模拟验证 |
| 4. capturedPendingSettlement | 未产生真实捕获交易；状态确认及重复付款保护已通过自动测试 |
| 5. settled | 未进行真实清算；后台查询、退款待清算/已清算及部分退款聚合逻辑已通过自动测试 |
| 6. 资金到账 | 未验证，不将 token、批准或清算状态视为银行资金到账证明 |

商户 authenticateTestRequest 和 getMerchantDetailsRequest 已通过：Live Mode（isTestMode=false），TSYS 处理商，USD，Visa、Mastercard、American Express、Discover；Public Client Key 与账户匹配。

本地和目标 Linux 环境的 17 项测试通过，包含本地账号、服务端计价、地址错误、幂等、超时、签名、事件去重、金额/参考号匹配、过期、退款清算和部分退款。生产构建及类型检查通过。浏览器检查覆盖商品加入购物车、结账到自有卡表单、手机布局及模拟反馈弹窗。延迟响应的竞态已加保护，状态查询不会把正在等待的付款回退成 ready。

公网 `/checkout` 与 `/api/health` 返回 200；有效签名 Webhook 200、无效签名 401；`/api/stripe/webhook` 返回 404，路由和依赖没有 Stripe。

真实网关 ping 已通过，Webhook 已启用：

`https://ericmavora.com/api/payments/webhook`

ID：`44d7edcb-370e-4dc3-b292-50dd3cf81404`。

订阅 authcapture.created、void.created、refund.created、fraud.held、fraud.approved、fraud.declined 六类事件。该账户的实际 HMAC 使用十六进制签名密钥的文本字节；已通过真实回调校准为 `AUTHORIZENET_WEBHOOK_KEY_ENCODING=hex-string`，摘要仍为 sha512= 加小写十六进制。默认二进制 hex 和明确配置的文本编码均有独立测试，不进行宽松签名绕过。

## 配置与维护

- 环境文件：`/etc/ericmavora/payments.env`，root 所有，600；由 systemd 加载。
- 数据目录：`/srv/ericmavora/data`，ericmavora 所有，700。
- 数据库：`orders.sqlite`，600；日志：`payment-events.ndjson`，600，均在发布目录外。
- 服务：`ericmavora.service`；后台：`ericmavora-payment-worker.timer` 与对应 oneshot service。
- Nginx：`/etc/nginx/conf.d/ericmavora.conf`；付款页动态渲染，nonce CSP，禁止缓存和 CDN 内容改写；仅许可所需支付 SDK 域名。
- 回滚备份：`/srv/ericmavora/backups/20261009-payments`，旧版本及各发布目录保留。回滚代码时保留数据库、日志、密钥和在途交易核查；不要删除 data。优先回滚至先前的支付版本，避免让已注册 Webhook 变成 404。

环境变量包括 AUTHORIZENET_API_LOGIN_ID、AUTHORIZENET_TRANSACTION_KEY、AUTHORIZENET_WEBHOOK_SIGNATURE_KEY、AUTHORIZENET_PUBLIC_CLIENT_KEY、AUTHORIZENET_WEBHOOK_KEY_ENCODING、PAYMENT_EVENT_LOG_PATH、PAYMENT_DATABASE_PATH、NEXT_PUBLIC_SITE_URL、ORDER_NOTIFICATION_EMAIL、BREVO_API_KEY、PAYMENTS_ENABLED。

Accept.js 必需的 API Login ID 与 Public Client Key 由公开配置端点提供；交易密钥、签名密钥和 Brevo Key 保留在服务器。前端资源扫描未发现这些私密值。

```sh
systemctl status ericmavora
systemctl status ericmavora-payment-worker.timer
journalctl -u ericmavora-payment-worker.service -n 30 --no-pager
/opt/ericmavora/runtime/current/bin/node --env-file=/etc/ericmavora/payments.env /etc/ericmavora/payment-admin.mjs list
/opt/ericmavora/runtime/current/bin/node --env-file=/etc/ericmavora/payments.env /etc/ericmavora/payment-admin.mjs transaction TRANSACTION_ID
```

后台服务是 oneshot，成功执行后 inactive/dead 是正常状态；timer 应保持 active。管理脚本仅输出必要交易状态、金额、reason、AVS/CVV 状态，不输出卡数据。

运行依赖审计为 0 个已知漏洞；完整安装中的 ESLint 工具链仍有 5 项开发依赖审计项，未执行会降级框架的强制修复。生产 standalone 服务和支付后台不使用这组开发工具。

按用户后续明确指示：使用现有 Signature Key，未轮换；22 端口保留现有来源规则。本次没有新增云安全组或主机防火墙规则，临时隔离验证服务已关闭。

## 商户后台仍需人工确认

本次没有 Merchant Interface 的交互登录，因此未核实未传递字段是否被设为 Required、card-not-present/e-commerce 权限、AFDS 具体规则及 ZEN 对 MID 的开通状态。请在商户后台确认这些条件；不同卡持续被发卡行拒绝时，按交易 reason、AVS/CVV 和风控状态联系 ZEN/处理商核查，不能仅凭接口连通认定资金到账。

此自有卡表单属于官方所述 SAQ A-EP 工作流；工程验证不等于 PCI 审计认证。

参考：[Accept.js 官方说明](https://developer.authorize.net/api/reference/features/acceptjs.html)、[Webhook 官方说明](https://developer.authorize.net/api/reference/features/webhooks.html)。
