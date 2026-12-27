/**
 * FlClash / Clash Party / Clash Verge Rev 全局省流覆写脚本
 * 功能：
 * 1. 自动正则识别订阅中所有 0.1x 低倍率节点，创建「⚡ 0.1x 省流自动」url-test 测速组
 * 2. 自动把高耗流策略组（YouTube、X/Twitter、Discord、Instagram、流媒体、兜底 Final 等）默认切到 0.1x 组
 * 3. 前置遥测/静态资源/更新域名分流到 0.1x 组，Steam/PyPI 依赖包走 DIRECT 直连
 */
function main(config, profileName) {
  config["proxy-groups"] = config["proxy-groups"] || [];
  config["rules"] = config["rules"] || [];
  const proxies = config["proxies"] || [];

  const LOW_RATE_GROUP_NAME = "⚡ 0.1x 省流自动";

  // 1. 查找所有名称包含 0.1x 的节点
  const lowRateNames = proxies
    .map(function (p) { return p && p.name; })
    .filter(function (name) { return typeof name === "string" && /0\.1x/i.test(name); });

  const hasLowRate = lowRateNames.length > 0;

  if (hasLowRate) {
    // 若已存在同名组则移除重建，避免重复
    config["proxy-groups"] = config["proxy-groups"].filter(function (g) {
      return g && g.name !== LOW_RATE_GROUP_NAME;
    });

    const lowRateGroup = {
      name: LOW_RATE_GROUP_NAME,
      type: "url-test",
      url: "http://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 50,
      proxies: lowRateNames
    };

    // 插到策略组最前面，方便在 UI 中查看和选择
    config["proxy-groups"].unshift(lowRateGroup);

    // 2. 将大流量/非延迟敏感策略组的默认首选切到「⚡ 0.1x 省流自动」
    const targetGroups = [
      "🎬 YouTube",
      "🐦 X (Twitter)",
      "📞 Discord",
      "📸 Instagram",
      "📺 Netflix",
      "📺 Disney",
      "🎵 Tiktok",
      "📲 Telegram",
      "📺 International-Media",
      "Final"
    ];

    config["proxy-groups"].forEach(function (group) {
      if (group && targetGroups.indexOf(group.name) !== -1 && Array.isArray(group.proxies)) {
        const rest = group.proxies.filter(function (name) {
          return name !== LOW_RATE_GROUP_NAME;
        });
        group.proxies = [LOW_RATE_GROUP_NAME].concat(rest);
      }
    });
  }

  // 3. 前置自定义规则（按从上到下顺序优先匹配）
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
