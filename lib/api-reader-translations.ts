import { caseDemos, caseIntroductions } from './project-case-introductions';
import { projects } from './projects';

const project = projects.find(item => item.slug === 'renewable-energy-api')!;
const intro = caseIntroductions['renewable-energy-api'];
const demo = caseDemos['renewable-energy-api'];

export const apiReaderTranslations: Record<string, { de: string; zh: string }> = {
  [project.category]: { de: 'Energie · Entwicklerwerkzeuge', zh: '能源 · 开发者体验' },
  [project.shortTitle]: { de: 'API-Dokumentation, Zugriff und Debugging', zh: 'API 文档、接入与调试' },
  [intro.title]: { de: 'Dokumentation, Zugriff und Debugging.', zh: '文档、接入与调试。' },
  [intro.description]: {
    de: 'Eine eigene Plattform für APIs im Bereich erneuerbare Energien bündelt Dokumentation, App-Zugriff, Online-Debugging und Nutzungsdaten je Region.',
    zh: '这是一个独立的新能源 API 开发者平台，支持查阅文档、申请应用接入、在线调试接口和查看各区域站点的调用情况。',
  },
  [intro.role]: { de: 'Leitung des React-Frontends', zh: 'React 前端负责人' },
  [intro.contribution]: {
    de: 'Ich leite die Entwicklung des React-Frontends und den Rollout in Europa. Dazu gehören der Online-Debugger und die Oberflächen zur App-Verwaltung.',
    zh: '我负责 React 前端开发和欧洲站交付，工作包括在线调试器和应用管理界面。',
  },
  [demo.title]: { de: 'API-Debugger', zh: 'API 请求调试器' },
  [demo.description]: {
    de: 'Wähle einen Standort, prüfe die App-Rechte und sende eine Testanfrage. Probiere dann aus, was bei fehlender Berechtigung oder einem Timeout passiert.',
    zh: '选择站点，检查应用权限并发送示例请求。也可以试试应用没有权限或网关超时时会发生什么。',
  },
  'Platform at a glance': { de: 'Plattform im Überblick', zh: '平台概览' },
  'Configured sites': { de: 'Regionale Portale', zh: '已配置站点' },
  'China · International · Europe · Australia · India': { de: 'China · International · Europa · Australien · Indien', zh: '中国 · 国际 · 欧洲 · 澳大利亚 · 印度' },
  'Authorization paths': { de: 'Autorisierungswege', zh: '授权方式' },
  'User-level V1 · OAuth2 V2': { de: 'Nutzerbasiert V1 · OAuth2 V2', zh: '用户级授权 V1 · OAuth2 V2' },
  'API integration · Developer experience': { de: 'API-Integration · Entwicklererfahrung', zh: 'API 集成 · 开发者体验' },
  'Developer and operator tools': { de: 'Werkzeuge für Entwicklung und Betrieb', zh: '开发者与运营人员的工具' },
  'The platform includes API integration tools and interfaces for reviewing and managing access.': {
    de: 'Die Plattform bietet Werkzeuge für die API-Anbindung und Oberflächen zur Prüfung und Verwaltung von Zugriffsrechten.',
    zh: '平台为开发者提供 API 接入工具，也方便运营人员审核申请、管理访问权限。',
  },
  'For developers': { de: 'Für Entwickler', zh: '开发者' },
  'Documentation and API calls': { de: 'Dokumentation und API-Aufrufe', zh: '查阅文档与调用 API' },
  'Browse API documentation, create an application, obtain authorization, debug a request and inspect usage.': {
    de: 'Entwickler lesen die API-Dokumentation, erstellen eine App, beantragen Zugriff, testen Anfragen und prüfen die Nutzung.',
    zh: '查阅 API 文档、创建应用并获取授权，调试请求后还可以查看调用情况。',
  },
  'For operators': { de: 'Für den Betrieb', zh: '运营人员' },
  'Application and access management': { de: 'Apps und Zugriffsrechte verwalten', zh: '管理应用与访问权限' },
  'Review applications and manage API versions, plans, call logs and help content within the same frontend.': {
    de: 'Das Betriebsteam prüft Apps und verwaltet API-Versionen, Tarife, Aufrufprotokolle und Hilfetexte in derselben Oberfläche.',
    zh: '在同一个前端中审核应用，管理 API 版本、套餐、调用日志和帮助文档。',
  },
  'Applications connect API access with plans, allowlists, Webhook and MQTT settings. The frontend makes these relationships navigable.': {
    de: 'Zu jeder App lassen sich API-Zugriff, Tarif, Freigabelisten sowie Webhook- und MQTT-Einstellungen direkt aufrufen.',
    zh: '应用把 API 访问权限与套餐、白名单、Webhook 和 MQTT 设置关联起来。用户可以从应用进入各项配置。',
  },
  'Request routing, responses and permissions': { de: 'Routing, Antworten und Zugriffsrechte', zh: '请求路由、响应处理与权限控制' },
  'These interfaces share a request layer, but differ in their regional context, response handling and access rules.': {
    de: 'Portal und Debugger nutzen dieselbe Anfrageschicht. Je nach Region und Anwendung gelten unterschiedliche Regeln für Routing, Antworten und Zugriff.',
    zh: '门户与调试器共用请求层，但需要根据区域和使用场景分别处理请求路由、响应和访问权限。',
  },
  'API engineering topics': { de: 'Technische Details zur API', zh: 'API 技术细节' },
  'Regional request routing': { de: 'Anfragen je nach Region weiterleiten', zh: '按区域转发请求' },
  'The platform separates build configuration from the selected business site. Site initialization determines the default gateway; individual requests can override it, including registration against another server. The interface needs to make the target site explicit and send each request to the intended gateway.': {
    de: 'Unabhängig vom Build bestimmt der Standort beim Start das Standard-Gateway. Einzelne Anfragen können ein anderes Ziel haben, etwa bei der Registrierung auf einem anderen Server. Das Frontend zeigt das Ziel und wählt das passende Gateway.',
    zh: '构建配置和业务站点彼此独立。站点初始化时确定默认网关，单个请求可以改用其他网关，例如向另一台服务器发起注册。界面需要明确显示目标站点，并将请求发往对应的网关。',
  },
  'Portal and debugger': { de: 'Portal und Debugger', zh: '门户与调试器' },
  'Portal and debugger response contracts': { de: 'Antworten im Portal und im Debugger', zh: '门户与调试器的响应约定' },
  'Ordinary portal requests can use the shared encryption and response-handling path. The debugger reuses that request layer with application-level credentials, a permission check and a raw-response mode. Its request-body encryption is disabled for that flow; the ordinary portal result wrapper is bypassed.': {
    de: 'Das Portal kann Anfragen zentral verschlüsseln und Antworten aufbereiten. Der Debugger nutzt dieselbe Schicht mit App-Zugangsdaten und Rechteprüfung. Er verschlüsselt den Request-Body nicht und zeigt die Antwort im Originalformat.',
    zh: '普通门户请求可共用加密和响应处理逻辑。调试器复用请求层，使用应用凭据并检查权限。调试时关闭请求体加密，跳过门户的通用结果封装，直接展示原始响应。',
  },
  'Response handling': { de: 'Antwortverarbeitung', zh: '响应处理' },
  'HTTP and business errors': { de: 'HTTP- und Fachfehler', zh: 'HTTP 错误与业务错误' },
  'The API reports business outcomes through result_code and result_data. The default POST wrapper can resolve with an error value rather than reject the promise. Callers must inspect that outcome; debugging instead exposes the full response. Network failures and business failures require different UI states.': {
    de: 'Die API liefert result_code und result_data. Der POST-Wrapper kann ein Promise mit einem Fehlerwert erfüllen. Der Aufrufer muss den Wert prüfen. Der Debugger zeigt die ganze Antwort und unterscheidet Netzwerk- und Fachfehler.',
    zh: 'API 通过 result_code 和 result_data 返回业务结果。默认的 POST 封装可能将错误值作为 Promise 的正常返回值，调用方必须检查结果。调试器展示完整响应，并在界面上区分网络故障与业务错误。',
  },
  'Permissions': { de: 'Zugriffsrechte', zh: '访问权限' },
  'Frontend permissions and backend authorization': { de: 'Rechte im Frontend und im Backend', zh: '前端权限与后端授权' },
  'The frontend matches user permission codes to route metadata and registers the permitted pages. Menus and management entry points follow that context. Backend services remain responsible for identity, authorization and resource scope; hiding an action does not secure its API.': {
    de: 'Das Frontend gleicht Berechtigungscodes mit Routendaten ab, registriert die erlaubten Seiten und passt Menüs und Verwaltung an. Auch bei ausgeblendeten Aktionen muss das Backend Identität, Rechte und Ressourcenzugriff prüfen.',
    zh: '前端将用户权限码与路由元数据匹配，注册允许访问的页面，并据此展示菜单和管理入口。隐藏操作入口无法保护对应的 API，后端仍需验证身份、授权和资源访问范围。',
  },

  [project.problem]: {
    de: 'Entwickler müssen in mehreren Regionen von der API-Dokumentation über die Freigabe ihrer App bis zum ersten erfolgreichen Aufruf gelangen. Die Plattform vereint diese Schritte mit Werkzeugen für die App-Verwaltung und den Betrieb.',
    zh: '开发者需要在不同区域站点查阅 API 文档、获取应用授权，直至成功调用接口。平台将这些步骤与应用管理和运营工具整合在一起。',
  },
  [project.responsibilities[0]]: { de: 'Ich leite die Arbeit an der API-Plattform und die Auslieferung des React-Frontends, auch für das europäische Portal.', zh: '负责 API 平台及其 React 前端交付，覆盖欧洲站。' },
  [project.responsibilities[1]]: { de: 'Ich entwickle den Online-Debugger mit regionalen Gateways, App-Zugangsdaten und Rechteprüfung.', zh: '开发在线 API 调试功能，接入区域网关、应用凭据和权限校验。' },
  [project.responsibilities[2]]: { de: 'Ich zeige die API-Antworten im Originalformat an und unterscheide dabei Netzwerk- und Fachfehler.', zh: '在调试器中保留原始响应，区分网络故障和业务错误。' },
  [project.responsibilities[3]]: { de: 'Ich entwickle die Oberflächen, mit denen Entwickler ihre Apps verwalten.', zh: '为开发者实现应用管理界面。' },
  [project.decisions[0].title]: { de: 'Die Region bestimmt das Gateway', zh: '区域信息如何传到请求层' },
  [project.decisions[0].text]: { de: 'Die Plattform trennt Build-Umgebung und Geschäftsregion. Die Standortwahl legt das Standard-Gateway fest. Bei Bedarf kann eine Anfrage ein anderes Ziel nutzen, etwa bei der Registrierung.', zh: '平台将构建环境与业务站点分开。站点决定默认网关，注册等流程里的单个请求可以另行指定网关。' },
  [project.decisions[1].title]: { de: 'Eigene Antwortregeln für den Debugger', zh: '调试器需要不同的响应约定' },
  [project.decisions[1].text]: { de: 'Beim Online-Debugging prüft die Plattform die Rechte der App und nutzt deren Zugangsdaten. Die API-Antwort bleibt im Originalformat, ohne die übliche Verarbeitung des Portals.', zh: '在线调试时检查应用权限并使用应用凭据，跳过门户的常规结果封装，保留原始 API 响应。' },
  [project.decisions[2].title]: { de: 'Netzwerk- und Fachfehler unterscheiden', zh: '区分网络故障和业务错误' },
  [project.decisions[2].text]: { de: 'Auch ein erfolgreicher HTTP-Aufruf kann einen Fachfehler melden. Der Debugger bewahrt die Antwort zur Prüfung auf. Die Oberfläche zeigt, ob die Übertragung oder die fachliche Verarbeitung gescheitert ist.', zh: 'HTTP 请求完成后，业务仍可能失败。调试器保留响应以便检查，界面区分传输故障与应用层错误，帮助开发者定位调用失败的环节。' },
  [project.flow[0]]: { de: 'App-Zugriff', zh: '应用接入' },
  [project.flow[1]]: { de: 'Regionales Gateway', zh: '区域网关' },
  [project.flow[2]]: { de: 'API-Antwort', zh: 'API 响应' },
};
