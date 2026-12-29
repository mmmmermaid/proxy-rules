/**
 * FlClash / Clash Party / Clash Verge Rev 全局省流覆写脚本
 * 功能：
 * 1. 自动正则识别订阅中所有 0.1x 低倍率节点，创建「⚡ 0.1x 省流自动」url-test 测速组
 * 2. 自动筛选真实日本节点（排除香港及提示节点），创建「🇯🇵 日本自动」url-test 测速组，避免 AI/Google 误切香港
 * 3. 自动把高耗流策略组（YouTube、X/Twitter、Discord、Instagram、流媒体、兜底 Final 等）默认切到 0.1x 组
 * 4. 自动把「🤖 AI Platform」「🌐 Google」「🔰 节点选择」默认切到「🇯🇵 日本自动」
 * 5. 前置遥测/静态资源/更新域名分流到 0.1x 组，Steam/PyPI 依赖包走 DIRECT 直连
 */
function main(config, profileName) {
  config["proxy-groups"] = config["proxy-groups"] || [];
  config["rules"] = config["rules"] || [];
  const proxies = config["proxies"] || [];

  const LOW_RATE_GROUP_NAME = "⚡ 0.1x 省流自动";
  const JP_AUTO_GROUP_NAME = "🇯🇵 日本自动";

  // 1. 查找所有名称包含 0.1x 的节点（排除 BitTorrent 专用节点）
  const lowRateNames = proxies
    .map(function (p) { return p && p.name; })
    .filter(function (name) {
      return typeof name === "string" && /0\.1x/i.test(name) && !/BitTorrent/i.test(name);
    });

  const hasLowRate = lowRateNames.length > 0;

  // 2. 查找所有真实日本节点（排除超时/更新/订阅等提示节点及 0.1x 节点）
  const jpNames = proxies
    .map(function (p) { return p && p.name; })
    .filter(function (name) {
      return typeof name === "string" &&
        /(🇯🇵|Japan|日本)/i.test(name) &&
        !/(超时|更新|订阅|0\.1x|剩余|到期|官网)/i.test(name);
    });

  const hasJp = jpNames.length > 0;

  // 先移除可能存在的同名自定义组，避免重复
  config["proxy-groups"] = config["proxy-groups"].filter(function (g) {
    return g && g.name !== LOW_RATE_GROUP_NAME && g.name !== JP_AUTO_GROUP_NAME;
  });

  // 按顺序将自定义自动测速组插到最前面（0.1x 在前，🇯🇵 日本自动紧随其后）
  const customAutoGroups = [];

  if (hasLowRate) {
    customAutoGroups.push({
      name: LOW_RATE_GROUP_NAME,
      type: "url-test",
      url: "http://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 50,
      proxies: lowRateNames
    });
  }

  if (hasJp) {
    customAutoGroups.push({
      name: JP_AUTO_GROUP_NAME,
      type: "url-test",
      url: "http://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 50,
      proxies: jpNames
    });
  }

  if (customAutoGroups.length > 0) {
    config["proxy-groups"] = customAutoGroups.concat(config["proxy-groups"]);
  }

  // 3. 将大流量/非延迟敏感策略组的默认首选切到「⚡ 0.1x 省流自动」
  if (hasLowRate) {
    const lowRateTargetGroups = [
      "🎬 YouTube",
      "📞 Discord",
      "📸 Instagram",
      "📺 Netflix",
      "📺 Disney",
      "🎵 Tiktok",
      "📲 Telegram",
      "📺 International-Media"
    ];

    config["proxy-groups"].forEach(function (group) {
      if (group && lowRateTargetGroups.indexOf(group.name) !== -1 && Array.isArray(group.proxies)) {
        const rest = group.proxies.filter(function (name) {
          return name !== LOW_RATE_GROUP_NAME;
        });
        group.proxies = [LOW_RATE_GROUP_NAME].concat(rest);
      }
    });
  }

  // 4. 将 AI / Google / 节点选择默认首选切到「🇯🇵 日本自动」
  if (hasJp) {
    const jpTargetGroups = [
      "🤖 AI Platform",
      "🌐 Google",
      "🔰 节点选择",
      "🐦 X (Twitter)",
      "Final"
    ];

    config["proxy-groups"].forEach(function (group) {
      if (group && jpTargetGroups.indexOf(group.name) !== -1 && Array.isArray(group.proxies)) {
        const rest = group.proxies.filter(function (name) {
          return name !== JP_AUTO_GROUP_NAME;
        });
        group.proxies = [JP_AUTO_GROUP_NAME].concat(rest);
      }
    });
  }

  // 5. 前置自定义规则（按从上到下顺序优先匹配）
  const customRules = [];

  if (hasLowRate) {
    customRules.push(
      "DOMAIN,play.googleapis.com," + LOW_RATE_GROUP_NAME,
      "DOMAIN,storage.googleapis.com," + LOW_RATE_GROUP_NAME,
      "DOMAIN,clients2.googleusercontent.com," + LOW_RATE_GROUP_NAME,
      "DOMAIN,edgedl.me.gvt1.com," + LOW_RATE_GROUP_NAME,
      "DOMAIN,persistent.oaistatic.com," + LOW_RATE_GROUP_NAME,
      "DOMAIN,releases.ubuntu.com," + LOW_RATE_GROUP_NAME
    );
  }

  customRules.push(
    "DOMAIN-SUFFIX,steamstatic.com,DIRECT",
    "DOMAIN-SUFFIX,steamcontent.com,DIRECT",
    "DOMAIN-SUFFIX,pypi.org,DIRECT",
    "DOMAIN-SUFFIX,pythonhosted.org,DIRECT"
  );

  // 去重后置顶合并
  const existingSet = {};
  customRules.forEach(function (r) { existingSet[r] = true; });
  const remainingRules = config["rules"].filter(function (r) { return !existingSet[r]; });
  config["rules"] = customRules.concat(remainingRules);

  return config;
}
