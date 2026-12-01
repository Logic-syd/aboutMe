import { projects } from './projects';

export const operationsCaseTranslations: Record<string, { de: string; zh: string }> = {
  'People & coordination': { de: 'Menschen & Abstimmung', zh: '人员与协作' },
  'Roles & workflows': { de: 'Rollen & Abläufe', zh: '使用角色与工作流' },
  'One system, many teams and workplaces': { de: 'Ein System, viele Teams und Arbeitskontexte', zh: '一个系统，连接众多团队与工作场景' },
  'My part in the coordination': { de: 'Mein Beitrag zur Abstimmung', zh: '我在协作中的工作' },
  'Requirements': { de: 'Anforderungen', zh: '业务需求' },
  'Component design': { de: 'Komponentenentwurf', zh: '组件设计' },
  'Module integration': { de: 'Modulintegration', zh: '模块集成' },
  'Workflow alignment': { de: 'Abläufe abstimmen', zh: '流程对齐' },
  'Shared system': { de: 'Gemeinsames System', zh: '共用系统' },
  'Service-counter staff': { de: 'Am Serviceschalter', zh: '一线营业员' },
  'Field workers': { de: 'Im Außeneinsatz', zh: '现场工人' },
  'Illustrative collaboration map': { de: 'Schematische Darstellung der Zusammenarbeit', zh: '跨团队协作示意' },
  'Composite components with a business purpose': { de: 'Zusammengesetzte Komponenten für Geschäftsabläufe', zh: '围绕业务设计复合组件' },
  'Composite business component': { de: 'Zusammengesetzte Geschäftskomponente', zh: '复合业务组件' },
  'Information': { de: 'Informationen', zh: '信息展示' },
  'Inputs': { de: 'Eingaben', zh: '数据输入' },
  'State': { de: 'Zustand', zh: '业务状态' },
  'Actions': { de: 'Aktionen', zh: '操作行为' },
  'Illustrative composition · Reused across business screens': { de: 'Schematischer Aufbau · Wiederverwendung in Geschäftsoberflächen', zh: '组件组合示意 · 复用于不同业务界面' },
  'From interface elements to business interactions': { de: 'Von UI-Elementen zu Geschäftsinteraktionen', zh: '从界面元素到业务交互' },
  'My work included combining interface elements into reusable business components, then designing how those components participate in a workflow.': { de: 'Ich setzte Oberflächenelemente zu wiederverwendbaren Geschäftskomponenten zusammen und entwarf, wie diese in einen Arbeitsablauf eingebunden werden.', zh: '我的工作包括将界面元素组合成可复用的业务组件，并设计这些组件如何参与工作流。' },
  'In a large project, this work also needs agreement across teams: what a component does, how a screen uses it and where one step hands over to the next.': { de: 'In einem großen Projekt braucht es dazu Abstimmung zwischen Teams: Was leistet eine Komponente, wie nutzt eine Oberfläche sie und wie geht ein Schritt in den nächsten über?', zh: '在大型项目中，这些设计还需要跨团队沟通：组件负责什么、业务页面如何使用，以及流程的前后环节如何衔接。' },
  'Different roles, one connected workflow': { de: 'Verschiedene Rollen, ein verbundener Ablauf', zh: '不同角色，协同完成同一条工作流' },
  'Choose a working context to explore the connections.': { de: 'Wähle einen Arbeitskontext, um die Verbindungen zu sehen.', zh: '切换使用视角，查看工作如何衔接。' },
  'Working context': { de: 'Arbeitskontext', zh: '使用视角' },
  'Across teams': { de: 'Zwischen den Teams', zh: '跨团队衔接' },
  'Request': { de: 'Anliegen', zh: '业务请求' },
  'Coordination': { de: 'Abstimmung', zh: '工作协调' },
  'Field work': { de: 'Ausführung', zh: '现场处理' },
  'Feedback': { de: 'Rückmeldung', zh: '结果反馈' },
  'Work-order loop': { de: 'Auftrags\u00adkreislauf', zh: '工单闭环' },
  'Simplified workflow illustration': { de: 'Vereinfachte Darstellung eines Arbeitsablaufs', zh: '简化业务流程示意' },
  'The request and its progress': { de: 'Das Anliegen und sein Fortschritt', zh: '关注请求与办理进度' },
  'At the service counter, the interface needs to make the current request and its progress clear, while keeping the next handoff understandable.': { de: 'Am Serviceschalter muss die Oberfläche das aktuelle Anliegen und seinen Fortschritt verständlich zeigen und die nächste Übergabe nachvollziehbar machen.', zh: '营业员使用的界面需要清楚呈现当前请求和办理进度，也要让下一步交接明确可理解。' },
  'The task in front of you': { de: 'Die konkrete Aufgabe vor Ort', zh: '关注手头的任务与执行' },
  'Field workers need the relevant task context and a clear way to communicate progress and feedback. Their view of the work is different from the service desk’s.': { de: 'Mitarbeitende im Außeneinsatz benötigen den passenden Aufgabenkontext und eine klare Möglichkeit für Fortschrittsmeldungen und Rückmeldungen. Ihre Perspektive unterscheidet sich von der am Serviceschalter.', zh: '现场工人需要与任务相关的信息，以及清晰的进度沟通和结果反馈方式。他们看待同一项工作的角度与营业员不同。' },
  'The connections between roles': { de: 'Die Verbindungen zwischen den Rollen', zh: '关注角色之间的衔接' },
  'I worked on the workflow as well as its components. That meant discussing how work moves between people, what each role needs to see and how the interfaces fit together.': { de: 'Ich arbeitete sowohl an den Komponenten als auch am Workflow. Dazu gehörte die Abstimmung darüber, wie Aufgaben zwischen Menschen übergeben werden, welche Informationen jede Rolle braucht und wie die Oberflächen zusammenpassen.', zh: '我同时参与组件与工作流设计，需要沟通工作怎样在人之间流转、各个角色需要看到什么，以及不同界面如何配合。' },
  'Requests, permissions and interrupted sessions': { de: 'Anfragen, Berechtigungen und unterbrochene Sitzungen', zh: '请求、权限与会话中断' },
};

const project = projects.find(item => item.slug === 'operations-monitoring')!;
operationsCaseTranslations[project.problem] = {
  de: 'Das State-Grid-System entstand in einem Entwicklungsprogramm mit rund 1.000 Beteiligten und wurde sowohl am Serviceschalter als auch im Außeneinsatz genutzt. Gemeinsame Komponenten und Abläufe mussten über Teams, Geschäftsmodule und unterschiedliche Arbeitskontexte hinweg zusammenpassen.',
  zh: '国家电网系统所在的开发项目约有 1,000 人参与，实际使用者既包括一线营业员，也包括现场工人。共用组件和工作流需要适应不同团队、业务模块和使用场景。',
};
const responsibilities = [
  { de: 'Ich entwarf und entwickelte wiederverwendbare zusammengesetzte Komponenten in React und TypeScript für die gemeinsame Komponentenbibliothek und Geschäftsoberflächen.', zh: '为共用组件库和业务界面设计、开发可复用的 React / TypeScript 复合组件。' },
  { de: 'Ich entwarf Auftragsabläufe und Oberflächen mit Blick auf die Bedürfnisse am Serviceschalter und im Außeneinsatz.', zh: '结合一线营业员与现场工人的需求，设计工单业务流程和对应界面。' },
  { de: 'Ich stimmte mich teamübergreifend ab, um Anforderungen zu klären, gemeinsame Komponenten auszurichten und Workflow-Oberflächen zu verbinden.', zh: '与不同项目团队沟通需求、协调共用组件，并对齐工作流界面之间的衔接。' },
  { de: 'Ich untersuchte API-Anfragen und Netzwerkprobleme im eingeschränkten Intranet.', zh: '在受限内网中排查 API 请求与浏览器网络问题。' },
  { de: 'Ich implementierte die Sitzungswiederherstellung und das Frontend-Verhalten bei Zugriff mit nur einer aktiven Sitzung.', zh: '实现会话恢复，以及单会话访问模式下的前端处理。' },
];
project.responsibilities.forEach((text, index) => { operationsCaseTranslations[text] = responsibilities[index]; });
const decisions = [
  { title: { de: 'Die Anfrage im Zielsystem verfolgen', zh: '追踪实际部署环境中的请求' }, text: { de: 'Bei Integrationsproblemen im Intranet mussten Browseranfragen, Cookies und Berechtigungen gemeinsam untersucht werden. Eine lokal funktionierende Komponente sagte noch nichts darüber aus, ob ihre Anfrage im Zielsystem den nötigen Zugriff hatte.', zh: '内网集成问题需要结合浏览器请求、Cookie 和权限一起排查。组件在本地运行正常，并不代表它在实际部署环境中的请求拥有所需的访问条件。' } },
  { title: { de: 'Nach einer abgelaufenen Sitzung zurückfinden', zh: '处理会话失效后的恢复' }, text: { de: 'Bei Sitzungsfehlern wurde veralteter Frontend-Zustand bereinigt und zur Anmeldung weitergeleitet. Der Übergang musste den ungültigen Zustand zuverlässig verlassen, statt Geschäftsoberflächen mit abgelaufener Authentifizierung aktiv zu lassen.', zh: '发生会话异常时，清理过期的前端状态并重定向到登录页，让界面一致地退出无效状态，避免继续使用过期认证停留在业务页面。' } },
  { title: { de: 'Eine Abmeldung durch einen anderen Login erklären', zh: '说明异地登录导致的退出' }, text: { de: 'Nach der Umstellung auf eine einzelne aktive Sitzung konnte eine Anmeldung an anderer Stelle die laufende Sitzung beenden. Ich implementierte Benachrichtigung und Abmeldung, damit Nutzer die Unterbrechung verstanden und sich erneut anmelden konnten.', zh: '系统切换为单会话访问后，其他位置的登录可能结束当前会话。我实现了通知与退出逻辑，让用户理解中断原因并重新完成登录。' } },
];
project.decisions.forEach((decision, index) => {
  operationsCaseTranslations[decision.title] = decisions[index].title;
  operationsCaseTranslations[decision.text] = decisions[index].text;
});
