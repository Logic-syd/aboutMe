import { projects } from './projects';

const map = projects.find(project => project.slug === 'discovery-map')!;
const weibo = projects.find(project => project.slug === 'weibo-deleter')!;
const theater = projects.find(project => project.slug === 'love-story-theater')!;
const wordweave = projects.find(project => project.slug === 'wordweave')!;
const [reading, listening, speaking] = wordweave.screenshots!;
const [wordCard, readAlong] = wordweave.mobileScreenshots!;

export const personalReaderTranslations: Record<string, { de: string; zh: string }> = {
  'Testing & reliability': { de: 'Tests und Zuverlässigkeit', zh: '测试与可靠性' },
  'Publishing, testing and accessibility': { de: 'Veröffentlichung, Tests und Barrierefreiheit', zh: '发布、测试与无障碍' },
  'Daily publishing': { de: 'Tägliche Ausgabe', zh: '每日发布' },
  'Resuming a partially published edition': { de: 'Eine unvollständige Ausgabe ergänzen', zh: '只补发缺失的文章' },
  'I built a TypeScript publishing workflow in GitHub Actions that saves progress separately for each article. When one article passed review and the other stalled, I resumed the unfinished article from its checkpoint. Three more model calls completed that edition without changing the article already online.': { de: 'Für die tägliche Veröffentlichung entwickelte ich mit TypeScript und GitHub Actions einen Ablauf, der den Fortschritt pro Artikel speichert. Als ein Artikel bereits online war und der zweite festhing, setzte ich am letzten gespeicherten Stand an. Drei weitere Modellaufrufe reichten für diese Ausgabe aus. Der veröffentlichte Artikel blieb unverändert.', zh: '我用 TypeScript 和 GitHub Actions 实现每日发布，按文章分别保存进度。有一期的两篇文章中，一篇已经通过审校并上线，另一篇中途失败。我从检查点恢复未完成的文章，只追加三次模型调用就补齐了这一期，已经上线的文章保持原样。' },
  'Duplicate grading': { de: 'Doppelte Bewertung', zh: '重复评分' },
  'Preventing duplicate model calls': { de: 'Doppelte Modellaufrufe vermeiden', zh: '避免重复调用评分模型' },
  'In the earlier server-backed version of Wordweave, I used Prisma transactions and PostgreSQL transaction-level advisory locks to prevent duplicate grading. My integration test verifies that a concurrent request returns HTTP 409 and a later retry reuses the saved grade. The mock model provider receives exactly one call.': { de: 'In der früheren Serverversion von Wordweave verhinderte ich mit Prisma-Transaktionen und transaktionsgebundenen Advisory Locks in PostgreSQL doppelte Modellaufrufe bei der Bewertung. Mein Integrationstest schickt dieselbe Anfrage während der Verarbeitung erneut und prüft auf HTTP 409. Eine spätere Anfrage nutzt das gespeicherte Ergebnis. Der simulierte Modelldienst wird genau einmal aufgerufen.', zh: '在 Wordweave 早期服务端版本中，我用 Prisma 事务和 PostgreSQL 事务级咨询锁（advisory lock）避免重复评分消耗额外的模型额度。集成测试在第一次请求尚未结束时再次提交，验证重复请求返回 HTTP 409。等首次评分完成后再提交，系统复用缓存结果。测试中的模拟模型服务只被调用了一次。' },
  'Translation gaps': { de: 'Fehlende Absätze', zh: '缺失译文' },
  'When HTTP 200 hides a missing translation': { de: 'Wenn trotz HTTP 200 eine Übersetzung fehlt', zh: '请求成功，译文却少了一段' },
  'A model can return HTTP 200 and still decline to translate part of an article. I wrote Vitest tests to check that translated paragraphs stay in place, untranslated passages retain the original text and a fully refused response never replaces a valid article.': { de: 'Auch bei HTTP 200 kann ein Modell die Übersetzung einzelner Absätze ablehnen. Mit Vitest prüfte ich, dass übersetzte Absätze an ihrer Stelle bleiben und bei fehlender Übersetzung der Originaltext sichtbar bleibt. Lehnt das Modell den gesamten Text ab, bleibt die gültige Fassung erhalten.', zh: '模型返回 HTTP 200 时，仍可能拒绝翻译某些段落。我用 Vitest 验证已翻译的段落能保留在原位置，未译的部分仍显示原文。整篇被拒绝时，原有的有效文章也不会被覆盖。' },
  'Page reloads': { de: 'Neuladen', zh: '刷新恢复' },
  'Reloading without submitting twice': { de: 'Nach dem Neuladen ohne doppelte Anfrage fortfahren', zh: '刷新后恢复任务，避免重复提交' },
  'I wrote Playwright tests that reload the page while an article is being generated and check that the task resumes without a second submission. I also simulated malformed model responses to verify that readers could still use the previous article.': { de: 'Mit Playwright lud ich die Seite während der Artikelerstellung neu und prüfte, dass die Aufgabe ohne einen zweiten Auftrag fortgesetzt wird. Außerdem simulierte ich fehlerhaft formatierte Modellantworten und prüfte, ob die bisherige Artikelfassung weiter nutzbar blieb.', zh: '我用 Playwright 编写了端到端测试，在文章生成过程中刷新页面，验证任务能恢复且不会重复提交。我还模拟了格式错误的模型响应，验证读者仍能继续使用上一版文章。' },
  'Keyboard focus': { de: 'Tastaturfokus', zh: '键盘焦点' },
  'Returning to the word you were reading': { de: 'Zurück zum ausgewählten Wort', zh: '关掉词卡，回到刚才的单词' },
  'I used native HTML dialogs for word cards and added accessible names to the controls. When readers close a card, keyboard focus returns to the word they opened it from, so they can continue reading where they left off.': { de: 'Für die Wortkarten nutzte ich native HTML-Dialoge und gab den Bedienelementen zugängliche Namen. Beim Schließen der Karte kehrt der Tastaturfokus zum ausgewählten Wort zurück. So lässt sich direkt an derselben Stelle weiterlesen.', zh: '我用原生 HTML 对话框展示词卡，为控件添加了无障碍名称。读者关闭词卡后，键盘焦点回到刚才选中的单词，可以从原处继续阅读。' },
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

  [wordweave.shortTitle]: { de: 'Englisch und Deutsch im Alltag üben', zh: '在日常练习中学英语和德语' },
  [wordweave.category]: { de: 'Eigenes Produkt · Fullstack-App zum Sprachenlernen mit KI', zh: '独立产品 · AI 语言学习应用全栈开发' },
  'A tool for my own learning': { de: 'Ein Werkzeug für mein eigenes Lernen', zh: '给自己用的语言学习工具' },
  'The engineering behind the practice': { de: 'Wie die Übungen funktionieren', zh: '练习功能背后的技术设计' },
  [wordweave.problem]: {
    de: 'Beim Lesen möchte ich neue Ausdrücke im Zusammenhang lernen. In einer vollständigen Übersetzung verschwindet oft genau die Wendung, die ich lernen möchte. Einem einzelnen Wort fehlt der Satz dazu. Ich wollte beides beim Lesen im Blick haben und für später speichern können.',
    zh: '我学单词时，最有用的是把它和正在读的内容放在一起看。整篇翻译有时会盖住我想学的表达，单摘一个词，又丢了原句。我希望阅读时两者都能随手查到，遇到喜欢的表达还能存下来，以后再复习。',
  },
  [wordweave.responsibilities[0]]: {
    de: 'Mit Next.js und React entwickelte ich die Lese-, Hör- und Sprechübungen mit Tagesmaterial, Originalvergleich, Wortkarten im Kontext und Vokabelwiederholung.',
    zh: '用 Next.js 和 React 开发阅读、听力和口语练习，提供每日材料、原文对照、语境词卡和单词复习。',
  },
  [wordweave.responsibilities[1]]: {
    de: 'Artikel, importierte Audiodateien, Vokabeln und Lernfortschritt speichere ich über IndexedDB im Browser. Wer möchte, kann die KI mit einem eigenen Schlüssel nutzen.',
    zh: '通过 IndexedDB 在浏览器中保存文章、导入的音频、词汇和学习进度。学习者还可以用自己的密钥调用 AI。',
  },
  [wordweave.responsibilities[2]]: {
    de: 'Ich prüfe KI-Ergebnisse, begrenze Wiederholungsversuche und fange doppelte Anfragen ab. Das frühere Backend mit Prisma und PostgreSQL samt privaten API-Abläufen blieb erhalten.',
    zh: '校验生成结果、限制重试次数、处理重复请求，同时保留早期的 Prisma / PostgreSQL 后端和私有 API 流程。',
  },
  [wordweave.responsibilities[3]]: {
    de: 'Ich entwickelte eine Manifest-V3-Erweiterung mit kostenloser Übersetzung und optionaler KI. Sie zeigt fertige Absätze nach und nach an, kann den Originaltext wiederherstellen und begrenzt den lokalen Cache.',
    zh: '开发 Manifest V3 扩展，提供免费翻译和可选的 AI 功能。译文逐段显示，随时可以恢复原文，本地缓存设有容量上限。',
  },
  'Preserve the source': { de: 'Originaltext bewahren', zh: '保留原文结构' },
  [wordweave.decisions[0].text]: {
    de: 'Beim Einlesen von Markdown erhält jeder Absatz eine stabile ID. Codeblöcke gehen nicht an das Modell. Geschützte Platzhalter sichern Inline-Code und Links. Das Ergebnis muss Reihenfolge, IDs und geschützte Inhalte beibehalten, damit sich jeder Absatz direkt mit dem Original vergleichen lässt.',
    zh: '解析 Markdown 时，为每段分配稳定的 ID。代码块跳过模型处理，行内代码和链接用受保护的占位符替代。结果必须保留段落顺序、ID 和受保护的内容，方便读者逐段对照原文。',
  },
  'Browser-local learning': { de: 'Lerndaten im Browser', zh: '学习记录保存在浏览器里' },
  [wordweave.decisions[1].text]: {
    de: 'Artikel, importierte Audiodateien, Vokabeln und Übungen bleiben im Browser. Lesen, Hören und Sprechen nutzen innerhalb derselben Web-Origin einen gemeinsamen Wortschatz mit Bedeutungen und Originalsätzen. Wann ein Wort wiederkommt, hängt von der eigenen Einschätzung beim Üben ab. Ein gelesener Artikel zählt dafür nicht. Eine automatische Synchronisierung mit der Erweiterung oder anderen Geräten gibt es nicht.',
    zh: '网页应用把文章、导入的音频、词汇和练习记录保存在浏览器中。同源页面里的阅读、听力和口语练习共用一个词库，每个词都保留释义和原句。间隔复习根据学习者每次复习时的选择来安排，读完文章不会自动把单词标为已掌握。扩展和网站之间、不同设备之间都不会自动同步。',
  },
  'Bound model work': { de: 'KI-Anfragen begrenzen', zh: '控制模型请求量' },
  [wordweave.decisions[2].text]: {
    de: 'Auf Wunsch gehen Anfragen mit eigenem Schlüssel direkt an den gewählten KI-Anbieter. Vor dem Speichern prüfe ich die Struktur mit Zod. Dazu kommen Prüfungen für Absätze, Code und Vokabeln. Lange Texte bearbeite ich abschnittsweise mit begrenzter Parallelität und wenigen Wiederholungen. Die Reihenfolge bleibt erhalten. Sperren verhindern doppelte Anfragen aus anderen Tabs. Bei Fehlern bleiben Original und letzte erfolgreiche Fassung erhalten.',
    zh: '启用 AI 后，请求使用学习者自己的密钥，直接发给选定的服务商。保存前先用 Zod 校验结构，再检查段落、代码和词汇。长文分块并行处理，限制并发量和重试次数，再按原顺序合并。跨标签页加锁可以防止重复生成。重新生成失败时，原文和上次成功的版本都会保留。',
  },
  'Listening and speaking': { de: 'Hören und Sprechen', zh: '听力和口语练习' },
  [wordweave.decisions[3].text]: {
    de: 'Für Hörübungen lässt sich eine Audiodatei mit oder ohne Transkript importieren und in IndexedDB speichern. Man kann Notizen machen und sein Diktat mit dem Text vergleichen. Read Along führt Satz für Satz durch die Sprechübung. Auch Aufnahme und Wiedergabe sind möglich. Die Sprachausgabe nutzt installierte Stimmen. Automatische Transkription, Aussprachebewertung und Akzentkorrektur sind nicht vorgesehen.',
    zh: '听力练习可以导入本地音频，按需附上文本，还能做笔记、对照听写结果。导入的音频保存在 IndexedDB 中。Read Along 支持逐句跟读，口语练习也能录音和回放。系统朗读取决于设备已安装的语音。应用不提供自动转写、发音评分或口音矫正。',
  },
  'Extension boundaries': { de: 'Funktionsumfang der Erweiterung', zh: '浏览器扩展的功能范围' },
  [wordweave.decisions[4].text]: {
    de: 'Die Erweiterung funktioniert auf englischsprachigen Seiten. Kostenlose Übersetzung und KI sind getrennt wählbar. Fertige Absätze erscheinen nach und nach, der Originaltext lässt sich wiederherstellen. API-Schlüssel bleiben im geschützten Sitzungsspeicher, getrennt von den Content-Scripts. Ein begrenzter lokaler Cache vermeidet doppelte Arbeit. Die Entwicklungsversion hat keine gemeinsame Bibliothek mit der Website und keinen Kontoabgleich.',
    zh: '当前扩展适用于英文网页。免费翻译和 AI 功能可以分别选择，译文逐段显示，也能恢复原文。服务商密钥只保存在受信任的会话存储中，网页内容脚本无法读取。容量有限的本地缓存可减少重复处理。开发版暂未与网站共用资料库，也不支持账号同步。',
  },
  'Server-backed foundation': { de: 'Das frühere Backend', zh: '早期的服务端架构' },
  [wordweave.decisions[5].text]: {
    de: 'Der frühere private Arbeitsbereich nutzt Next.js-API-Routen, Prisma und PostgreSQL. Transaktionen speichern vollständige Artikelversionen. Generierungstoken verhindern, dass veraltete Ergebnisse neuere überschreiben. Datenbankgestützte Freigaben, atomare Nutzungszähler und Idempotenzschlüssel begrenzen die Serverlast. Schema, Migrationen und private API sind im Repository erhalten. Die öffentliche App speichert Lerndaten heute im Browser.',
    zh: '早期的私人工作区采用 Next.js API 路由、Prisma 和 PostgreSQL。事务负责保存完整的文章版本，生成令牌防止过期结果覆盖新版本。后端通过数据库管理的许可、原子用量计数器和幂等键控制服务器负载。仓库中仍保留数据模型、迁移历史和私有 API。当前公开版的学习数据保存在浏览器里。',
  },
  'Read in context': { de: 'Im Kontext lesen', zh: '结合语境阅读' },
  'Save vocabulary': { de: 'Vokabeln speichern', zh: '收藏单词' },
  'Listen + speak': { de: 'Hören und sprechen', zh: '练听力和口语' },

  // Here "Reading" names a learning mode, distinct from the open-card indicator.
  'Reading': { de: 'Lesen', zh: '阅读' },
  'Listening': { de: 'Hören', zh: '听力' },
  'Speaking': { de: 'Sprechen', zh: '口语' },
  'Word card': { de: 'Wortkarte', zh: '词卡' },
  'Speaking practice': { de: 'Sprechübung', zh: '口语练习' },
  [reading.alt]: {
    de: 'Zweisprachige Leseansicht von Wordweave mit Importleiste links, englischen Vokabeln im Kontext und Originalartikel.',
    zh: 'Wordweave 双语阅读界面，左侧是导入栏，正文区展示语境中的英语词汇和原文。',
  },
  [reading.caption]: {
    de: 'Lesen im Kontext · Lokale Aufnahme der aktuellen Version mit einem mitgelieferten Beispieltext.',
    zh: '语境阅读 · 使用内置示例，在本地运行当前源码版本截取。',
  },
  [listening.alt]: {
    de: 'Hörübung in Wordweave mit Materialeingang, Wiedergabesteuerung, Verständnisfrage und optionalem Transkript.',
    zh: 'Wordweave 听力练习界面，包含材料收件箱、播放控制、理解题和可选的听力文本。',
  },
  [listening.caption]: {
    de: 'Hörübung · Lokale Aufnahme der aktuellen Version mit einem mitgelieferten Beispiel.',
    zh: '听力练习 · 使用内置示例，在本地运行当前源码版本截取。',
  },
  [speaking.alt]: {
    de: 'Wordweave Read Along mit Artikeleingang und einer englischen Sprechübung zum satzweisen Mitlesen.',
    zh: 'Wordweave 的 Read Along 界面，展示文章收件箱和英语逐句跟读练习。',
  },
  [speaking.caption]: {
    de: 'Read Along · Lokale Aufnahme der aktuellen Version mit einer mitgelieferten Textpassage.',
    zh: 'Read Along 逐句跟读 · 使用内置短文，在本地运行当前源码版本截取。',
  },
  [wordCard.alt]: {
    de: 'Mobile Leseansicht von Wordweave mit einer Wortkarte im Kontext neben einem mitgelieferten Beispieltext.',
    zh: 'Wordweave 手机阅读界面，在内置示例文章旁显示语境词卡。',
  },
  [wordCard.caption]: { de: 'Mobile Wortkarte · Lokale Aufnahme der aktuellen Version.', zh: '手机词卡 · 在本地运行当前源码版本截取。' },
  [readAlong.alt]: {
    de: 'Mobile Ansicht von Wordweave Read Along mit englischem Text und Steuerelementen für einzelne Sätze.',
    zh: 'Wordweave 手机端 Read Along 界面，展示英文段落和逐句练习控件。',
  },
  [readAlong.caption]: { de: 'Read Along auf dem Smartphone · Lokale Aufnahme der aktuellen Version.', zh: '手机端逐句跟读 · 在本地运行当前源码版本截取。' },
  [wordweave.mobileDescription!]: {
    de: 'Auf dem Smartphone klappt die Seitenleiste beim Lesen ein. Die Wortkarten bleiben direkt am Text. Über Hören, Sprechen und Lesen wechselt man zwischen den Übungen der Web-App.',
    zh: '在手机上阅读时，侧栏会收起，词卡紧挨着正文显示。通过听力、口语和阅读三个入口，可以在网页应用的练习模式之间切换。',
  },
  'Read with contextual word cards.': { de: 'Wortkarten direkt im Text nutzen.', zh: '边读边看语境词卡。' },
  'Practise short passages sentence by sentence.': { de: 'Kurze Abschnitte Satz für Satz üben.', zh: '逐句练习短文。' },
  'Keep web vocabulary and progress in the current browser.': { de: 'Vokabeln und Fortschritt im aktuellen Browser speichern.', zh: '网页端的词汇和学习进度保存在当前浏览器里。' },
  'Wordweave source used for these captures': { de: 'Wordweave-Quellcode zu den Screenshots', zh: '生成这些截图所用的 Wordweave 源码' },
};
