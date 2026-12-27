import { placeStories } from './place-stories';
import { experiences } from './experience';
import { projects } from './projects';
import { operationsCaseTranslations } from './operations-case-translations';
import { smartCityCaseTranslations } from './smart-city-case-translations';

// A short navigation label, distinct from the Work project category.
export const experienceNavigationShortLabel = { en: 'Work', de: 'Beruf', zh: '经历' };

// Homepage copy only. Product names, company names and technology names retain their public spelling.
export const translations: Record<string, { de: string; zh: string }> = {
  'Navigation menu': { de: 'Navigationsmenü', zh: '导航菜单' },
  'The Manifest V3 Chrome extension keeps English terms in Chinese sentences. The Next.js reader shows three levels generated with OpenAI and checked with Zod, retaining “cache”, then “browser cache”, then “Clear browser cache”.': {
    de: 'Die Chrome-Erweiterung mit Manifest V3 lässt englische Begriffe im chinesischen Text stehen. Die drei Lesestufen in der Next.js-App werden mit OpenAI erstellt und mit Zod geprüft. Sie behalten erst „cache“, dann „browser cache“ und schließlich „Clear browser cache“ bei.',
    zh: '基于 Manifest V3 的 Chrome 插件在中文译文里保留英文词语。Next.js 网站用 OpenAI 生成、用 Zod 校验三档读本，同一句话从“清除浏览器 cache”变为“清除 browser cache”，再到“Clear browser cache”。',
  },
  'A Node.js and Express backend serves 500+ venues from PostgreSQL to a server-rendered Next.js map and an embeddable web SDK.': {
    de: 'Das Backend mit Node.js und Express liefert Daten zu über 500 Orten aus PostgreSQL an eine serverseitig gerenderte Next.js-Karte und ein einbettbares Web-SDK.',
    zh: 'Node.js 和 Express 后端从 PostgreSQL 读取 500 多家店铺的数据，供 Next.js 服务端渲染的地图和可嵌入其他网站的 Web SDK 共用。',
  },
  'A financing platform with currency conversion and downloadable account statements.': { de: 'Eine Finanzierungsplattform mit Währungsumrechnung und herunterladbaren Kontoauszügen.', zh: '融资平台中的汇率换算与对账单下载界面。' },
  'Built currency-conversion interfaces and reconciliation-statement downloads.': { de: 'Ich entwickelte Oberflächen für Währungsumrechnung und den Download von Abstimmungsberichten.', zh: '开发汇率换算界面及对账单下载功能。' },
  'Currency conversion': { de: 'Währungsumrechnung', zh: '汇率换算' },
  'Reconciliation-statement downloads': { de: 'Download von Abstimmungsberichten', zh: '对账单下载' },
  ...operationsCaseTranslations,
  ...smartCityCaseTranslations,
  'Illustrative workflow': { de: 'Schematischer Ablauf', zh: '系统流程示意' },
  'On the left, a student follows camera exercises on a phone. On the right, a runner records a route on a phone.': { de: 'Links trainiert ein Schüler mit Kameraübungen auf dem Smartphone. Rechts zeichnet ein Läufer seine Strecke auf dem Smartphone auf.', zh: '左侧用手机摄像头进行跟练，右侧使用手机记录跑步路线。' },
  'A large demonstration screen shows a three-dimensional sphere connecting courses and knowledge points.': { de: 'Ein großer Präsentationsbildschirm zeigt eine dreidimensionale Kugel, die Kurse und Wissenspunkte verbindet.', zh: '大屏展示课程与知识点相连的三维球形关系图。' },
  'Shared UI components connect many business modules in a large enterprise system, alongside a circular work-order workflow.': { de: 'Gemeinsame UI-Komponenten verbinden viele Geschäftsmodule eines großen Unternehmenssystems, daneben ein geschlossener Arbeitsauftragskreislauf.', zh: '共享组件连接大型系统的多个业务模块，旁边用环形流程展示工单闭环。' },
  'Ronghe Pay sits between more than ten insurers and dozens of banks, connecting collections and payouts.': { de: 'Ronghe Pay verbindet mehr als zehn Versicherer mit Dutzenden Banken für Einzüge und Auszahlungen.', zh: '融合付连接十几家保险公司和几十家银行，支持收款与付款。' },
  'Operators work in front of a large smart-city display showing a regional map, route tracking and dashboard charts.': { de: 'Mitarbeitende arbeiten vor einer großen Smart-City-Anzeige mit regionaler Karte, Routenverfolgung und Diagrammen.', zh: '工作人员在智慧城市大屏前工作，屏幕展示区域地图、路线追踪和数据图表。' },
  'Home solar and storage devices connect to the API platform, which developers and applications call to access device data.': { de: 'Solaranlagen und Speicher zu Hause sind mit der API-Plattform verbunden. Entwickler und Anwendungen rufen darüber Gerätedaten ab.', zh: '用户家中的光伏和储能设备连接 API 平台，开发者和应用通过调用平台获取设备数据。' },
  'Reusable components are dragged into a page builder to generate an application.': { de: 'Wiederverwendbare Komponenten werden in einen Seiteneditor gezogen, um eine Anwendung zu erstellen.', zh: '将可复用组件拖入页面编辑器，搭建页面并生成应用。' },
  'A camera captures an athlete; backend AI analyzes movement and returns individual scores to the screen.': { de: 'Eine Kamera erfasst die Bewegung; die KI im Backend analysiert sie und liefert individuelle Ergebnisse auf dem Bildschirm.', zh: '摄像头采集运动画面，后端 AI 分析动作，并在屏幕上展示个人成绩。' },
  'Play the demo': { de: 'Demo ausprobieren', zh: '体验演示' },
  'Follow the data': { de: 'Den Daten folgen', zh: '查看数据流程' },
  'Explore the migration': { de: 'Zur React-Migration', zh: '查看迁移过程' },
  'China’s high-school entrance PE exams.': { de: 'Sportprüfungen für den Schulzugang in China.', zh: '中国的中考体育测试。' },
  'In this project': { de: 'In diesem Projekt', zh: '项目内容' },
  'Try API debugging': { de: 'API-Debugger ausprobieren', zh: '体验 API 调试' },
  'My frontend work': { de: 'Meine Frontend-Arbeit', zh: '我的前端工作' },
  'Open standalone page': { de: 'Als eigene Seite öffnen', zh: '打开独立页面' },
  'Home': { de: 'Start', zh: '首页' },
  'Browse projects': { de: 'Projekte ansehen', zh: '浏览项目' },
  'Each planet is a project. Its moons show the technologies I used.': { de: 'Jeder Planet steht für ein Projekt. Seine Monde zeigen, welche Technologien ich verwendet habe.', zh: '每颗行星代表一个项目，周围的卫星展示我用到的技术。' },
  'Explore project': { de: 'Projekt entdecken', zh: '查看项目' },
  'Explore the collection': { de: 'Die Projekte entdecken', zh: '探索这些项目' },
  'Filter projects': { de: 'Projekte filtern', zh: '筛选项目' },
  'Reading': { de: 'Geöffnet', zh: '正在查看' },
  'Project workflow': { de: 'Projektablauf', zh: '项目流程' },
  'Used by schools': { de: 'An Schulen eingesetzt', zh: '已在学校使用' },
  'Public source': { de: 'Quellcode öffentlich einsehbar', zh: '源码可公开查看' },
  'Chrome extension 2.0.0': { de: 'Chrome-Erweiterung 2.0.0', zh: 'Chrome 插件 2.0.0' },
  'In development': { de: 'In Entwicklung', zh: '开发中' },
  'Something in common?': { de: 'Etwas gemeinsam?', zh: '发现共同的兴趣了吗？' },
  'Close project': { de: 'Projekt schließen', zh: '收起项目' },
  'Open project': { de: 'Projekt öffnen', zh: '打开项目' },
  'Chrome Web Store': { de: 'Chrome Web Store', zh: 'Chrome 网上应用店' },
  'Full case study': { de: 'Ausführliche Fallstudie', zh: '完整项目详情' },
  'Project details': { de: 'Projektdetails', zh: '项目详情' },
  'Screenshots': { de: 'Screenshots', zh: '产品截图' },
  'Interactive demo': { de: 'Interaktive Demo', zh: '交互演示' },
  'Engineering notes': { de: 'Technische Einblicke', zh: '技术思路' },
  'The idea': { de: 'Die Idee', zh: '项目的出发点' },
  'My part': { de: 'Mein Beitrag', zh: '我负责的部分' },
  'Inside the project': { de: 'Einblick ins Projekt', zh: '看看项目里面' },
  'Try the interaction': { de: 'Interaktion ausprobieren', zh: '试试交互' },
  'Behind the interface': { de: 'Hinter der Oberfläche', zh: '界面背后的实现' },
  'Projects': { de: 'Projekte', zh: '项目' },
  'About': { de: 'Über mich', zh: '关于我' },
  'Contact': { de: 'Kontakt', zh: '联系我' },
  'Connect': { de: 'Austausch', zh: '聊聊' },
  'Let’s connect': { de: 'Lass uns reden', zh: '来聊聊吧' },
  'Skills': { de: 'Kenntnisse', zh: '技能' },
  'Life': { de: 'Leben', zh: '生活' },
  'About me': { de: 'Über mich', zh: '关于我' },
  'Based in Munich, Germany. Open to relocate.': { de: 'In München. Offen für einen Umzug.', zh: '现居德国慕尼黑，可以搬迁。' },
  'Frontend engineering': { de: 'Frontend-Entwicklung', zh: '前端开发' },
  'Full-stack projects & AI': { de: 'Fullstack-Projekte & KI', zh: '全栈项目与 AI' },
  'API platform lead': { de: 'API-Plattformleitung', zh: 'API 平台负责人' },
  'Renewable energy': { de: 'Erneuerbare Energien', zh: '可再生能源' },
  'Building Weavie': { de: 'Ich entwickle Weavie', zh: '正在开发 Weavie' },
  'AI language learning': { de: 'Sprachenlernen mit KI', zh: 'AI 语言学习' },
  'AI applications': { de: 'KI-Anwendungen', zh: 'AI 应用' },
  'Hiking & chess': { de: 'Wandern & Schach', zh: '徒步与国际象棋' },
  'Full-stack projects': { de: 'Fullstack-Projekte', zh: '全栈项目' },
  'Browser extensions': { de: 'Browser-Erweiterungen', zh: '浏览器扩展' },
  'Three.js & maps': { de: 'Three.js & Karten', zh: 'Three.js 与地图' },
  'Real-time interfaces': { de: 'Echtzeit-Oberflächen', zh: '实时交互界面' },
  'Games for hiking breaks': { de: 'Spiele für Wanderpausen', zh: '徒步休息时的小游戏' },
  'Portrait keywords': { de: 'Stichworte zu mir', zh: '关于我的关键词' },
  'Pause portrait animations': { de: 'Porträtanimationen pausieren', zh: '暂停首屏动画' },
  'Resume portrait animations': { de: 'Porträtanimationen fortsetzen', zh: '继续首屏动画' },
  'Frontend Engineer': { de: 'Frontend-Entwicklerin', zh: '前端工程师' },
  'Download CV (PDF, English)': { de: 'Lebenslauf herunterladen (PDF, Englisch)', zh: '下载英文简历（PDF）' },
  'CV (PDF)': { de: 'Lebenslauf (PDF)', zh: '英文简历（PDF）' },
  'WebGL particle portrait': { de: 'WebGL-Partikelporträt', zh: 'WebGL 粒子肖像' },
  'Particle portrait': { de: 'Partikelporträt', zh: '粒子肖像' },
  'Show photo': { de: 'Zum Foto', zh: '返回照片' },
  'particles': { de: 'Partikel', zh: '个粒子' },
  'Move the pointer, tap the portrait or use the arrow keys to scatter the particles.': { de: 'Bewege die Maus, tippe auf das Porträt oder nutze die Pfeiltasten, um die Partikel zu verstreuen.', zh: '移动鼠标、轻触肖像或按方向键，都能让粒子散开。' },
  'Senior Frontend Engineer': { de: 'Senior Frontend-Entwicklerin', zh: '高级前端工程师' },
  'School of Software': { de: 'Fakultät für Softwaretechnik', zh: '软件学院' },
  'Jilin University': { de: 'Jilin-Universität', zh: '吉林大学' },
  'View projects': { de: 'Projekte ansehen', zh: '查看项目' },
  'Email me': { de: 'E-Mail schreiben', zh: '给我发邮件' },
  'Beside the water': { de: 'Am Wasser', zh: '在水边' },
  'All skills': { de: 'Alle Technologien', zh: '全部技术' },
  'What I make': { de: 'Was ich entwickle', zh: '我做过的东西' },
  'I have over seven years of frontend experience, including large-scale, high-traffic systems. My personal projects now focus on full-stack development and AI applications.': { de: 'Ich habe über sieben Jahre Erfahrung in der Frontend-Entwicklung, auch mit großen Systemen und hohem Datenverkehr. Bei meinen eigenen Projekten konzentriere ich mich inzwischen auf Fullstack-Entwicklung und KI-Anwendungen.', zh: '我有七年多前端开发经验，参与过大型、高并发系统。现在的个人项目主要关注全栈开发和 AI 应用。' },
  'Town': { de: 'Meine Stadt', zh: '小镇' },
  'Connections': { de: 'Verbindungen', zh: '技术星空' },
  'All projects': { de: 'Alle Projekte', zh: '全部项目' },
  [`All ${projects.length} projects`]: { de: `Alle ${projects.length} Projekte`, zh: `全部 ${projects.length} 个项目` },
  'Selected work': { de: 'Ausgewählte Projekte', zh: '精选项目' },
  'Read case study': { de: 'Fallstudie lesen (EN)', zh: '阅读项目详情（英文）' },
  'Read case study ': { de: 'Fallstudie lesen (EN)', zh: '阅读项目详情（英文）' },
  'See connections': { de: 'Verbindungen ansehen', zh: '查看技术关系' },
  'Explore': { de: 'Erkunden', zh: '探索' },
  'Work': { de: 'Beruflich', zh: '工作项目' },
  'Personal': { de: 'Eigene', zh: '个人项目' },
  'Details': { de: 'Details', zh: '详情' },
  'Technologies & contributions': { de: 'Technologien & mein Beitrag', zh: '技术与我的贡献' },
  'Select a project to explore its technologies. Details opens the full case study.': { de: 'Wähle ein Projekt, um die Technologien zu erkunden. Unter Details findest du die vollständige Fallstudie.', zh: '选择项目查看技术关系，点击详情阅读完整案例。' },
  'Project connections / Three.js': { de: 'Projektverbindungen / Three.js', zh: '项目关系 / Three.js' },
  'My contributions': { de: 'Mein Beitrag', zh: '我的贡献' },
  'Select a project': { de: 'Projekt auswählen', zh: '选择项目' },
  'Drag to explore · Select a project': { de: 'Ziehen zum Erkunden · Projekt auswählen', zh: '拖拽探索 · 选择项目' },
  'Select a moon to see my contribution': { de: 'Wähle einen Mond für meinen Beitrag', zh: '点选卫星，查看我做了什么' },
  'Select a planet to explore': { de: 'Wähle einen Planeten', zh: '点选星球探索项目' },
  'Reset view': { de: 'Ansicht zurücksetzen', zh: '重置视图' },
  'Pause motion': { de: 'Bewegung pausieren', zh: '暂停动画' },
  'Motion paused': { de: 'Bewegung pausiert', zh: '动画已暂停' },
  'Interactive pixel town': { de: 'Interaktive Pixelstadt', zh: '互动像素小镇' },
  'Choose a place': { de: 'Ort wählen', zh: '选择地点' },
  'Hi!': { de: 'Hi!', zh: '嗨！' },
  'Explore my town': { de: 'Meine kleine Stadt', zh: '探索我的小镇' },
  'Pause': { de: 'Pause', zh: '暂停' },
  'Resume': { de: 'Weiter', zh: '继续' },
  'Choose a building to explore': { de: 'Wähle ein Gebäude', zh: '选择一栋建筑开始探索' },
  'React & TypeScript': { de: 'React & TypeScript', zh: 'React 与 TypeScript' },
  'Component Architecture': { de: 'Aufbau der Komponenten', zh: '组件架构' },
  'Rendering Performance': { de: 'Rendering-Performance', zh: '渲染性能' },
  'API Integration': { de: 'API-Integration', zh: 'API 集成' },
  'AI Engineering': { de: 'KI-Engineering', zh: 'AI 工程' },
  'Workflow Automation': { de: 'Workflows automatisieren', zh: '工作流自动化' },
  'Real-Time Systems': { de: 'Echtzeitsysteme', zh: '实时系统' },
  'UI/UX Design': { de: 'UI/UX-Design', zh: 'UI/UX 设计' },
  'Renewable Energy': { de: 'Erneuerbare Energien', zh: '可再生能源' },
  'FinTech': { de: 'FinTech', zh: '金融科技' },
  'Smart Cities': { de: 'Smart Cities', zh: '智慧城市' },
  'AI & Education': { de: 'KI & Bildung', zh: 'AI 与教育' },
  'State Grid': { de: 'State Grid', zh: '国家电网' },
  'View full tech stack': { de: 'Gesamten Tech-Stack anzeigen', zh: '查看完整技术栈' },
  'Show less': { de: 'Weniger anzeigen', zh: '收起技术栈' },
  Architecture: { de: 'Architektur', zh: '前端架构' },
  Quality: { de: 'Qualität', zh: '质量保障' },
  'UI & design': { de: 'UI & Design', zh: '界面与设计' },
  'APIs & data': { de: 'APIs & Daten', zh: '接口与数据' },
  'Graphics & maps': { de: 'Grafik & Karten', zh: '图形与地图' },
  'Delivery & monitoring': { de: 'Betrieb & Monitoring', zh: '交付与监控' },
  'LLM API integration': { de: 'LLM-API-Integration', zh: '大模型 API 集成' },
  'LLM evaluation': { de: 'LLM-Evaluation', zh: '大模型输出评估' },
  'Component libraries': { de: 'Komponentenbibliotheken', zh: '组件库' },
  'Micro-frontends': { de: 'Micro-Frontends', zh: '微前端' },
  Performance: { de: 'Performance', zh: '性能优化' },
  'Rendering performance': { de: 'Rendering-Performance', zh: '渲染性能优化' },
  'Browser compatibility': { de: 'Browserkompatibilität', zh: '浏览器兼容性' },
  Theming: { de: 'Theming', zh: '主题切换' },
  'Map APIs': { de: 'Karten-APIs', zh: '地图 API' },
  'Chrome Extensions': { de: 'Chrome-Erweiterungen', zh: 'Chrome 扩展' },
  'DOM automation': { de: 'DOM-Automatisierung', zh: 'DOM 自动化' },
  Accessibility: { de: 'Barrierefreiheit', zh: '无障碍' },
  'Self-hosting': { de: 'Self-Hosting', zh: '自托管部署' },
  'Merged PR #3681 · 5 shortcut regression tests': { de: 'PR #3681 übernommen · 5 Regressionstests für Tastenkürzel', zh: '已合并 PR #3681 · 5 个快捷键冲突回归测试' },
  'Sungrow API portal': { de: 'Sungrow API-Portal', zh: '阳光电源 API 平台' },
  '3D curriculum explorer': { de: '3D-Kursübersicht', zh: '三维课程图谱' },
  'I led frontend delivery for Europe. My debugger flags business errors even when the API returns HTTP 200.': { de: 'Ich leitete den Frontend-Rollout in Europa. Mein Debugger erkennt fachliche Fehler auch bei HTTP\u00a0200.', zh: '我负责欧洲站的前端交付。即使接口返回 HTTP\u00a0200，我开发的在线调试器也能标出业务错误。' },
  'I built a Chrome extension and a web reader that let learners choose how much English stays in a translation.': { de: 'In meiner Chrome-Erweiterung und Web-App wählen Lernende, wie viel Englisch in der Übersetzung bleibt.', zh: '我开发了 Chrome 插件和双语阅读网站，读者可以自己选择在译文中保留多少英文。' },
  'When we scaled from 2 to 8 cameras, I helped fix video freezes by adjusting stream setup and cleanup.': { de: 'Beim Wechsel von 2 auf 8 Kameras fror das Bild ein. Im Team überarbeitete ich den Start und die Freigabe der Streams.', zh: '摄像头从 2 路扩到 8 路后，我调整了视频流初始化和资源释放逻辑，和团队一起解决了画面卡顿。' },
  'I built a map of courses shared across majors. A backend engineer and I shipped it in about 6 weeks.': { de: 'Die Karte zeigt gemeinsame Kurse verschiedener Studiengänge. Ein Backend-Entwickler und ich brachten sie in rund 6 Wochen online.', zh: '我把多个专业共用的课程做成可交互的三维关系图，和一位后端工程师用约 6 周完成改版上线。' },
  'A little town of personal projects.': { de: 'Eine kleine Stadt voller eigener Projekte.', zh: '欢迎来到我的项目游乐场。' },
  'Each building is a personal project. Pick a place, try a game or explore something I’ve built.': { de: 'Jedes Gebäude steht für ein persönliches Projekt. Such dir einen Ort aus, probiere ein Spiel oder entdecke etwas, das ich gebaut habe.', zh: '小镇里都是我的个人项目。点开一栋建筑，体验小游戏，或探索我做的小工具。' },
  'For the stories behind all my projects, visit Projects.': { de: 'Die Geschichten hinter all meinen Projekten findest du unter Projekte.', zh: '想看全部项目的详细介绍，请点击下方的「项目」。' },
  'A map for discovering coffee and craft beer, built around a collection of more than 500 curated places.': { de: 'Eine Karte zum Entdecken von Kaffee und Craft Beer, mit mehr als 500 ausgewählten Orten.', zh: '一张用来发现咖啡和精酿啤酒的地图，收录了 500 多个精心挑选的地点。' },
  'A chess companion for hiking breaks, with a computer opponent, saved games and offline play after the first online setup.': { de: 'Schach für Wanderpausen: mit Computergegner, gespeicherten Partien und Offline-Spiel nach der ersten Einrichtung mit Internet.', zh: '为徒步休息时间做的国际象棋小游戏，有电脑对手，也能保存棋局。首次联网准备好后，就可以离线玩。' },
  'A game about rushing for a train in China. Choose a traveller, find your way through the station and balance time, energy and unexpected interruptions.': { de: 'Ein Spiel über den Sprint zum Zug in China. Wähle eine Figur, finde deinen Weg durch den Bahnhof und behalte Zeit, Energie und unerwartete Unterbrechungen im Blick.', zh: '一个在中国赶火车的小游戏。选择旅客，在车站里找路，同时应对时间、体力和各种突发状况。' },
  'A bottle-return puzzle inspired by life in Germany. Sort bottles through twenty untimed rounds, then try glass sorting and a packaging quiz.': { de: 'Ein Pfand-Puzzlespiel, inspiriert vom Leben in Deutschland. Sortiere Flaschen in zwanzig Runden ohne Zeitdruck und probiere die Glassortierung und das Verpackungsquiz aus.', zh: '灵感来自德国生活的退瓶解谜游戏。可以慢慢玩二十个不限时关卡，还能体验玻璃分类和包装知识问答。' },
  'An AI-assisted language-learning app I started for myself, with contextual vocabulary, listening and speaking practice in English and German.': { de: 'Eine KI-gestützte Sprachlern-App, die ich für mich selbst begonnen habe: mit Vokabeln im Kontext sowie Hör- und Sprechübungen auf Englisch und Deutsch.', zh: '最初为自己做的 AI 语言学习工具，通过上下文记单词，也可以练习英语和德语的听力、口语。' },
  'Play chess': { de: 'Schach spielen', zh: '来下棋' },
  'Play the game': { de: 'Spiel starten', zh: '开始游戏' },
  'Try Weavie': { de: 'Weavie ausprobieren', zh: '体验 Weavie' },
  'Weavie.': { de: 'Weavie.', zh: 'Weavie' },
  'Commercial work': { de: 'Berufliche Projekte', zh: '工作项目' },
  'The studio': { de: 'Das Studio', zh: '工作室' },
  'Commercial projects.': { de: 'Berufliche Projekte.', zh: '工作项目' },
  'Coffee corner': { de: 'Café-Ecke', zh: '咖啡角' },
  'Coffee': { de: 'Kaffee', zh: '咖啡' },
  'Mountain hut': { de: 'Berghütte', zh: '山间小屋' },
  'Chess': { de: 'Schach', zh: '国际象棋' },
  'The station': { de: 'Der Bahnhof', zh: '火车站' },
  'Train': { de: 'Zug', zh: '火车' },
  'Bottle shop': { de: 'Flaschenladen', zh: '瓶子小店' },
  'The post office': { de: 'Das Postamt', zh: '邮局' },
  'More projects': { de: 'Weitere Projekte', zh: '更多项目' },
  'View project': { de: 'Projekt ansehen', zh: '查看项目' },
  'Up for a coffee chat?': { de: 'Lust auf einen Kaffee?', zh: '一起喝杯咖啡聊聊？' },
  'Let’s connect on LinkedIn': { de: 'Auf LinkedIn vernetzen', zh: '在 LinkedIn 上联系我' },
  'Work experience': { de: 'Berufserfahrung', zh: '工作经历' },
  'Experience': { de: 'Berufserfahrung', zh: '工作经历' },
  'Technologies': { de: 'Technologien', zh: '技术能力' },
  'Education': { de: 'Ausbildung', zh: '教育背景' },
  'Bachelor’s degree': { de: 'Bachelorabschluss', zh: '学士学位' },
  'A member of China’s Project 985 university initiative.': { de: 'Eine Universität der chinesischen 985-Initiative.', zh: '中国“985工程”高校。' },
  'Before university: Hefei No. 1 High School, Anhui, China.': { de: 'Vor dem Studium: Hefei No. 1 High School in Anhui, China.', zh: '大学之前就读于安徽省合肥市第一中学。' },
  'Core coursework:': { de: 'Studienschwerpunkte:', zh: '核心课程：' },
  'Education details': { de: 'Mehr zur Ausbildung', zh: '教育经历详情' },
  'Languages': { de: 'Sprachen', zh: '语言' },
  'Mandarin Chinese': { de: 'Mandarin', zh: '普通话' },
  'Mandarin': { de: 'Mandarin', zh: '普通话' },
  'English': { de: 'Englisch', zh: '英语' },
  'German': { de: 'Deutsch', zh: '德语' },
  'Cantonese': { de: 'Kantonesisch', zh: '粤语' },
  'Native': { de: 'Muttersprache', zh: '母语' },
  'Germany drew me with its engineering and working culture.': { de: 'Die Ingenieurs- und Arbeitskultur hat mich nach Deutschland gezogen.', zh: '德国的技术文化和工作氛围吸引我来到这里。' },
  'After two years, life here is better than I imagined. I’m building my life and career here for the long term.': { de: 'Nach zwei Jahren ist das Leben hier schöner, als ich es mir vorgestellt hatte. Hier baue ich langfristig mein Leben und meine berufliche Zukunft auf.', zh: '生活了两年，发现这里比想象中更美好。我打算在德国长期生活，也在这里继续发展自己的技术事业。' },
  'Weavie started with my own language learning. I’m building its web app and browser extension alongside my frontend work on energy platforms.': { de: 'Weavie begann mit meinem eigenen Sprachenlernen. Neben meiner Frontend-Arbeit an Energieplattformen entwickle ich die Web-App und die Browsererweiterung weiter.', zh: 'Weavie 最初是为我自己的语言学习做的工具。在能源平台的前端工作之外，我也持续开发它的网页应用和浏览器扩展。' },
  'Cities I’ve called home': { de: 'Städte, die mein Zuhause waren', zh: '那些住过的城市' },
  'Open the map': { de: 'Karte öffnen', zh: '打开地图' },
  'Close map': { de: 'Karte schließen', zh: '收起地图' },
  'About this place': { de: 'Über diesen Ort', zh: '了解这个地方' },
  'Munich': { de: 'München', zh: '慕尼黑' },
  'Berlin': { de: 'Berlin', zh: '柏林' },
  'Shanghai': { de: 'Shanghai', zh: '上海' },
  'Hangzhou': { de: 'Hangzhou', zh: '杭州' },
  'Caohejing': { de: 'Caohejing', zh: '漕河泾' },
  'Zhangjiang': { de: 'Zhangjiang', zh: '张江' },
  'West Lake': { de: 'Westsee', zh: '西湖' },
  'Xixi Wetland': { de: 'Xixi-Feuchtgebiet', zh: '西溪湿地' },
  'Weekends in Munich': { de: 'Wochenenden in München', zh: '在慕尼黑的周末' },
  'My first home in Germany': { de: 'Mein erstes Zuhause in Deutschland', zh: '我在德国的第一个家' },
  'Tech events in Caohejing': { de: 'Tech-Veranstaltungen in Caohejing', zh: '漕河泾的技术活动' },
  'Programmers and plaid shirts': { de: 'Programmierer und Karohemden', zh: '程序员与格子衫' },
  'Friday traffic by West Lake': { de: 'Freitagsverkehr am Westsee', zh: '西湖边的周五晚高峰' },
  'Runs after work in Xixi': { de: 'Laufen nach der Arbeit in Xixi', zh: '下班后在西溪跑步' },
  'Outside the city': { de: 'Draußen in der Natur', zh: '走出城市' },
  'I love coding. Once I get into it, everything else fades into the background.': { de: 'Ich liebe es zu programmieren. Wenn ich erst einmal drin bin, tritt alles andere in den Hintergrund.', zh: '真的很喜欢写代码，一投入进去，周围的一切就像退到了背景里。' },
  'In-person AI events: OpenAI DevDay Exchange Community Event': { de: 'KI-Veranstaltungen vor Ort: OpenAI DevDay Exchange Community Event', zh: '参加 AI 技术相关的线下活动：OpenAI DevDay Exchange Community Event' },
  'With my cat in China. Once I’m settled in Germany, I hope to bring my cat over.': { de: 'Mit meiner Katze in China. Wenn ich in Deutschland Fuß gefasst habe, hoffe ich, sie nachholen zu können.', zh: '在中国时，我和我的小猫。希望在德国安顿下来后，也能把它接来。' },
  'Life photos': { de: 'Fotos aus meinem Leben', zh: '生活照片' },
  'Previous photos': { de: 'Vorherige Fotos', zh: '上一张照片' },
  'Next photos': { de: 'Nächste Fotos', zh: '下一张照片' },
  'Previous photo': { de: 'Vorheriges Foto', zh: '上一张' },
  'Next photo': { de: 'Nächstes Foto', zh: '下一张' },
  'My tote bag reads “WAY TO CINEMAS”.': { de: 'Auf meiner Tasche steht „WAY TO CINEMAS“.', zh: '我的帆布包上正好写着「WAY TO CINEMAS」。' },
  'Jacques-Louis David, The Death of Marat': { de: 'Jacques-Louis David, Der Tod des Marat', zh: '雅克-路易·大卫《马拉之死》' },
  'View painting': { de: 'Gemälde ansehen', zh: '查看画作' },
  'Close painting': { de: 'Gemälde schließen', zh: '关闭画作' },
  'Weaver': { de: 'Weber', zh: '织工' },
  'About {years} years after the invention of the spinning jenny, garment manufacturing is still labour-intensive.': {
    de: 'Rund {years} Jahre nach der Erfindung der Spinning Jenny ist die Bekleidungsindustrie noch immer arbeitsintensiv.',
    zh: '珍妮机问世已有约 {years} 年，\n但服装制造业仍然是劳动密集型产业。',
  },
  'Vincent van Gogh, 1884': { de: 'Vincent van Gogh, 1884', zh: '文森特·梵高，1884 年' },
  'Museum of Fine Arts, Boston': { de: 'Museum of Fine Arts, Boston', zh: '波士顿美术馆' },
  'A weaver works at a wooden loom beside a spinning wheel, with red cloth stretched across the beams.': { de: 'Ein Weber arbeitet am hölzernen Webstuhl neben einem Spinnrad. Über den Balken ist roter Stoff gespannt.', zh: '织工坐在木织机前，红布铺在横梁上，左侧是一架纺车。' },
  'A Spring Breeze': { de: 'Frühlingsbrise', zh: '春风图' },
  'Yun Shouping, Qing dynasty, 17th century': { de: 'Yun Shouping, Qing-Dynastie, 17. Jahrhundert', zh: '清代 · 恽寿平，17 世纪' },
  'National Palace Museum, Taipei': { de: 'Nationales Palastmuseum, Taipeh', zh: '台北故宫博物院' },
  'Pink peach blossoms and willow leaves on paper, with an inscription and red seals': { de: 'Rosa Pfirsichblüten und Weidenblätter auf Papier mit Inschrift und roten Siegeln', zh: '纸上绘有粉色碧桃和垂柳，留有题字与朱印' },
  'At the museum': { de: 'Im Museum', zh: '在博物馆' },
  'An orange sculpture': { de: 'Eine orangefarbene Skulptur', zh: '橙色雕塑旁' },
  'Kumu Art Museum, Tallinn — a Tenet filming location': { de: 'Kumu-Kunstmuseum, Tallinn — Drehort von Tenet', zh: '库姆美术馆，塔林——《信条》取景地' },
  'Royal Museums of Fine Arts of Belgium, Brussels': { de: 'Königliche Museen der Schönen Künste, Brüssel', zh: '布鲁塞尔皇家美术馆' },
  'Rome, waiting to see the Pope': { de: 'Rom, beim Warten darauf, den Papst zu sehen', zh: '罗马，等着去看教皇' },
  'Kafka bookshop · Prague': { de: 'Kafka-Buchhandlung · Prag', zh: '卡夫卡书店 · 布拉格' },
  'Kafka bookshop, Prague': { de: 'Kafka-Buchhandlung, Prag', zh: '布拉格的卡夫卡书店' },
  'I love Munich beer, especially during a hiking break.': { de: 'Ich mag Münchner Bier besonders gern bei einer Wanderpause.', zh: '喜欢慕尼黑的啤酒，尤其是在徒步路上休息的时候。' },
  'Hiking in Tegernsee': { de: 'Wandern am Tegernsee', zh: '在泰根湖徒步' },
  'Hiking in Allgäu': { de: 'Wandern im Allgäu', zh: '在阿尔高徒步' },
  'Tegernsee': { de: 'Tegernsee', zh: '泰根湖' },
  'Mountains, a lake, and a pause along the way.': { de: 'Berge, ein See und eine Pause unterwegs.', zh: '山、湖，还有路途中的片刻休息。' },
  'Kilimanjaro': { de: 'Kilimandscharo', zh: '乞力马扎罗' },
  'On Kilimanjaro, I saw how hard the porters and guides work for so little pay. One guide told me AI gave more accurate answers in English than in their own language. I still think about who that leaves out.': { de: 'Am Kilimandscharo habe ich erlebt, wie hart die Träger und Bergführer für wenig Geld arbeiten. Ein Bergführer erzählte mir, dass KI auf Englisch genauere Antworten gebe als in seiner Muttersprache. Ich frage mich bis heute, wer dadurch außen vor bleibt.', zh: '登山时，我看到挑夫和向导的工作有多辛苦，报酬却很少。一位向导告诉我，用英语问 AI，得到的回答比用母语问更准确。我至今还在想，这样的语言门槛会把谁挡在门外？' },
  'After the climb, I visited a school in Tanzania. I’d heard how expensive sanitary pads were locally, so I brought some to donate along with school supplies.': { de: 'Vor der Reise erfuhr ich, wie teuer Monatsbinden in Tansania sind. Nach dem Abstieg besuchte ich eine Schule und spendete dort Binden und Schulmaterial.', zh: '出发前听说坦桑尼亚的卫生巾很贵，我特意带了一些。下山后，我把它们和文具一起捐给了当地的一所学校。' },
  'Back to home': { de: 'Zur Startseite', zh: '返回首页' },
  'Back to top ↑': { de: 'Nach oben ↑', zh: '回到顶部 ↑' },
  'Energy API platform · NVT / Sungrow': { de: 'Energie-API-Plattform · NVT / Sungrow', zh: '能源 API 平台 · NVT / Sungrow' },
  'Developer platform for energy APIs': { de: 'Entwicklerplattform für Energie-APIs', zh: '能源 API 开发者平台' },
  'Insurance payments across banks': { de: 'Versicherungszahlungen über mehrere Banken', zh: '跨银行保险支付' },
  'Live feedback for school PE assessment': { de: 'Live-Feedback bei Schulsportprüfungen', zh: '学校体育测评的实时反馈' },
  'Language learning with AI': { de: 'Sprachenlernen mit KI', zh: '用 AI 学习语言' },
  'I lead the React frontend and European delivery, including API access, application management and online debugging.': { de: 'Ich verantworte das React-Frontend und die europäische Bereitstellung: API-Zugriff, Anwendungsverwaltung und Online-Debugging.', zh: '我负责 React 前端与欧洲交付，包括 API 接入、应用管理和在线调试。' },
  'I replaced the PHP-based frontend with Vue 2, then added bank integrations with different response formats and checks for duplicate submissions.': { de: 'Ich ersetzte das PHP-basierte Frontend durch Vue 2 und ergänzte Bankanbindungen mit unterschiedlichen Antwortformaten sowie Prüfungen gegen doppelte Übermittlungen.', zh: '我用 Vue 2 替换了 PHP 前端，随后接入返回格式不同的银行接口，并处理重复提交防护。' },
  'I migrated the frontend from jQuery to React and connected camera streams and WebSocket scores to each student’s result.': { de: 'Ich migrierte das Frontend von jQuery zu React und verknüpfte Kamerastreams und WebSocket-Punktestände mit den Ergebnissen der einzelnen Schüler.', zh: '我将前端从 jQuery 迁移到 React，把摄像头视频流与 WebSocket 分数关联到每位学生的成绩。' },
  'I’m building a tool I use in my own language learning, combining contextual vocabulary with AI-assisted reading, listening and speaking practice.': { de: 'Ich entwickle ein Werkzeug, das ich selbst zum Sprachenlernen nutze: Vokabeln im Kontext und KI-gestütztes Lesen, Hören und Sprechen.', zh: '我正在做一个自己学习语言时也会使用的工具，把语境词汇与 AI 辅助的阅读、听力和口语练习结合起来。' },
};

const cityCopy: Record<string, { de: [string, string]; zh: [string, string] }> = {
  sungrow: {
    de: ['Ich lebe in München. Neben Fußball und Wandern verbringe ich Zeit in den Kinos, Theatern und Museen der Stadt.', 'Meine entspanntesten Münchner Wochenenden: den Surfern im Englischen Garten zuschauen und danach in der Gegend um die Münchner Freiheit einen Kaffee trinken. Wenn ich samstags kein Fußball schaue, bin ich in den Bergen wandern. Sonntags besuche ich am liebsten ein Museum und trinke danach einen Kaffee. Ich schaue auch gern den Menschen zu, die an der Isar singen und auftreten.'],
    zh: ['我住在慕尼黑。除了足球和徒步，我也常去这里的电影院、剧院和博物馆。', '我在慕尼黑最放松的周末：在英国花园看冲浪，然后去 Münchner Freiheit 一带喝杯咖啡。不看球赛的周六，我总是在山里徒步；周日最爱逛博物馆，然后喝咖啡。也喜欢看人在伊萨河唱歌演出。'],
  },
  berlin: {
    de: ['Berlin war mein erstes Zuhause in Deutschland. Ich lebte über ein Jahr im Wedding, suchte nach meiner nächsten Stelle und entwickelte eigene Projekte. Interessant, offen und einladend: Berlin gab Menschen von überall einen Platz — auch mir.', 'Sommernachmittage am Fluss, Gespräche mit Freunden. Winterspaziergänge durch Parks, Menschen beim Schlittschuhlaufen beobachten. Filmfestivals, Theater, Ausstellungen und Essen aus aller Welt. Für die Berlinale kaufte ich eine Premierenkarte und durfte für ein Foto über den roten Teppich gehen. Selbst die eine oder andere seltsame Begegnung spätabends nach einem Film in Neukölln hat meine Liebe zu Berlin nicht verändert.'],
    zh: ['柏林是我在德国的第一个家。我在 Wedding 住了一年多，一边寻找下一份工作，一边做自己的项目。这座城市有趣、开放、包容，为来自各地的人留出了位置，也包括我。', '夏日午后躺在河边，与朋友聊天。冬天在公园里散步，看人们滑冰。电影节、戏剧、展览，还有世界各地的美食。在柏林电影节，我买了首映票，也走上红毯拍了照。即使偶尔在 Neukölln 看完电影后有些奇怪的深夜偶遇，也没有改变我对柏林的喜欢。'],
  },
  danzhu: {
    de: ['Der Caohejing Hi-Tech Park ist eines der etablierten Technologieviertel Shanghais. Hier treffen Software, Forschung und Spieleentwicklung aufeinander. ByteDance und miHoYo gehören zu den bekannten Namen dieser Tech- und Gaming-Community.', 'Mit diesem Viertel verbinde ich ByteDance, miHoYo und die Energie einer lebendigen Tech-Community. Hier begegneten mir oft Veranstaltungen von miHoYo.'],
    zh: ['漕河泾高科技园区是上海成熟的科技片区之一，聚集了软件、科研和游戏开发团队。字节跳动和米哈游也是这里科技与游戏社区中的熟悉名字。', '说起这里，我会想到字节跳动、米哈游，还有忙碌而有活力的技术社区。我经常在这里遇到米哈游的活动。'],
  },
  glp: {
    de: ['Die Zhangjiang Science City im Shanghaier Bezirk Pudong vereint Softwareunternehmen, Forschung und Technologie. Sie ist eines der bekanntesten Innovationszentren der Stadt.', 'Für mich war Zhangjiang ein Treffpunkt für Programmierer. Mein bleibendes Straßenbild ist ein Meer aus Karohemden — eine vertraute Entwickleruniform.'],
    zh: ['张江科学城位于上海浦东，汇聚了软件、科研和科技企业，是这座城市最有代表性的创新中心之一。', '对我来说，张江是程序员的聚集地。留在记忆里的街景是一片格子衫，像一种熟悉的开发者制服。'],
  },
  longshine: {
    de: ['Der Westsee gehört zu Hangzhous bekanntesten Sehenswürdigkeiten und ist UNESCO-Weltkulturerbe. See, Dämme, Gärten und umliegende Hügel inspirieren seit Jahrhunderten Künstler und Dichter.', 'Schön, belebt und unverkennbar Hangzhou. Es waren immer viele Besucher unterwegs, und der Freitagsverkehr wurde Teil meiner Erinnerung an die Arbeit in der Nähe.'],
    zh: ['西湖是杭州最有名的景点之一，也是联合国教科文组织世界文化遗产。湖水、堤岸、园林和周围群山，数百年来一直给艺术家和诗人带来灵感。', '美丽、热闹，一看就知道是杭州。游客总是很多，周五的晚高峰也成了我在附近工作的记忆之一。'],
  },
  fingard: {
    de: ['Der Xixi-Nationalpark ist ein grüner Rückzugsort im Westen Hangzhous, mit verbundenen Wasserwegen, Feuchtgebieten und einer langen lokalen Kulturgeschichte. Die Landschaft zeigt eine ruhigere Seite des Stadtlebens.', 'In Xixi fühlte ich mich besonders wohl. Nach der Arbeit gingen wir oft im Park laufen und kehrten dann ins Büro zurück, um abends weiterzuarbeiten.'],
    zh: ['西溪国家湿地公园是杭州西部的一片绿洲，水道交织，湿地生态丰富，也有悠久的地方文化历史。这里展现了城市生活更温柔的一面。', '西溪让人感觉特别舒服。下班后我们常去公园跑步，然后回到办公室继续晚上的工作。'],
  },
};
for (const [id, copy] of Object.entries(cityCopy)) {
  const place = placeStories[id];
  translations[place.description] = { de: copy.de[0], zh: copy.zh[0] };
  if (place.memory) translations[place.memory] = { de: copy.de[1], zh: copy.zh[1] };
}

const experienceCopy: Record<string, { de: string; zh: string }> = {
  sungrow: { de: 'Ich verantwortete das Frontend des Portals bis zum Start in Europa. Mit Produktmanagement und Backend-Team legte ich Nutzerabläufe und API-Verträge fest. Bei iSolarCloud koordinierte ich die schrittweise Einführung mit Entwicklung und QA.', zh: '我负责欧洲开发者平台从需求到上线的前端交付，和产品经理、后端工程师一起确定用户流程和接口约定。在 iSolarCloud，我协调研发和测试团队分阶段发布。' },
  danzhu: { de: 'Ich leitete die Frontend-Entwicklung für Schulsportprüfungen und plante Releases mit dem Backend-Team. Mit Lehrkräften mehrerer Schulen entwarf ich eine gemeinsame Oberfläche zum Suchen, Filtern und Exportieren der Ergebnisse.', zh: '我负责学校体育测评系统的前端交付，和后端团队一起安排迭代与发布。我直接和多所学校的老师沟通，把不同的成绩查询、筛选和导出需求整合到一个教师工作台里。' },
  glp: { de: 'Ich entwickelte React-Oberflächen für die Unternehmensfinanzierung in China und weiteren Märkten. Mit Produktmanagement und QA prüfte ich Wechselkurse und Ortszeiten und verbesserte die Barrierefreiheit anhand von WCAG und BITV.', zh: '我用 React 为国内外市场开发中小企业融资平台。我和产品、测试团队一起核对汇率换算和跨时区的时间显示，并参照 WCAG 和 BITV 改进无障碍体验。' },
  longshine: { de: 'Ich leitete die Frontend-Entwicklung für unser erstes Smart-City-Dashboard. Im State-Grid-Projekt mit rund 1.000 Beteiligten entwarf ich mit mehreren Teams gemeinsame React-Komponenten und betreute Praktikanten im Frontend.', zh: '我负责首个智慧城市大屏的前端开发和上线。在约千人参与的国家电网项目中，我与多个团队一起确定通用控件的交互规则，设计共享 React 组件，并指导前端实习生。' },
  fingard: { de: 'Ich entwickelte das Frontend von Ronghe Pay mit Vue 2 neu. Die Plattform verband über 10 Versicherer mit Dutzenden Banken. Ich ordnete die bankspezifischen Felder zu und sicherte Zahlungsaufträge gegen doppelte Übermittlung ab.', zh: '我用 Vue 2 重构了连接十几家保险公司和几十家银行的支付平台前端，逐家梳理银行接口的字段差异，并为付款流程增加防重复提交校验。' },
};
for (const experience of experiences) translations[experience.description] = experienceCopy[experience.id];

const projectCopy: Record<string, { de: string; zh: string }> = {
  'renewable-energy-api': { de: 'Ich leite das React-Frontend einer API-Plattform für erneuerbare Energien, einschließlich europäischer Bereitstellung, Online-API-Debugger und Anwendungsverwaltung.', zh: '负责可再生能源 API 平台的 React 前端，包括欧洲交付、在线 API 调试器和应用管理流程。' },
  isolarcloud: { de: 'Vue- und TypeScript-Entwicklung für Sungrows Solar- und Energiespeicherplattform: Migration von China nach Europa, Anlagen- und Geräteeinstellungen sowie Datenzugriff nach dem EU Data Act.', zh: '参与阳光电源光伏与储能平台的 Vue / TypeScript 前端开发：中国到欧洲的迁移、电站与设备设置，以及 EU Data Act 数据访问。' },
  'discovery-map': { de: 'Ein eigenständig entwickeltes Produkt mit über 500 kuratierten Orten: eine React-/Next.js-Karte, verbunden mit strukturierten Standortdaten.', zh: '独立开发的探索地图，收录 500 多个精选地点，将 React / Next.js 地图界面与结构化地点数据连接起来。' },
  'sports-education': { de: 'Migration eines TV-basierten Sportprüfungs- und Trainingsfrontends von jQuery zu React, mit Kamerastreams, KI-Bewertung im Backend, Canvas und WebSocket-Updates. Das System wird in regionalen Sportaufnahmeprüfungen und im Schultraining in China eingesetzt.', zh: '将电视端体育考试与训练前端从 jQuery 迁移到 React，集成摄像头视频流、后端 AI 评分、Canvas 和 WebSocket 更新。系统用于中国部分地区的中考体育及学校训练。' },
  'low-code-platform': { de: 'Eine interne Low-Code-Plattform, mit der Marketing- und Bauteams einfache Apps zusammenstellen. Ich entwickelte zusammengesetzte Komponenten und den Theme-Wechsel mit einem Klick.', zh: '让营销和施工团队搭建简单应用的内部低代码平台。我开发了复合组件和一键主题切换。' },
  'operations-monitoring': { de: 'Ich entwarf zusammengesetzte React-/TypeScript-Komponenten und Auftragsabläufe für ein State-Grid-System für Mitarbeitende am Serviceschalter und im Außeneinsatz. Dabei arbeitete ich teamübergreifend in einem Entwicklungsprogramm mit rund 1.000 Beteiligten.', zh: '在约千人参与的国家电网项目中跨团队协作，为一线营业员和现场工人使用的系统设计 React / TypeScript 复合组件与工单业务流程。' },
  'ronghe-pay': { de: 'Ich entwickelte 2018 das Vue-2-Frontend eines zuvor PHP-basierten Versicherungszahlungsprodukts und unterstützte anschließend die Anbindung weiterer Versicherer und Banken.', zh: '2018 年为原有 PHP 保险支付产品开发 Vue 2 前端，之后随平台发展接入更多保险公司和银行。' },
  'mountain-chess': { de: 'Ich wandere und spiele gern Schach. Deshalb baute ich ein Spiel für Pausen allein in den Bergen: mit lokalem Computergegner, gespeicherten Partien und Offline-Spiel nach der ersten Online-Einrichtung.', zh: '我喜欢徒步和国际象棋，所以做了一个适合山间独自休息时玩的游戏：本地电脑对手、棋局存档，以及首次联网设置后的离线对弈。' },
  'pfand-pause': { de: 'Ein Flaschenrückgabe-Puzzle, inspiriert von meinem Umzug nach Deutschland. Ich recherchierte, gestaltete und entwickelte Pfand Pause. Version 2.0 bietet zwanzig Runden ohne Zeitdruck, Glassortierung und ein separates Verpackungsquiz.', zh: '搬到德国后，我做了这个退瓶解谜游戏，独立完成调研、设计和开发。2.0 版本有二十个不限时关卡、玻璃分类和独立的包装知识问答。' },
  'smart-city-dashboards': { de: 'Smart-City-Großanzeigen verbinden ECharts-Visualisierungen, Karten und Routenverfolgung zu einem gemeinsamen Betriebsüberblick. Das erste Frontend bei Longshine entwickelte ich allein, danach lieferte ich Varianten für Wuxi, Hainan und Taiyuan.', zh: '将 ECharts 图表、地图和轨迹追踪整合为共同运行视图的智慧城市大屏。我在朗新独立完成首个前端，随后交付无锡、海南和太原的区域版本。' },
  'glp-sme-financing': { de: 'React-Frontend-Entwicklung für GLPs KMU-Finanzierungsplattform, einschließlich Währungsumrechnung und herunterladbarer Abstimmungsberichte für inländische und internationale Märkte.', zh: '为普洛斯中小企业融资平台开发 React 前端，支持国内及海外市场的汇率换算、对账单下载等业务。' },
  'running-mini-program': { de: 'Ein Vue-/uni-app-Sport-Mini-Programm mit Lehrer-Dashboard: Lauftraining und kamerabasierte Übungen am Handy, Ergebnisse und Berichtsexporte für Lehrkräfte.', zh: '基于 Vue / uni-app 的学生运动小程序及配套教师管理端：手机跑步和摄像头练习，以及教师端的成绩查看和报告导出。' },
  'weibo-deleter': { de: 'Eine kleine React-Browsererweiterung, die ich für einen Freund zum stapelweisen Löschen alter Weibo-Beiträge gebaut habe.', zh: '为一位想批量删除旧微博的朋友开发的小型 React 浏览器扩展。' },
  'medical-curriculum': { de: 'Eine React-/Three.js-Neugestaltung eines bestehenden Public-Health-Curriculumsystems mit interaktivem 3D-Wissensexplorer und Kurswahloberflächen.', zh: '用 React 和 Three.js 重新设计现有公共卫生课程系统，将交互式 3D 知识探索与选课界面结合。' },
  'catch-that-train': { de: 'Ein hochformatiges Handy-Browserspiel über das Erreichen eines Zuges in China. Vier Reisende durchqueren sechs Bahnhöfe und müssen Zeit, Energie, Orientierung und alltägliche Unterbrechungen abwägen.', zh: '一个讲述在中国赶火车的竖屏手机网页游戏。四位旅客经过六个车站，在时间、体力、路线和日常突发状况之间作出选择。' },
  'love-story-theater': { de: 'Ich habe diese Gesprächs-App für einen Freund während einer Trennung gebaut. Gemeinsame Erinnerungen und Beziehungsdetails wurden zu hoffnungsvollen fiktiven Geschichten.', zh: '我为一个正在经历分手的朋友做了这个对话应用，将共同回忆与关系细节变成充满希望的虚构故事。' },
  wordweave: { de: 'Mit meiner Chrome-Erweiterung und Web-App wählen Lernende, wie viel Englisch in einer chinesischen Übersetzung bleibt.', zh: '我独立开发并上线了 Chrome 插件和学习网站。读中文译文时，你可以选择保留多少英文。' },
};
for (const project of projects) translations[project.description] = projectCopy[project.slug];

Object.assign(translations, {
  'Frontend': { de: 'Frontend', zh: '前端' },
  'Mobile & extensions': { de: 'Mobile Apps & Erweiterungen', zh: '移动端与浏览器扩展' },
  '3D & real-time': { de: '3D & Echtzeit', zh: '3D 与实时交互' },
  'Backend': { de: 'Backend', zh: '后端' },
  'AI & automation': { de: 'KI & Automatisierung', zh: 'AI 与自动化' },
  'Personal project': { de: 'Eigenes Projekt', zh: '个人项目' },
  'Personal AI project': { de: 'Eigenes KI-Projekt', zh: '独立 AI 产品' },
  'Independent project': { de: 'Eigenes Projekt', zh: '独立项目' },
  'AI sports assessment · Danzhu': { de: 'KI-Sportbewertung · Danzhu', zh: 'AI 体育测评 · 淡竹' },
  'Weavie · Personal project': { de: 'Weavie · Eigenes Projekt', zh: 'Weavie · 个人项目' },
  'European developer portal · iSolarCloud': { de: 'Entwicklerportal für Europa · iSolarCloud', zh: '欧洲开发者平台与 iSolarCloud' },
  'AI sports assessment · Mobile training': { de: 'KI-Sportbewertung · Mobiles Training', zh: 'AI 体育测评与移动训练' },
  'SME financing across markets': { de: 'Internationale KMU-Finanzierung', zh: '多市场中小企业融资' },
  'Smart city dashboards · State Grid': { de: 'Smart-City-Dashboards · State Grid', zh: '智慧城市大屏与国家电网' },
  'Payments & treasury management': { de: 'Zahlungen & Treasury-Management', zh: '支付与资金管理' },
  'Data Structures & Algorithms': { de: 'Datenstrukturen & Algorithmen', zh: '数据结构与算法' },
  'Operating Systems': { de: 'Betriebssysteme', zh: '操作系统' },
  Databases: { de: 'Datenbanken', zh: '数据库' },
  'Computer Networks': { de: 'Rechnernetze', zh: '计算机网络' },
  'Software Engineering': { de: 'Softwaretechnik', zh: '软件工程' },
  'Graduation day · Jilin University': { de: 'Abschluss an der Jilin-Universität', zh: '毕业那天 · 吉林大学' },
  'Graduation with classmates': { de: 'Abschluss mit meinen Kommilitonen', zh: '和同学们一起毕业' },
  'With classmates': { de: 'Mit meinen Kommilitonen', zh: '和同学们在一起' },
  'Outside my current office · Munich': { de: 'Vor meinem aktuellen Büro in München', zh: '现在的办公室外 · 慕尼黑' },
  'Working in Munich': { de: 'Arbeiten in München', zh: '在慕尼黑工作' },
  'By a snowy mountain lake': { de: 'An einem verschneiten Bergsee', zh: '雪山湖畔' },
  'By a snowy river': { de: 'Am verschneiten Flussufer', zh: '雪中的河边' },
  'By a snowy river · Allgäu': { de: 'Am verschneiten Flussufer · Allgäu', zh: '雪中的河边 · 阿尔高' },
  'Allgäu': { de: 'Allgäu', zh: '阿尔高' },
  'By West Lake · Hangzhou': { de: 'Am Westsee · Hangzhou', zh: '西湖边 · 杭州' },
  'Xixi Wetland · Hangzhou': { de: 'Xixi-Feuchtgebiet · Hangzhou', zh: '西溪湿地 · 杭州' },
  'Sunshine in the snow': { de: 'Sonnenschein im Schnee', zh: '雪地里的阳光' },
  'At the summit · 5,895 m': { de: 'Am Gipfel · 5.895 m', zh: '在顶峰 · 5,895 米' },
  'Uhuru Peak · Mount Kilimanjaro · 5,895 m': { de: 'Uhuru Peak · Kilimandscharo · 5.895 m', zh: '乌呼鲁峰 · 乞力马扎罗 · 5,895 米' },
  'Visiting a school after the climb': { de: 'Schulbesuch nach dem Aufstieg', zh: '下山后去学校看一看' },
  'A school visit after the climb · Tanzania': { de: 'Schulbesuch nach dem Aufstieg · Tansania', zh: '登山后的学校访问 · 坦桑尼亚' },
  'At a Berlinale premiere · Berlin': { de: 'Bei einer Berlinale-Premiere · Berlin', zh: '柏林电影节首映 · 柏林' },
  'Berlinale · cropped view': { de: 'Berlinale · Bildausschnitt', zh: '柏林电影节 · 裁剪预览' },
  'Berlinale': { de: 'Berlinale', zh: '柏林电影节' },
  'Match day · Allianz Arena': { de: 'Spieltag · Allianz Arena', zh: '比赛日 · 安联球场' },
  'With the Fingard team': { de: 'Mit dem Fingard-Team', zh: '和保融的同事们在一起' },
  'Current base · Germany': { de: 'Aktueller Wohnort · Deutschland', zh: '现居地 · 德国' },
  'Wedding · Germany': { de: 'Wedding · Deutschland', zh: 'Wedding · 德国' },
  'Shanghai · China': { de: 'Shanghai · China', zh: '上海 · 中国' },
  'Hangzhou · Zhejiang': { de: 'Hangzhou · Zhejiang', zh: '杭州 · 浙江' },
  'Bavaria, Germany': { de: 'Bayern, Deutschland', zh: '德国巴伐利亚' },
  Germany: { de: 'Deutschland', zh: '德国' },
  'Shanghai, China': { de: 'Shanghai, China', zh: '中国上海' },
  'Hangzhou · Zhejiang, China': { de: 'Hangzhou · Zhejiang, China', zh: '中国浙江杭州' },
  'Caohejing Hi-Tech Park': { de: 'Caohejing Hi-Tech Park', zh: '漕河泾高科技园区' },
  'Zhangjiang Science City': { de: 'Zhangjiang Science City', zh: '张江科学城' },
  'Local map': { de: 'Umgebungskarte', zh: '区域地图' },
  'Places I’ve lived · Not to scale': { de: 'Meine Wohnorte · Nicht maßstabsgetreu', zh: '我住过的地方 · 非等比例地图' },
  'Back to overview': { de: 'Zur Übersicht', zh: '返回总览' },
  'Open photo': { de: 'Foto öffnen', zh: '打开照片' },
  'Close photo': { de: 'Foto schließen', zh: '关闭照片' },
  'Coffee & craft beer map.': { de: 'Kaffee- & Craft-Beer-Karte.', zh: '咖啡与精酿地图' },
  'Resume motion': { de: 'Bewegung fortsetzen', zh: '继续动画' },
  '3D project constellation': { de: '3D-Projektkonstellation', zh: '3D 项目星空' },
});

const projectLabels: Record<string, { de: [string, string]; zh: [string, string] }> = {
  'renewable-energy-api': { de: ['Energie-API-Plattform', 'API-Plattformleitung · React-Frontend'], zh: ['能源 API 平台', 'API 平台负责人 · React 前端'] },
  isolarcloud: { de: ['iSolarCloud', 'Frontend-Entwicklung · Migration China–Europa · Anlagen und Geräte'], zh: ['iSolarCloud', '前端开发 · 中国到欧洲迁移 · 电站与设备功能'] },
  'discovery-map': { de: ['Kaffee- & Bierkarte', 'Eigenständige Entwicklung · Frontend und Backend'], zh: ['咖啡与精酿地图', '独立开发 · 前端与后端'] },
  'sports-education': { de: ['KI-Sportbewertung', 'Frontend-Entwicklung · React-Migration & Echtzeitbewertung'], zh: ['AI 体育测评', '前端开发 · React 迁移与实时测评'] },
  'low-code-platform': { de: ['Low-Code-Plattform', 'Frontend-Entwicklung · Zusammengesetzte Komponenten & Themes'], zh: ['低代码平台', '前端开发 · 复合组件与主题'] },
  'operations-monitoring': { de: ['Komponenten & Arbeitsabläufe', 'Frontend-Entwicklung · Komponenten- und Workflow-Design'], zh: ['组件库与业务流程', '前端开发 · 复合组件与工作流设计'] },
  'ronghe-pay': { de: ['Ronghe Pay', 'Frontend-Entwicklung · Upgrade und laufende Integrationen'], zh: ['融和支付', '前端开发 · 产品升级与持续集成'] },
  'mountain-chess': { de: ['Mountain Chess', 'Eigenständige Entwicklung · Produkt, Oberfläche und Spiellogik'], zh: ['山间国际象棋', '独立开发 · 产品、界面与游戏逻辑'] },
  'pfand-pause': { de: ['Pfand Pause', 'Eigenständige Entwicklung · Recherche, Spieldesign und Veröffentlichung'], zh: ['Pfand Pause', '独立开发 · 调研、游戏设计、开发与发布'] },
  'smart-city-dashboards': { de: ['Smart-City-Dashboards', 'Alleinige Frontend-Entwicklung des ersten Dashboards · Regionale Bereitstellung'], zh: ['智慧城市大屏', '首个大屏的独立前端开发 · 区域交付'] },
  'glp-sme-financing': { de: ['KMU-Finanzierung', 'React-Frontend-Entwicklung'], zh: ['中小企业融资', 'React 前端开发'] },
  'running-mini-program': { de: ['Schulsportplattform', 'Frontend-Entwicklung · Schüler-Mini-Programm & Lehrer-Dashboard'], zh: ['学生运动平台', '前端开发 · 学生小程序与教师管理端'] },
  'weibo-deleter': { de: ['Weibo Deleter', 'Eigenständige Entwicklung'], zh: ['微博批量删除', '独立开发'] },
  'medical-curriculum': { de: ['PKU Public-Health-Curriculum', 'Alleinige Frontend-Entwicklung · Ein Backend-Kollege'], zh: ['北大公共卫生课程', '独立前端开发 · 一位后端协作者'] },
  'catch-that-train': { de: ['Catch That Train!', 'Eigenständige Entwicklung'], zh: ['赶上那班火车！', '独立开发'] },
  'love-story-theater': { de: ['Love Story Theater', 'Eigenständige Fullstack-Entwicklung'], zh: ['Love Story Theater', '独立全栈开发'] },
  wordweave: { de: ['Weavie', 'Eigenständige Fullstack-Entwicklung · Web-App und Browsererweiterung'], zh: ['Weavie', '独立全栈开发 · 网页应用与浏览器扩展'] },
};
for (const project of projects) {
  const label = projectLabels[project.slug];
  translations[project.title] = { de: label.de[0], zh: label.zh[0] };
  translations[project.graphTitle ?? project.title] = translations[project.title];
  translations[project.role] = { de: label.de[1], zh: label.zh[1] };
}
Object.assign(translations, {
  'My work': { de: 'Meine Projekte', zh: '我的项目' },
  'OpenStreetMap geography · The circle marks a city area, not an office.': { de: 'OpenStreetMap · Der Kreis markiert ein Stadtgebiet, kein Büro.', zh: 'OpenStreetMap 地理数据 · 圆圈标记城市区域，并非办公室。' },
  'Places I’ve lived and worked · Overview not to scale · Munich is my current base.': { de: 'Meine Wohn- und Arbeitsorte · Übersicht nicht maßstabsgetreu · Aktuell lebe ich in München.', zh: '我生活和工作过的地方 · 总览非等比例 · 目前住在慕尼黑。' },
  'The overview map could not load. Select a place to open its area map and story.': { de: 'Die Übersichtskarte konnte nicht geladen werden. Wähle einen Ort für die Umgebungskarte und Geschichte.', zh: '总览地图加载失败，可以选择地点查看区域地图和故事。' },
});

// Short engineering labels use the same dictionary in the list and the 3D scene.
const technicalLabels = `API platform ownership|Verantwortung für die API-Plattform|负责 API 平台
React frontend delivery|React-Frontend-Bereitstellung|React 前端交付
Typed frontend implementation|Typisierte Frontend-Implementierung|类型化前端实现
Online API debugging|Online-API-Debugging|在线 API 调试
Request and response integration|Anbindung von Anfragen und Antworten|请求与响应集成
Application management|Anwendungsverwaltung|应用管理
Developer workflows|Entwicklerabläufe|开发者工作流程
Plant and device interfaces|Anlagen- und Geräteoberflächen|电站与设备界面
European product adaptation|Anpassung für Europa|欧洲产品适配
Typed business interfaces|Typisierte Geschäftsoberflächen|类型化业务界面
Data-access workflows|Datenzugriffsabläufe|数据访问流程
China-to-Europe frontend migration|Frontend-Migration China–Europa|中国到欧洲的前端迁移
Regional routing and country rules|Regionale Routen und Länderregeln|区域路由与国家规则
Numbers, time zones and service dependencies|Zahlen, Zeitzonen und Dienstabhängigkeiten|数字、时区与服务依赖
Plant feature configuration|Anlagenfunktionen konfigurieren|电站功能配置
Device parameter settings|Geräteparameter einstellen|设备参数设置
Country, firmware and protocol capabilities|Länder-, Firmware- und Protokollfunktionen|国家、固件与协议能力
CSS-in-JS business interfaces|Geschäftsoberflächen mit CSS-in-JS|CSS-in-JS 业务界面
React map experience|Kartenoberfläche mit React|React 地图交互
Server-side rendering|Serverseitiges Rendering|服务端渲染
Backend development|Backend-Entwicklung|后端开发
Data import workflows|Datenimportabläufe|数据导入流程
500+ curated venues|Über 500 kuratierte Orte|500 多个精选地点
Data access policies|Datenzugriffsregeln|数据访问策略
Server-rendered web experience|Serverseitig gerenderte Weboberfläche|服务端渲染的网页体验
Initial web SDK|Erstes Web-SDK|初版网页 SDK
Third-party website embedding|Einbettung in externe Websites|第三方网站嵌入
jQuery-to-React code migration|Migration von jQuery zu React|jQuery 到 React 的代码迁移
React training and exam interfaces|Trainings- und Prüfungsoberflächen mit React|React 训练与考试界面
TV-based presentation|Darstellung auf TV-Geräten|电视端展示
Canvas drawing and manipulation|Zeichnen und Bearbeiten mit Canvas|Canvas 绘制与操作
Visual feedback presentation|Visuelle Rückmeldungen|视觉反馈展示
Camera capture|Kameraaufnahme|摄像头采集
Video-stream transmission to backend AI|Videostreams an die Backend-KI|向后端 AI 传输视频流
Scaling from 2 to 8 camera inputs|Erweiterung von 2 auf 8 Kameras|摄像头输入由 2 路扩展至 8 路
Real-time scoring data|Bewertungsdaten in Echtzeit|实时评分数据
Frontend result updates|Ergebnisaktualisierung im Frontend|前端成绩更新
Audio-visual synchronization|Synchronisierung von Bild und Ton|音视频同步
Post-training spoken results|Gesprochene Ergebnisse nach dem Training|训练后语音播报成绩
Multiple simultaneous participants|Mehrere Teilnehmende gleichzeitig|多人同时参与
Face-recognition integration|Anbindung der Gesichtserkennung|人脸识别集成
Individual score presentation|Individuelle Ergebnisanzeige|个人成绩展示
Vue 3 internal platform|Interne Vue-3-Plattform|Vue 3 内部平台
Vue 2 integration into the company system|Vue-2-Anbindung ans Unternehmenssystem|Vue 2 接入公司系统
Composite components|Zusammengesetzte Komponenten|复合组件
Component data flow|Datenfluss zwischen Komponenten|组件数据流
Drag-and-drop hierarchy|Drag-and-drop-Hierarchie|拖拽层级
Nested page configuration|Verschachtelte Seitenkonfiguration|嵌套页面配置
One-click theme switching|Theme-Wechsel mit einem Klick|一键主题切换
Component-library development|Entwicklung der Komponentenbibliothek|组件库开发
Reusable UI building blocks|Wiederverwendbare UI-Bausteine|可复用 UI 组件
Shared enterprise interfaces|Gemeinsame Unternehmensoberflächen|共享企业界面
Work-order system interfaces|Auftragsoberflächen|工单系统界面
Business workflow understanding|Verständnis der Geschäftsabläufe|理解业务流程
Restricted intranet debugging|Debugging im eingeschränkten Intranet|受限内网调试
API requests, Cookies and permissions|API-Anfragen, Cookies und Berechtigungen|API 请求、Cookie 与权限
Vue 2 frontend rebuild|Vue-2-Frontend-Upgrade|Vue 2 前端升级
PHP-based product upgrade|Upgrade eines PHP-basierten Produkts|PHP 产品升级
Insurer and bank configuration|Konfiguration für Versicherer und Banken|保险公司与银行配置
Bank-specific response fields|Bankspezifische Antwortfelder|银行特定响应字段
Real-time payment safeguards|Schutzmechanismen für Echtzeitzahlungen|实时支付防护
Duplicate-payment prevention|Doppelte Zahlungen verhindern|防止重复支付
Large-data rendering optimization|Rendering großer Datenmengen optimieren|大数据量渲染优化
Collections, payouts and reconciliation|Einzüge, Auszahlungen und Abgleich|收款、付款与对账
Responsive board and game controls|Responsives Brett und Spielsteuerung|响应式棋盘与游戏控制
No framework or runtime dependencies|Ohne Framework- oder Laufzeitabhängigkeiten|无框架或运行时依赖
Versioned asset caching|Versionierter Ressourcen-Cache|版本化资源缓存
Offline-readiness checks|Offline-Verfügbarkeit prüfen|离线就绪检查
Legal moves and game outcomes|Gültige Züge und Spielausgänge|合法走法与对局结果
Local search with three difficulty settings|Lokale Suche mit drei Schwierigkeitsstufen|三档难度的本地搜索
Save and resume on the same device|Auf demselben Gerät speichern und fortsetzen|同设备存档与继续
Chinese, English and German interfaces|Oberflächen auf Chinesisch, Englisch und Deutsch|中文、英文和德文界面
Independent product ownership|Eigenständige Produktverantwortung|独立负责产品
Responsive desktop and mobile interfaces|Responsive Desktop- und Handyoberflächen|响应式桌面与移动界面
Version 2.0 release|Veröffentlichung von Version 2.0|2.0 版本发布
Seven-slot matching rules|Zuordnungsregeln mit sieben Plätzen|七槽匹配规则
Twenty rounds with verified solution paths|Zwanzig Runden mit geprüften Lösungswegen|二十个验证过解法的关卡
Separate glass-sorting rules|Eigene Regeln für Glassortierung|独立玻璃分类规则
Original bottle and shop artwork|Eigene Flaschen- und Ladengrafiken|原创瓶子与商店美术
Touch and keyboard interaction|Touch- und Tastaturinteraktion|触屏与键盘交互
Animation-safe input queues|Animationssichere Eingabewarteschlangen|兼容动画的输入队列
English, German and Chinese|Englisch, Deutsch und Chinesisch|英文、德文和中文
Saved completed rounds and preferences|Gespeicherte Runden und Einstellungen|保存已完成关卡和偏好
Reduced motion and sound controls|Reduzierte Bewegung und Tonsteuerung|减少动态效果与声音控制
Map API integration|Karten-API-Anbindung|地图 API 集成
Geographic views within the dashboards|Geografische Ansichten im Dashboard|大屏内地理视图
Route tracking on maps|Routenverfolgung auf Karten|地图轨迹追踪
Sole frontend ownership of the initial dashboard|Alleinige Frontend-Verantwortung fürs erste Dashboard|独立负责首个大屏前端
Multiple regional dashboards|Mehrere regionale Dashboards|多区域大屏
Wuxi, Hainan and Taiyuan|Wuxi, Hainan und Taiyuan|无锡、海南与太原
Location-specific customizations|Ortsspezifische Anpassungen|区域定制
Chrome 54 compatibility|Chrome-54-Kompatibilität|Chrome 54 兼容
iframe integration|iframe-Anbindung|iframe 集成
Local cross-origin debugging|Lokales Cross-Origin-Debugging|本地跨域调试
React business interfaces|Geschäftsoberflächen mit React|React 业务界面
Business requirements to UI|Geschäftsanforderungen als Oberfläche|将业务需求转为界面
SME financing workflows|KMU-Finanzierungsabläufe|中小企业融资流程
Cross-region date and time context|Regionale Datums- und Zeitkontexte|跨区域日期与时间
Currency-aware financial presentation|Währungsabhängige Finanzdarstellung|适配币种的财务展示
Exchange-rate context|Wechselkurskontext|汇率处理
Accessibility improvements|Verbesserte Barrierefreiheit|无障碍改进
Product, backend and QA collaboration|Zusammenarbeit mit Produkt, Backend und QA|与产品、后端和 QA 协作
Student running and free-training interfaces|Lauf- und freie Trainingsoberflächen|学生跑步与自由训练界面
Phone-camera capture|Aufnahme mit der Handykamera|手机摄像头采集
Sit-ups, jumping jacks and squats|Sit-ups, Hampelmänner und Kniebeugen|仰卧起坐、开合跳与深蹲
Exercise statistics presentation|Trainingsstatistiken anzeigen|运动统计展示
Save training data under weak connectivity|Trainingsdaten bei schwachem Netz speichern|弱网保存训练数据
Deferred data uploads|Verzögerte Daten-Uploads|延迟数据上传
Peak running-period performance|Leistung zu Lauf-Spitzenzeiten|跑步高峰期性能
Frontend optimization|Frontend-Optimierung|前端优化
Student result management|Schülerergebnisse verwalten|学生成绩管理
Teacher score-report exports|Ergebnisexporte für Lehrkräfte|教师成绩报告导出
University and primary-school versions|Hochschul- und Grundschulversionen|高校与小学版本
Different AI movement criteria|Unterschiedliche KI-Bewegungskriterien|不同的 AI 动作判定标准
Adapted visual and spoken feedback|Angepasstes visuelles und gesprochenes Feedback|适配视觉与语音反馈
Post selection popup|Popup zur Beitragsauswahl|帖子选择弹窗
Progress and result messages|Fortschritts- und Ergebnismeldungen|进度与结果消息
Popup-to-content-script messaging|Nachrichten zwischen Popup und Content-Script|弹窗与内容脚本通信
Nested menu and confirmation handling|Verschachtelte Menüs und Bestätigungen|嵌套菜单与确认处理
Sequential batch operations|Sequenzielle Stapelverarbeitung|顺序批量操作
Adapting to Weibo UI changes|Anpassung an Weibo-UI-Änderungen|适配微博界面变化
Sole frontend ownership|Alleinige Frontend-Verantwortung|独立负责前端
Existing-system redesign|Neugestaltung eines bestehenden Systems|现有系统重新设计
Basic course-selection operations|Grundlegende Kurswahl|基础选课操作
Sphere-based 3D curriculum explorer|Kugelbasiertes 3D-Curriculum|球体式 3D 课程探索
Left-click, right-click and double-click|Links-, Rechts- und Doppelklick|左键、右键与双击
Free node dragging|Freies Ziehen der Knoten|自由拖拽节点
Majors and overlapping courses|Studiengänge und überlappende Kurse|专业与交叉课程
Shared courses|Gemeinsame Kurse|共享课程
Course-specific knowledge points|Kursspezifische Wissenspunkte|课程知识点
High-fidelity UI reproduction|Detailgetreue UI-Umsetzung|高还原度 UI 实现
Customized node labels|Angepasste Knotenbeschriftungen|自定义节点标签
Repeated-interaction stability|Stabilität bei wiederholter Interaktion|重复交互稳定性
Event-binding overhead|Aufwand der Ereignisbindung|事件绑定开销
Course browsing and selection interfaces|Kursübersicht und Kurswahl|课程浏览与选择界面
React game interfaces|Spieloberflächen mit React|React 游戏界面
SVG and CSS scenes|SVG- und CSS-Szenen|SVG 与 CSS 场景
Local achievements and result sharing|Lokale Erfolge und Ergebnisfreigabe|本地成就与结果分享
Journey state transitions|Reisezustandswechsel|旅程状态转换
Time and resource accounting|Zeit- und Ressourcenberechnung|时间与资源计算
Route forecasts|Routenvorschau|路线预估
Touch and keyboard controls|Touch- und Tastatursteuerung|触屏与键盘控制
Hongqiao student entrance scenes|Hongqiao-Eingangsszenen für Schüler|虹桥学生进站场景
Interrupted-input cleanup|Unterbrochene Eingaben bereinigen|中断输入清理
English and Chinese presentation|Englische und chinesische Darstellung|中英文展示
State-preserving language switching|Sprachwechsel ohne Zustandsverlust|保留状态的语言切换
Reproducible engine tests and simulations|Reproduzierbare Engine-Tests und Simulationen|可重复的引擎测试与模拟
Conversational React interface|React-Gesprächsoberfläche|React 对话界面
Separate frontend application|Eigenständige Frontend-Anwendung|独立前端应用
Typed UI state|Typisierter UI-Zustand|类型化 UI 状态
Material UI components|Material-UI-Komponenten|Material UI 组件
JSON API routes|JSON-API-Routen|JSON API 路由
Backend model integration|Modellanbindung im Backend|后端模型集成
Contextual follow-up questions|Kontextbezogene Rückfragen|基于语境的追问
Story-generation prompts|Prompts zur Geschichtenerstellung|故事生成提示词
English, Chinese and German|Englisch, Chinesisch und Deutsch|英文、中文和德文
Localized question pools|Lokalisierte Fragenpools|本地化问题库
Reading, listening and speaking interfaces|Lese-, Hör- und Sprechoberflächen|阅读、听力与口语界面
Next.js pages and server API routes|Next.js-Seiten und Server-API-Routen|Next.js 页面与服务端 API 路由
Desktop word popovers and mobile word cards|Wort-Popover am Desktop und Wortkarten am Handy|桌面单词浮层与移动单词卡
Structured model-output validation|Strukturierte Modellantworten prüfen|结构化模型输出校验
Stable paragraph alignment|Stabile Absatzzuordnung|稳定段落对齐
Protected Markdown, code and links|Geschütztes Markdown, Code und Links|保护 Markdown、代码与链接
Earlier private-workspace schema and migrations|Frühere private Arbeitsbereichsschemas und Migrationen|早期私有工作区结构与迁移
Transactional article versions|Transaktionale Artikelversionen|事务化文章版本
Server-side quotas and idempotency|Serverseitige Kontingente und Idempotenz|服务端额度与幂等性
Learner-supplied model credentials|Eigene Modellzugangsdaten der Lernenden|学习者自备模型凭证
Bounded parallel generation and retries|Begrenzte parallele Generierung und Wiederholungen|有界并行生成与重试
Validated output before saving|Ausgaben vor dem Speichern prüfen|保存前校验输出
Progressive translation of English and German pages|Englische und deutsche Seiten abschnittsweise übersetzen|英语和德语网页随滚动逐段翻译
Local notebook with JSON backups|Lokales Vokabelheft mit JSON-Backup|本地生词本与 JSON 备份
Session-only keys and bounded local caching|Sitzungsbezogene Schlüssel und begrenzter lokaler Cache|仅会话内密钥与有界本地缓存
Browser-local articles and audio|Artikel und Audio lokal im Browser|浏览器本地文章与音频
Shared web vocabulary and learning progress|Gemeinsamer Wortschatz und Lernfortschritt im Web|共享网页词汇与学习进度
Local persistence without an account|Lokales Speichern ohne Konto|无需账户的本地持久化
One translation for three reading levels|Eine Übersetzung für drei Lesestufen|一次翻译生成三档双语读本
Independent review with Terra|Unabhängige Prüfung durch Terra|Terra 独立审校
Zod and paragraph alignment checks|Zod-Prüfung und Absatzabgleich|Zod 结构校验与段落对齐
Weekly selection of licensed articles|Wöchentliche Auswahl lizenzierter Artikel|每周自动筛选授权文章
Independent releases on daily-content|Einzelveröffentlichung auf daily-content|在 daily-content 分支按篇发布
Deduplicated failure reports|Fehlermeldungen zusammenführen|同类故障合并到同一工单
Checkpoints per article and date|Zwischenstände je Artikel und Datum|按日期和文章保存断点
Local vocabulary IDs|Lokale Vergabe der Vokabel-IDs|本地分配词条 ID
Cumulative request limits|Gemeinsames Anfragelimit für alle Versuche|跨重试累计请求额度
SHA-256 verification before caching|SHA-256-Prüfung vor dem Speichern|缓存前核验 SHA-256
Refresh incomplete editions|Unvollständige Ausgaben aktualisieren|更新未出齐的当日内容`;
for (const row of technicalLabels.split('\n')) {
  const [en, de, zh] = row.split('|');
  translations[en] = { de, zh };
}
Object.assign(translations, {
  'My neighbourhood': { de: 'Mein Viertel', zh: '我住过的街区' },
  'Area view': { de: 'Umgebung', zh: '区域视图' },
  'Opening': { de: 'Karte wird geöffnet:', zh: '正在打开' },
  'Reset area view ↗': { de: 'Kartenausschnitt zurücksetzen ↗', zh: '重置区域视图 ↗' },
  'The area map could not load. You can still read the place story below or return to the growth map.': { de: 'Die Umgebungskarte konnte nicht geladen werden. Die Geschichte unten und die Übersichtskarte sind weiterhin verfügbar.', zh: '区域地图加载失败。你仍可以阅读下方的故事，或返回总览地图。' },
});
Object.assign(translations, {
  'Close preview': { de: 'Vorschau schließen', zh: '关闭预览' },
  'Pause name animation': { de: 'Namensanimation pausieren', zh: '暂停姓名滚动' },
  'Resume name animation': { de: 'Namensanimation fortsetzen', zh: '继续姓名滚动' },
  'Zoom in': { de: 'Vergrößern', zh: '放大' },
  'Zoom out': { de: 'Verkleinern', zh: '缩小' },
  'Reload page': { de: 'Seite neu laden', zh: '重新加载页面' },
  'Retry 3D view': { de: '3D-Ansicht erneut laden', zh: '重试 3D 视图' },
  'Platform tools': { de: 'Plattformwerkzeuge', zh: '平台功能' },
  'Plants & devices': { de: 'Anlagen & Geräte', zh: '电站与设备' },
  'Camera to feedback': { de: 'Von der Kamera zum Feedback', zh: '从采集到反馈' },
  'From 2 to 8 cameras': { de: 'Von 2 auf 8 Kameras', zh: '从两路到八路摄像头' },
  'Mobile interface': { de: 'Mobile Oberfläche', zh: '移动端界面' },
  'Workflow': { de: 'Ablauf', zh: '工作流程' },
  'Project outcome': { de: 'Projektergebnis', zh: '项目结果' },
  'Preparing the 3D constellation…': { de: 'Die 3D-Ansicht wird vorbereitet…', zh: '正在准备技术星空…' },
  'The 3D view is still loading. The project list remains available.': { de: 'Die 3D-Ansicht lädt noch. Die Projektliste ist weiterhin verfügbar.', zh: '3D 视图仍在加载，你可以先浏览项目列表。' },
  'This browser could not start the 3D graphics view. Check that hardware acceleration is enabled, or try another browser.': { de: 'Dieser Browser konnte die 3D-Ansicht nicht starten. Prüfe, ob die Hardwarebeschleunigung aktiviert ist, oder versuche einen anderen Browser.', zh: '浏览器无法启动 3D 视图。请检查硬件加速是否开启，或换一个浏览器试试。' },
  'The browser interrupted the 3D graphics view. Try loading it again.': { de: 'Der Browser hat die 3D-Ansicht unterbrochen. Versuche, sie erneut zu laden.', zh: '浏览器中断了 3D 视图，请尝试重新加载。' },
  'The 3D files could not be downloaded. Check your connection and reload the page.': { de: 'Die 3D-Dateien konnten nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.', zh: '3D 文件下载失败，请检查网络连接并刷新页面。' },
  'The 3D scene encountered an error. You can retry or use the project list.': { de: 'In der 3D-Ansicht ist ein Fehler aufgetreten. Versuche es erneut oder nutze die Projektliste.', zh: '3D 场景出现错误，你可以重试或使用项目列表。' },
});
