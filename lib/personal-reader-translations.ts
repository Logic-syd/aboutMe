import { projects } from './projects';

const map = projects.find(project => project.slug === 'discovery-map')!;
const weibo = projects.find(project => project.slug === 'weibo-deleter')!;
const theater = projects.find(project => project.slug === 'love-story-theater')!;

export const personalReaderTranslations: Record<string, { de: string; zh: string }> = {
  'Discovery map': { de: 'Entdeckerkarte', zh: '探索地图' },
  'Independent product': { de: 'Eigenes Produkt', zh: '独立产品' },
  [map.shortTitle]: { de: 'Meine Karte für Kaffee und Craftbier', zh: '我的咖啡与精酿地图' },
  [map.category]: { de: 'Eigenes Produkt · Fullstack', zh: '独立产品 · 全栈开发' },
  'In development · Not released': { de: 'In Entwicklung · Noch nicht veröffentlicht', zh: '开发中 · 尚未发布' },
  'Places for a personal discovery map': { de: 'Meine Lieblingsorte auf einer Karte', zh: '把喜欢的店放到一张地图上' },
  'Venue data, access rules and embedding': { de: 'Ortsdaten, Zugriff und Einbettung', zh: '地点数据、访问权限与地图嵌入' },
  [map.problem]: {
    de: 'Je mehr Lieblingsorte ich sammle, desto schwerer fällt es mir, den Überblick zu behalten. Ich brauche einheitliche Ortsdaten und eine Karte, auf der man stöbern kann. Die Karte soll sich auch in andere Websites einbetten lassen.',
    zh: '喜欢的店越攒越多，翻找起来也越来越费劲。我想用统一的格式整理这些地点，做一张能随意探索的地图，还能把它嵌到其他网站里。',
  },
  [map.responsibilities[0]]: {
    de: 'Ich entwickle die Oberfläche mit React und Next.js und das Backend mit Node.js und Express.',
    zh: '独立开发全栈应用，用 React 和 Next.js 搭建前端，用 Node.js 和 Express 开发后端。',
  },
  [map.responsibilities[1]]: {
    de: 'Ich wähle Orte aus, importiere die Daten über Supabase in PostgreSQL und lege Zugriffsregeln fest.',
    zh: '筛选和整理地点，通过 Supabase 将数据导入 PostgreSQL，并设置访问策略。',
  },
  [map.responsibilities[2]]: {
    de: 'Ich entwickle die eigenständige Karte und eine erste Version des Web-SDKs zum Einbetten.',
    zh: '开发独立地图应用和供其他网站嵌入地图的首版 Web SDK。',
  },
  'Give venue data a shared structure': { de: 'Einheitliche Ortsdaten', zh: '统一地点数据格式' },
  [map.decisions[0].text]: {
    de: 'Die Ortsdaten gelangen über Supabase in PostgreSQL. Im Backend lege ich die Datenstruktur und die Zugriffsregeln fest. So kann die Karte auch bei wachsender Sammlung alle Orte einheitlich abfragen.',
    zh: '地点数据经由 Supabase 导入 PostgreSQL。我在后端统一数据结构、设置访问策略，这样即使收录的店越来越多，地图也能按同一套规则查询。',
  },
  'Combine server rendering and map interaction': { de: 'Server und interaktive Karte', zh: '服务端渲染与地图交互' },
  [map.decisions[1].text]: {
    de: 'Next.js rendert die Seiten auf dem Server. React übernimmt die Interaktion mit der Karte im Browser. Beide Aufgaben gehören zur selben Web-App.',
    zh: '同一个网页应用里，Next.js 在服务端渲染页面，React 在浏览器里处理地图交互。',
  },
  'Support a host website': { de: 'Karte einbetten', zh: '嵌入其他网站' },
  [map.decisions[2].text]: {
    de: 'Mit dem ersten Web-SDK lassen sich Funktionen der Coffee Map auch in andere Websites einbinden. Ich entwickle diese Schnittstelle parallel zur eigenständigen App weiter.',
    zh: '通过首版 Web SDK，其他网站也可以嵌入 Coffee Map 的功能。目前我仍在同步开发这套接口和独立地图应用。',
  },
  'Curated places': { de: 'Ausgewählte Orte', zh: '精选地点' },
  'Map discovery': { de: 'Karte erkunden', zh: '地图探索' },

  [weibo.shortTitle]: { de: 'Browsererweiterung zum Löschen mehrerer Weibo-Beiträge', zh: '批量删除微博的浏览器扩展' },
  [weibo.category]: { de: 'Eigenes Tool · Browsererweiterung', zh: '个人工具 · 浏览器扩展' },
  'Repeated deletions through Weibo menus': { de: 'Für jeden Beitrag dieselben Klicks', zh: '每删一条微博，都要点好几次菜单' },
  'DOM selectors and menu timing': { de: 'DOM-Selektoren und der richtige Klickmoment', zh: 'DOM 选择器与菜单出现的时机' },
  [weibo.problem]: {
    de: 'Um einen Beitrag zu löschen, musste man sich mit etwa vier Klicks durch Untermenüs und Bestätigungen arbeiten. Manche Schaltflächen erschienen erst nach einem Klick. Nach Änderungen an der Weibo-Oberfläche waren sie oft schwer wiederzufinden.',
    zh: '删除一条微博，要在多层菜单和确认框里点大约四次。有些按钮要等上一步点完才会出现，微博页面改版后，扩展也很难稳定找到它们。',
  },
  [weibo.responsibilities[0]]: {
    de: 'Mit React und Vite entwickelte ich das Popup zur Beitragsauswahl und Fortschrittsanzeige.',
    zh: '用 React 和 Vite 开发扩展弹窗，供用户选择微博、查看处理进度。',
  },
  [weibo.responsibilities[1]]: {
    de: 'Ich verband das Popup per Nachrichten mit dem Content-Script, das die ausgewählten Beiträge über das DOM nacheinander bearbeitet.',
    zh: '实现弹窗与内容脚本之间的消息通信，由内容脚本操作 DOM，逐条处理选中的微博。',
  },
  [weibo.responsibilities[2]]: {
    de: 'Bei Änderungen am Seitenaufbau passte ich die Suche nach Aktionen in Untermenüs und nach Bestätigungsschaltflächen an.',
    zh: '随微博页面结构的变化，调整查找多层菜单选项和确认按钮的方式。',
  },
  'Follow the page interaction step by step': { de: 'Schritt für Schritt', zh: '按页面交互顺序执行' },
  [weibo.decisions[0].text]: {
    de: 'Das Content-Script öffnet das Menü jedes Beitrags, sucht die Löschoption und bestätigt den Vorgang. Nach jedem Schritt wartet es kurz, bis die Seite reagiert.',
    zh: '内容脚本逐条打开微博菜单，找到删除选项，再确认删除。每一步之间都稍作等待，给页面留出响应时间。',
  },
  'Expect the interface to change': { de: 'Mit Änderungen rechnen', zh: '适应页面变化' },
  [weibo.decisions[1].text]: {
    de: 'Am schwierigsten war es, Schaltflächen zu finden, die erst nach einem vorherigen Klick erschienen. Bei jeder Umgestaltung der Weibo-Seite musste ich die DOM-Selektoren und die Menühierarchie erneut prüfen.',
    zh: '最难定位的是点完上一步才出现的按钮。微博每次改版，我都需要重新核对 DOM 选择器和菜单层级，调整自动化流程。',
  },
  'Select posts': { de: 'Beiträge wählen', zh: '选择微博' },
  'Menu + confirmation': { de: 'Menü und Bestätigung', zh: '打开菜单并确认' },
  'Batch progress': { de: 'Fortschritt', zh: '批量处理进度' },

  [theater.shortTitle]: { de: 'Eine KI-Erzählapp für einen Freund', zh: '为朋友做的 AI 故事应用' },
  [theater.category]: { de: 'Eigenes Projekt · Fullstack-App für KI-Geschichten', zh: '个人项目 · AI 故事生成应用全栈开发' },
  'Offline · No longer maintained': { de: 'Offline · Wartung eingestellt', zh: '已下线 · 停止维护' },
  'A story for a friend after a breakup': { de: 'Eine Geschichte für einen Freund nach einer Trennung', zh: '给刚分手的朋友写一个故事' },
  'Next.js conversation and Kotlin APIs': { de: 'Chat mit Next.js und APIs mit Kotlin', zh: 'Next.js 对话界面与 Kotlin 接口' },
  'Offline and no longer maintained': { de: 'Dienst und Wartung eingestellt', zh: '已下线并停止维护' },
  [theater.problem]: {
    de: 'Bevor die App eine längere Geschichte schreiben konnte, brauchte sie nach und nach Einzelheiten über die Beziehung. Der Chat musste Antworten sammeln, durch mehrere Fragerunden führen und die gewählte Sprache an die KI weitergeben.',
    zh: '生成长篇故事前，应用需要在聊天中慢慢了解这段感情。它要记住之前的回答，分阶段提问，并把用户选择的语言一并传给 AI。',
  },
  [theater.responsibilities[0]]: {
    de: 'Mit Next.js, React, TypeScript und Material UI baute ich den Chat mit Nachrichtenverlauf, Tippanzeige und Ladeanzeige für die Geschichte.',
    zh: '用 Next.js、React、TypeScript 和 Material UI 开发对话界面，展示消息历史、输入提示和故事生成时的加载状态。',
  },
  [theater.responsibilities[1]]: {
    de: 'Ich entwickelte eine separate JSON-API mit Kotlin und Ktor und band DeepSeek an.',
    zh: '用 Kotlin 和 Ktor 独立搭建 JSON API，接入 DeepSeek。',
  },
  [theater.responsibilities[2]]: {
    de: 'Ich schrieb Prompts für den Dialog und die Geschichte sowie Inhalte auf Englisch, Chinesisch und Deutsch.',
    zh: '编写对话和故事生成提示词，提供英文、中文和德文内容。',
  },
  'Separate the interface from model calls': { de: 'Chat und Modellzugriff', zh: '分离对话界面与模型调用' },
  [theater.decisions[0].text]: {
    de: 'Der Next.js-Client führte durch das Gespräch und schickte Anfragen per Axios an eine konfigurierbare Backend-URL. Ein eigener Dienst mit Kotlin und Ktor nahm die JSON-Daten entgegen, erstellte die Prompts und rief DeepSeek auf. So liefen Chat und Modellanbindung in getrennten Anwendungen.',
    zh: 'Next.js 客户端负责对话，通过 Axios 向可配置的后端地址发送请求。独立的 Kotlin / Ktor 服务接收 JSON 数据、组装提示词，再调用 DeepSeek。对话界面和模型调用分别运行在两个应用里。',
  },
  'Guide a conversation in stages': { de: 'Fragen in Etappen', zh: '分阶段提问' },
  [theater.decisions[1].text]: {
    de: 'Das Frontend behielt Gesprächsphase, bisherige Antworten und offene Fragen im Blick. Auf zufällig ausgewählte Fragen folgte eine Rückfrage der KI zum Gesprächsverlauf. Zum Schluss fragte die App nach dem aktuellen Beziehungsproblem und forderte die Geschichte an.',
    zh: '前端记录对话阶段、已有回答和剩余问题。先从题库中随机抽取问题，再让 AI 结合上下文追问。最后询问用户目前的感情困扰，请模型生成故事。',
  },
  'Two API paths, two different tasks': { de: 'Zwei API-Endpunkte', zh: '追问和写故事各用一个接口' },
  [theater.decisions[2].text]: {
    de: 'Ein Endpunkt formulierte aus der letzten Antwort und einem gewählten Thema eine Rückfrage. Ein zweiter schrieb aus den gesammelten Details eine längere Geschichte. Das Backend definierte die Anfragemodelle und gab beide Ergebnisse im selben Format an den Chat zurück.',
    zh: '一个接口根据上一条回答和选定的话题生成追问，另一个根据收集到的感情细节生成长篇故事。后端定义请求模型，两个接口用统一的响应格式把结果返回给聊天界面。',
  },
  'Carry language through the full flow': { de: 'Eine Sprache für den ganzen Dialog', zh: '让对话和故事沿用同一种语言' },
  [theater.decisions[3].text]: {
    de: 'Ein eigenes Modul enthielt die Fragen und Oberflächentexte auf Englisch, Chinesisch und Deutsch. Jede Anfrage übermittelte die Sprachwahl. So konnte das Backend das Modell anweisen, auch die Rückfrage oder Geschichte in dieser Sprache zu schreiben.',
    zh: '题库和界面提示的英、中、德三语文案放在独立模块中。每次请求都携带用户选择的语言，后端再通过提示词让模型用同一种语言追问或写故事。',
  },
  [theater.delivery!]: {
    de: 'Der Dienst ist offline und wird nicht mehr gewartet. Der Code für Frontend und Backend ist weiterhin getrennt im öffentlichen Repository verfügbar.',
    zh: '服务已经下线，后续不再维护。公开仓库里仍保留着独立的前端和后端代码。',
  },
  'Guided Next.js conversation': { de: 'Geführter Chat mit Next.js', zh: 'Next.js 引导式对话' },
  'Kotlin / Ktor JSON API': { de: 'JSON-API mit Kotlin und Ktor', zh: 'Kotlin / Ktor JSON 接口' },
  'DeepSeek-generated story': { de: 'Geschichte von DeepSeek', zh: 'DeepSeek 生成故事' },
};
