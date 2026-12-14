import { projects } from './projects';

export const smartCityCaseTranslations: Record<string, { de: string; zh: string }> = {
  'The shared view': { de: 'Das gemeinsame Lagebild', zh: '大屏的作用' },
  'Charts, maps & my role': { de: 'Diagramme, Karten & mein Beitrag', zh: '图表、地图与我的工作' },
  'A shared view of city operations': { de: 'Ein gemeinsames Bild des Stadtbetriebs', zh: '把城市运行情况放在同一张大屏上' },
  'Explore the large screen': { de: 'Die Großanzeige erkunden', zh: '了解大屏的各个部分' },
  'Whole display': { de: 'Gesamtansicht', zh: '大屏全貌' },
  'ECharts charts': { de: 'ECharts-Diagramme', zh: 'ECharts 图表' },
  'Maps & routes': { de: 'Karten & Routen', zh: '地图与轨迹' },
  'One screen, shared context': { de: 'Ein Bildschirm, ein gemeinsamer Kontext', zh: '共同看见同一份运行信息' },
  'Patterns and comparisons': { de: 'Verläufe und Vergleiche', zh: '看清变化与数据对比' },
  'Location and movement': { de: 'Standorte und Bewegungen', zh: '把位置与移动路径联系起来' },
  'Charts make changes and comparisons easier to read. On a shared display, clear labels, visual hierarchy and consistent colour help people follow the same information.': { de: 'Diagramme machen Veränderungen und Vergleiche leichter lesbar. Auf einer gemeinsamen Anzeige helfen klare Beschriftungen, visuelle Hierarchie und konsistente Farben dabei, dieselben Informationen zu erfassen.', zh: '图表让数据变化和对比更容易理解。在多人共同查看的大屏上，清晰的标签、视觉层级和统一的色彩能帮助大家快速读懂同一份信息。' },
  'The map gives information a location; route tracking adds the path of movement. Together, they connect the dashboard’s data to the places and journeys it describes.': { de: 'Die Karte verortet Informationen; die Routenverfolgung ergänzt Bewegungsverläufe. Gemeinsam verbinden sie die Dashboard-Daten mit den dargestellten Orten und Wegen.', zh: '地图说明信息发生在哪里，轨迹追踪补充移动路径，让大屏上的数据与实际地点、行进过程联系起来。' },
  'The large screen is a shared point of reference for people working together.': { de: 'Die Großanzeige dient als gemeinsamer Bezugspunkt für die Zusammenarbeit.', zh: '大屏让现场人员围绕同一个运行视图沟通与协作。' },
  'Read the pattern, then use the map to understand its location.': { de: 'Den Verlauf erkennen und über die Karte räumlich einordnen.', zh: '先看变化和对比，再结合地图理解它们发生在哪里。' },
  'Read the location and route alongside the chart context.': { de: 'Standort und Route zusammen mit den Diagrammen betrachten.', zh: '将位置、路线与图表信息放在一起理解。' },
  'City operations overview': { de: 'Stadtbetrieb im Überblick', zh: '城市运行总览' },
  'Trends': { de: 'Verläufe', zh: '变化趋势' },
  'Comparisons': { de: 'Vergleiche', zh: '数据对比' },
  'Map APIs': { de: 'Karten-APIs', zh: '地图 API' },
  'Locations & routes': { de: 'Standorte & Routen', zh: '位置与轨迹' },
  'Route tracking': { de: 'Routenverfolgung', zh: '轨迹追踪' },
  'Illustrative dashboard · Sample data and schematic geography': { de: 'Schematische Dashboard-Darstellung · Beispieldaten und schematische Karte', zh: '大屏功能示意 · 使用示例数据与示意地图' },
  'From the first dashboard to regional versions': { de: 'Vom ersten Dashboard zu regionalen Varianten', zh: '从独立完成首个大屏，到多个区域版本' },
  'ECharts visualisation': { de: 'Visualisierung mit ECharts', zh: 'ECharts 数据可视化' },
  'Map APIs & route tracking': { de: 'Karten-APIs & Routenverfolgung', zh: '地图 API 与轨迹追踪' },
  'Shared dashboard foundation': { de: 'Gemeinsame Dashboard-Basis', zh: '共用大屏基础' },
  'One foundation, regional requirements': { de: 'Eine Basis, regionale Anforderungen', zh: '同一套基础，适配不同区域需求' },
  'Wuxi': { de: 'Wuxi', zh: '无锡' },
  'Hainan': { de: 'Hainan', zh: '海南' },
  'Taiyuan': { de: 'Taiyuan', zh: '太原' },
  'The locations shared a dashboard foundation but needed different customizations. The frontend also had to fit existing host systems and the browser versions actually used on site.': { de: 'Die Standorte nutzten dieselbe Dashboard-Basis, benötigten aber unterschiedliche Anpassungen. Das Frontend musste außerdem zu den vorhandenen Hostsystemen und den vor Ort tatsächlich eingesetzten Browserversionen passen.', zh: '这些区域版本共用一套大屏基础，同时需要满足各自的定制需求。前端还要适配已有的宿主系统和现场实际使用的浏览器版本。' },
  'Host systems and older browsers': { de: 'Hostsysteme und ältere Browser', zh: '宿主系统集成与旧浏览器兼容' },
  'ECharts visualisations': { de: 'ECharts-Visualisierungen', zh: 'ECharts 数据可视化' },
  'Charts within the large-screen dashboard': { de: 'Diagramme innerhalb der Großanzeige', zh: '大屏内的数据图表' },
};

const project = projects.find(item => item.slug === 'smart-city-dashboards')!;
smartCityCaseTranslations[project.problem] = {
  de: 'Eine Großanzeige vereint Betriebsdaten, Standorte und Routen in einer gemeinsamen Ansicht. Teams vor Ort erhalten damit eine gemeinsame Grundlage, um die Situation zu erfassen, Veränderungen zu besprechen und genauer zu betrachtende Bereiche zu bestimmen.',
  zh: '大屏将运行数据、地理位置和路线集中呈现，为现场团队提供共同的信息视图，帮助大家理解当前情况、交流变化，并判断哪些部分需要进一步关注。',
};
const responsibilities = [
  { de: 'Das erste Dashboard bei Longshine entwickelte ich allein im Frontend. Anschließend lieferte ich regionale Varianten für Wuxi, Hainan und Taiyuan.', zh: '在朗新，我独立完成了首个大屏的前端开发，随后交付无锡、海南和太原的区域版本。' },
  { de: 'Ich entwickelte ECharts-Visualisierungen als Teil des Großbildschirm-Frontends und stellte Betriebsdaten neben der Karte dar.', zh: '我使用 ECharts 开发大屏图表，将运行数据与地图信息共同呈现。' },
  { de: 'Ich integrierte Karten-APIs und kartenbasierte Routenverfolgung in die Großbildschirm-Oberflächen.', zh: '集成地图 API，并在大屏中实现基于地图的轨迹追踪。' },
  { de: 'Ich bearbeitete die Einbettung in Hostsysteme und die Anforderungen an die Browserkompatibilität.', zh: '处理宿主系统嵌入和浏览器兼容要求。' },
];
project.responsibilities.forEach((text, index) => { smartCityCaseTranslations[text] = responsibilities[index]; });
const decisions = [
  { title: { de: 'Die gemeinsame Basis regional weiterverwenden', zh: '在区域版本中保留共用基础' }, text: { de: 'Die Implementierungen für Wuxi, Hainan und Taiyuan bauten auf derselben Grundlage auf. Regionale Anpassungen mussten diese gemeinsame Struktur beibehalten und zugleich die Anforderungen des jeweiligen Standorts berücksichtigen.', zh: '无锡、海南和太原的实现基于同一套基础。区域定制需要沿用共用结构，同时满足各地的具体需求。' } },
  { title: { de: 'Innerhalb der iframe-Grenzen arbeiten', zh: '处理 iframe 嵌入边界' }, text: { de: 'Ein Dashboard wurde per iframe in ein vorhandenes System eingebettet. Ich löste lokale Cross-Origin-Probleme innerhalb der Grenzen der Same-Origin-Policy des Browsers, damit Entwicklung und Integration mit dem Hostsystem funktionierten.', zh: '其中一个大屏通过 iframe 嵌入已有系统。我在浏览器同源策略的约束下解决本地跨域调试问题，使开发和集成能够配合宿主系统运行。' } },
  {
    title: { de: 'Gezielte Anpassung für Chrome 54', zh: 'Chrome 54 兼容性改造' },
    text: {
      de: '2021 musste eines unserer Dashboards vor Ort noch unter Chrome 54 laufen. Ein Teil des Frontends nutzte Funktionen, die der Browser nicht unterstützte. Ich schrieb nur diesen Teil mit den verfügbaren Browserfunktionen neu. Die Dashboards für Wuxi, Hainan und Taiyuan behielten so ihre gemeinsame Codebasis.\n\nEin leeres Diagramm kann den Eindruck erwecken, es sei nichts passiert. Ich würde zuerst prüfen, ob der Browser die Datenanfrage gesendet hat. Falls nicht, würde ich in der Konsole nach Fehlern beim Laden oder Initialisieren des Moduls suchen. Enthält die Antwort Datensätze, würde ich deren Verarbeitung bis zum ersten Aufruf von setOption in ECharts verfolgen.',
      zh: '2021 年交付智慧城市大屏时，现场仍要求支持 Chrome 54。原来的部分前端逻辑依赖这个版本不支持的功能。我把这部分改用旧版浏览器支持的方式重新实现，保留了无锡、海南和太原三个版本共用的其余代码。\n\n大屏上的图表一片空白，现场人员很容易以为当天没有业务发生。遇到这种情况，我会先看浏览器有没有发出数据请求。如果没有，就从控制台排查模块加载和初始化时的错误。如果响应里已经有数据，我会沿着数据转换过程，检查第一次调用 ECharts 的 setOption 时传入了什么。',
    },
  },
];
project.decisions.forEach((decision, index) => {
  smartCityCaseTranslations[decision.title] = decisions[index].title;
  smartCityCaseTranslations[decision.text] = decisions[index].text;
});
