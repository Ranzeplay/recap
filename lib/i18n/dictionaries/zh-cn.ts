import type { AppDictionary } from "./en-us";

const dictionary: AppDictionary = {
  assets: {
    heading: "附件",
    viewAll: "查看全部",
    showLess: "收起",
    open: "在新标签页中打开",
  },
  musicPlayer: {
    play: "播放",
    pause: "暂停",
    seek: "播放进度",
    mute: "静音",
    unmute: "取消静音",
    open: "在网易云音乐中打开",
    unavailable: "暂时无法播放，请重试或在网易云音乐中打开。",
    directUnavailable: "暂时无法播放，请稍后重试。",
  },
  common: {
    brandShort: "Recap",
    brandFull: "Ranzeplay 的年度回顾",
    copyrightLabel: "采用 CC BY-SA 3.0 许可证",
  },
  navbar: {
    home: "首页",
    timeline: "时间线",
    collections: "合集",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    openMusic: "显示音乐控制",
    closeMusic: "关闭音乐控制",
    email: "发送邮件",
    language: "语言",
    theme: "主题",
    themeLight: "浅色",
    themeDark: "深色",
    themeSystem: "跟随系统",
  },
  home: {
    welcomeHeading: "欢迎来到",
    heroTitle: "Ranzeplay 的年度回顾",
  },
  collectionsPage: {
    title: "合集",
  },
  changelog: {
    title: "更新日志",
    description: "通过每一次提交，回顾 Ranzeplay 年度回顾网站的更新历程。",
    historyLabel: "提交历史",
    empty: "暂无提交记录。",
    loading: "正在加载…",
    loadOlder: "加载更早的提交",
    retry: "重试加载更早的提交",
    error: "无法加载更早的提交，请重试。",
    shownCount: "已显示 {count} 条提交。",
  },
  timelinePage: {
    title: "时间线",
  },
  yearPage: {
    remarkLabel: "编者按",
    articlesHeading: "文章",
    timelineHeading: "时间线",
  },
  articlePage: {
    descriptionLabel: "摘要",
    lastUpdatedPrefix: "最近更新",
    createdAtFormat: "YYYY年M月D日",
    updatedAtFormat: "YYYY年M月D日 HH:mm",
    nextArticleLabel: "继续阅读",
    nextYearLabel: "前往年度回顾",
    thankYou: "感谢阅读，我们明年见！",
  },
  toc: {
    readSuffix: "已读",
    timelineLabel: "时间线",
    backToTopLabel: "返回顶部",
  },
  timelineOverlay: {
    buttonLabel: "查看时间线",
    title: "时间穿梭",
    description: "快速定位不同事件。",
    close: "关闭",
    scrubberAriaLabel: "时间线滑轨",
  },
  footer: {
    mainSite: "主站",
    developmentBuild: "Dev",
    revisionLabel: "版本",
    changelog: "更新日志",
  },
  articleMetadata: {
    heading: "文章信息",
    title: "标题",
    description: "摘要",
    createdAt: "创建于",
    updatedAt: "更新于",
  },
  notFound: {
    message: "未找到页面",
  },
};

export default dictionary;
