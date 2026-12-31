# proxy-rules

自用的 **Shadowrocket（iOS 小火箭）** 与 **FlClash / Clash Party / Clash Verge Rev（Windows）** 自动省流分流配置。

> 不包含任何订阅地址、节点密码或隐私信息；通过正则自动匹配订阅中的 `0.1x` 低倍率节点，实现配置一次、长期自动省流。

---

## 一、iPhone 小火箭（Shadowrocket）

直接复制下面链接：

```text
https://raw.githubusercontent.com/mmmmermaid/proxy-rules/main/shadowrocket.conf
```

**导入步骤：**
1. 打开 Shadowrocket → 底部 **配置** → 右上角 **`+`** → 粘贴上方链接并下载。
2. 点击下载好的 `shadowrocket.conf` → 选择 **使用配置**。
3. 回到 **首页**，确认 **全局路由** 为 **「配置」**。
4. 建议在 **设置 → 订阅** 中开启 **「打开时更新」**。

**默认分流策略（兼顾速度、防风控与省流）：**
- **`DIRECT`（直连）**：苹果服务、微软服务、哔哩哔哩、Steam 下载域名（`steamstatic.com`、`steamcontent.com`）以及国内流量。
- **`日本节点`（高速专线，防风控）**：`AI`、`游戏平台`（含 `itch.io`）、`PayPal`、`Amazon`、`Global.list`、兜底 `FINAL`。
- **`低倍率省流`（`USA 0.1x` 专线，排除 `BitTorrent`）**：`YouTube`、`Twitter/X`、`Netflix`、`Disney+`、`Max`、`TikTok`、`Spotify`、`Telegram`、`Facebook`、`Discord`、`Instagram` 以及静默更新/遥测域名。
- **`优先自建省流`（`fallback`：优先首页本地自建节点 `PROXY`，失效自动切 `USA 0.1x`）**：`谷歌服务`、Google Photos / Drive 上传域名。

---

## 二、Windows（FlClash / Clash Party / Clash Verge Rev）

脚本地址：

```text
https://raw.githubusercontent.com/mmmmermaid/proxy-rules/main/flclash-override.js
```

**使用方法：**
- 在 FlClash / Clash Party / Clash Verge Rev 的配置覆写（脚本 / Global Script）中导入或粘贴 `flclash-override.js` 内容，保存并重新应用订阅即可。

**脚本效果：**
- 自动识别所有名称包含 `0.1x` 的节点并生成 `⚡ 0.1x 省流自动`（`url-test` 自动测速）。
- 自动筛选真实日本节点（排除香港及提示节点）生成 `🇯🇵 日本自动`（`url-test` 自动测速），并将 `🤖 AI Platform`、`🌐 Google`、`🔰 节点选择` 默认首选切到它，避免 AI / Google 误切香港节点。
- 将 `🎬 YouTube`、`🐦 X (Twitter)`、`📞 Discord`、`📸 Instagram`、`📺 Netflix`、`📺 Disney`、`🎵 Tiktok`、`📲 Telegram`、`📺 International-Media`、`Final` 的默认首选切到 `⚡ 0.1x 省流自动`。
- 前置分流高耗流更新/遥测/镜像域名到 `⚡ 0.1x 省流自动`：`play.googleapis.com`、`storage.googleapis.com`、`clients2.googleusercontent.com`、`edgedl.me.gvt1.com`、`persistent.oaistatic.com`、`releases.ubuntu.com`。
- 前置直连：`steamstatic.com`、`steamcontent.com`、`pypi.org`、`pythonhosted.org`。

---

## 三、Windows / Linux / macOS（v2rayN）

规则集地址：

```text
https://raw.githubusercontent.com/mmmmermaid/proxy-rules/main/v2rayn-routing.json
```

**导入步骤：**
1. 打开 v2rayN → **设置 → 路由设置** → **添加**（新建一条路由方案，例如「省流分流」）。
2. 点击 **导入规则** → 选择 **从剪贴板导入规则** 或 **导入规则 URL**，填入上方链接（或复制文件内容）。
3. 保存后，将该路由设为 **活动路由**。

> **说明**：v2rayN 的标准路由出站标签只有 `proxy` / `direct` / `block`，不像 Clash / Shadowrocket 那样支持按正则同时把 `0.1x` 与 `1.0x` 拆分成多组自动分流。本规则已做好广告拦截、Steam / PyPI / 苹果 / 微软国内 CDN / B站 / 大陆直连（含可按需开启的 `play.googleapis.com` 遥测拦截）；在 v2rayN 中看视频或下载大文件时，手动选一个 `0.1x` 或自建节点即可。
