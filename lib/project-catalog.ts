import { projects } from './projects';

// The four stories in Projects also lead the catalog. Keep the original
// project array in place because its indices determine each planet's artwork.
export const highlights = [
  {
    slug: 'renewable-energy-api', chapter: 'demo', title: 'Sungrow API portal',
    tech: 'React · TypeScript',
    summary: 'I led frontend delivery for Europe. My debugger flags business errors even when the API returns HTTP 200.',
  },
  {
    slug: 'wordweave', chapter: 'overview', title: 'Weavie',
    tech: 'Chrome MV3 · Next.js · OpenAI',
    summary: 'I built a Chrome extension and a web reader that let learners choose how much English stays in a translation.',
  },
  {
    slug: 'sports-education', chapter: 'scaling', title: 'AI sports assessment',
    tech: 'WebSocket · Canvas',
    summary: 'When we scaled from 2 to 8 cameras, I helped fix video freezes by adjusting stream setup and cleanup.',
  },
  {
    slug: 'medical-curriculum', chapter: 'approach', title: '3D curriculum explorer',
    tech: 'React · Three.js',
    summary: 'I built a map of courses shared across majors. A backend engineer and I shipped it in about 6 weeks.',
  },
];

export const isHighlighted = (slug: string) => highlights.some(item => item.slug === slug);

const priority = [...highlights.map(item => item.slug), 'pfand-pause', 'mountain-chess', 'catch-that-train', 'discovery-map', 'isolarcloud'];
export const directory = [
  ...priority.map(slug => projects.find(project => project.slug === slug)!),
  ...projects.filter(project => !priority.includes(project.slug)),
];

// Short catalog copy stays separate from the full introductions and share previews.
export const cardCopy: Record<string, { en: string; de: string; zh: string }> = {
  'renewable-energy-api': {
    en: 'I led frontend delivery for Sungrow’s European API portal and built a debugger that distinguishes network failures from API errors.',
    de: 'Ich leitete den europäischen Frontend-Rollout für Sungrows API-Portal und entwickelte einen Debugger, der Netzwerkfehler von API-Fehlern unterscheidet.',
    zh: '我负责阳光电源 API 平台欧洲站的前端交付，开发了在线调试器，让接入方能区分网络故障和接口业务错误。',
  },
  wordweave: {
    en: 'I built a Chrome extension and a web app that let readers keep English phrases in a translation and save them with the original sentence.',
    de: 'Ich habe eine Chrome-Erweiterung und eine Web-App entwickelt, mit denen Lernende englische Wendungen im übersetzten Text lesen und mit dem Originalsatz speichern können.',
    zh: '我做了一款 Chrome 插件和一个语言学习网站。读者可以在译文中保留英语短语，连同原句一起收藏。',
  },
  'sports-education': {
    en: 'When we went from 2 to 8 camera feeds, the video sometimes froze. I helped fix it by changing how we started and released streams.',
    de: 'Beim Ausbau von 2 auf 8 Kameras fror das Bild ein. Ich half, das Problem zu lösen, indem ich den Start und die Freigabe der Videostreams überarbeitete.',
    zh: '体育测评系统从 2 路摄像头扩展到 8 路后，画面偶尔卡住。我调整了视频流初始化和资源释放逻辑，和团队一起解决了问题。',
  },
  'medical-curriculum': {
    en: 'A backend engineer and I launched the redesign in about 6 weeks. I built the React and Three.js interface for exploring courses shared across majors.',
    de: 'Zu zweit brachten wir die Neufassung in rund 6 Wochen online. Mit React und Three.js machte ich sichtbar, welche Studiengänge sich Kurse teilen.',
    zh: '我和一位后端工程师用约 6 周完成改版上线。我用 React 和 Three.js 把多个专业共用的课程做成可交互的三维关系图。',
  },
  'pfand-pause': {
    en: 'I used the game’s own TypeScript rules to verify that all 20 bottle puzzles could be solved with just seven slots.',
    de: 'Mit den TypeScript-Regeln des Spiels prüfte ich, ob sich alle 20 Flaschenrätsel mit nur sieben Ablageplätzen lösen lassen.',
    zh: '我用游戏本身的 TypeScript 规则逐关验证，确保 20 关瓶子消除谜题都能在 7 个槽位内解开。',
  },
  'mountain-chess': {
    en: 'For chess on hikes without a signal, I built an opponent that calculates moves on the phone using minimax and alpha-beta pruning.',
    de: 'Für Schachpartien auf Wanderungen ohne Empfang entwickelte ich einen Gegner, der seine Züge direkt auf dem Handy mit Minimax und Alpha-Beta-Suche berechnet.',
    zh: '为了在没信号的山里也能下棋，我用 Minimax 算法和 Alpha-Beta 剪枝，让电脑对手直接在手机上计算走法。',
  },
  'catch-that-train': {
    en: 'I made route forecasts and gameplay use the same clock, so walking, waiting and riding the metro cost the same time in both.',
    de: 'Für Routenprognose und Spiel nutze ich dieselbe Zeitberechnung. So dauern Fußwege, Wartezeiten und U-Bahn-Fahrten in beiden gleich lang.',
    zh: '我让路线预估和实际游玩共用一套计时规则，步行、等待和乘地铁的耗时在两处保持一致。',
  },
  'discovery-map': {
    en: 'I’m building a map of 500+ handpicked cafés and craft beer spots. The Next.js site and an embeddable SDK share the same venue data.',
    de: 'Ich entwickle eine Karte mit über 500 ausgewählten Cafés und Craftbier-Lokalen. Die Next.js-Seite und das SDK zum Einbetten nutzen dieselben Ortsdaten.',
    zh: '我正在做一张收录 500 多家精选咖啡馆和精酿酒吧的地图，让 Next.js 网站和可嵌入其他网站的 SDK 共用一套地点数据。',
  },
  isolarcloud: {
    en: 'For the European rollout, I adapted device settings to country-specific rules, firmware versions and the capabilities of each device.',
    de: 'Für den Start in Europa passte ich die Geräteeinstellungen an länderspezifische Regeln, die Firmwareversion und die Funktionen des jeweiligen Geräts an.',
    zh: '在 iSolarCloud 欧洲版迁移中，我根据各国规则、固件版本和设备能力，调整了用户可配置的设备参数。',
  },
  'low-code-platform': {
    en: 'I built form components that keep nested fields in sync with their parent’s values and configuration as users assemble pages.',
    de: 'Ich entwickelte Formularkomponenten, die beim Seitenaufbau die Werte und Einstellungen verschachtelter Felder mit dem übergeordneten Element abgleichen.',
    zh: '我为低代码编辑器开发了复合表单组件，让嵌套字段在页面搭建过程中与父组件的值和配置保持同步。',
  },
  'operations-monitoring': {
    en: 'In State Grid’s work order system, I cleared stale session data and explained to staff when a second login ended their session.',
    de: 'Im Auftragssystem von State Grid löschte ich veraltete Sitzungsdaten und informierte die Beschäftigten, wenn eine weitere Anmeldung ihre Sitzung beendet hatte.',
    zh: '在国家电网工单系统里，我处理了会话过期和重复登录，清理失效的前端状态，并向一线员工说明为何需要重新登录。',
  },
  'ronghe-pay': {
    en: 'Banks returned payment results in different formats. I mapped their fields to a common Vue interface and guarded against repeat submissions.',
    de: 'Jede Bank lieferte Zahlungsergebnisse in einem anderen Format. Ich ordnete die Felder einer gemeinsamen Vue-Oberfläche zu und blockierte das mehrfache Absenden.',
    zh: '各家银行的支付结果字段不统一。我在 Vue 前端适配这些差异，并为实时支付加入了防重复提交处理。',
  },
  'smart-city-dashboards': {
    en: 'One deployment still required Chrome 54. I rewrote the incompatible feature and kept the rest of the dashboard code shared across three regions.',
    de: 'Ein Standort setzte noch Chrome 54 ein. Ich schrieb die betroffene Funktion um, sodass drei Regionen den übrigen Dashboard-Code weiter gemeinsam nutzen konnten.',
    zh: '一个部署现场仍要求使用 Chrome 54。我重写了不兼容的功能，让无锡、海南和太原三地的大屏继续复用其余代码。',
  },
  'glp-sme-financing': {
    en: 'I built currency conversion and statement downloads for cross-border financing, handling exchange rates and local time zones in React.',
    de: 'Für internationale Finanzierungen entwickelte ich in React die Währungsumrechnung und den Download von Kontoauszügen und berücksichtigte Wechselkurse und Zeitzonen.',
    zh: '我为普洛斯跨境融资业务开发了汇率换算和对账单下载功能，在 React 前端处理不同市场的币种、汇率和时区。',
  },
  'running-mini-program': {
    en: 'When students lost signal during a run, the app saved their results on the phone. I worked on local storage and deferred uploads.',
    de: 'Bei Funklöchern während des Laufs blieben die Ergebnisse auf dem Handy. Ich arbeitete an der lokalen Speicherung und dem späteren Hochladen.',
    zh: '学生跑步途中断网时，成绩会先保存在手机上。我参与实现了本地存储和延迟上传，等网络恢复后再提交。',
  },
  'weibo-deleter': {
    en: 'I built a Chrome extension that deletes Weibo posts in batches, waiting for each hidden menu and confirmation dialog to appear.',
    de: 'Meine Chrome-Erweiterung löscht Weibo-Beiträge in Serie. Bei jedem Beitrag wartet sie, bis das Menü und dann die Bestätigung erscheinen.',
    zh: '我开发了批量删除微博的 Chrome 扩展。每条微博的操作菜单和确认框都要点击后才出现，扩展会按顺序等待并处理。',
  },
  'love-story-theater': {
    en: 'I built two Kotlin endpoints for DeepSeek. One asked follow-up questions based on the last answer. The other turned the conversation into a story.',
    de: 'Ich entwickelte zwei Kotlin-Endpunkte für DeepSeek. Einer erzeugte Rückfragen zur letzten Antwort, der andere machte aus dem Gespräch eine Geschichte.',
    zh: '我用 Kotlin 开发了两个调用 DeepSeek 的接口，一个根据上次回答生成追问，另一个把整段对话写成故事。',
  },
};
