// Product documentation. Keep user-facing explanations separate from internal research notes.
import { modelImportIntegrationGuides } from './model-import-integrations.js';

const section = (id, title, body) =>
  `<section aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${body}</section>`;
const steps = (items) =>
  `<ol class="doc-steps">${items.map((item) => `<li>${item}</li>`).join('')}</ol>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
const note = (title, text) =>
  `<aside class="doc-note"><strong>${title}</strong><p>${text}</p></aside>`;
const table = (heads, rows) =>
  `<div class="doc-table" data-columns="${heads.length}"><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const modelImportTooltip = '在 EchoBird 一键导入：设置 → 通用 → 合作链接导入';
const modelImportTooltipEnglish = 'Import in EchoBird: Settings → General → Import Partner Link';
const modelImportExample = (label, tooltip, copied, failed) => `<pre><code>&lt;button type="button" id="copy-echobird"
  title="${tooltip}"
  aria-label="${label}"&gt;
  &lt;svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" aria-hidden="true"&gt;
    &lt;rect x="8" y="8" width="13" height="13" rx="2" /&gt;
    &lt;path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1" /&gt;
  &lt;/svg&gt;
&lt;/button&gt;
&lt;output id="echobird-copy-status"&gt;&lt;/output&gt;
&lt;script type="module"&gt;
  const params = new URLSearchParams({
    name: 'Example Gateway',
    modelId: 'example/model',
    baseUrl: 'https://api.example.invalid/v1',
    anthropicUrl: 'https://api.example.invalid/anthropic',
    apiKey: 'demo-key',
  });
  const link = 'echobird://models/add?' + params.toString();

  const copy = document.querySelector('#copy-echobird');
  const status = document.querySelector('#echobird-copy-status');
  copy.addEventListener('click', async () =&gt; {
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = '${copied}';
    } catch {
      status.textContent = '${failed}';
    }
  });
&lt;/script&gt;</code></pre>`;

export const modelImportEnglish = {
  id: 'model-import',
  title: 'Model Import for Providers',
  summary: 'Add an Import to EchoBird copy icon to your dashboard so customers can quickly import their model settings.',
  body: [
    section(
      'import-flow',
      'How import works',
      `<p>Model providers and gateways such as New API and Sub2API can place a copy icon next to each model with the tooltip “${modelImportTooltipEnglish}”. Users click it to copy the model link.</p>`
    ),
    section(
      'link-fields',
      'Link format and fields',
      '<p>Start with <code>echobird://models/add?</code> and encode query parameters with <code>URLSearchParams</code>. Field names are case-sensitive. Supply both API addresses when your service offers both protocols. If your service offers one protocol, supply that address.</p>' +
        table(
          ['Field', 'Required', 'Value'],
          [
            ['<code>name</code>', 'Yes', 'Display name in the model list.'],
            ['<code>modelId</code>', 'Yes', 'The exact model ID accepted by your API.'],
            ['<code>baseUrl</code>', 'One or both', 'OpenAI-compatible base URL, e.g. https://api.example.invalid/v1.'],
            ['<code>anthropicUrl</code>', 'One or both', 'Anthropic-compatible base URL, e.g. https://api.example.invalid/anthropic.'],
            ['<code>apiKey</code>', 'Optional', 'The current user’s API key. Omit it for keyless endpoints or to let the user enter it.'],
          ]
        ) +
        '<p>Addresses must use HTTP or HTTPS. Supply base URLs without embedded credentials, query parameters, or fragments.</p>'
    ),
    section(
      'button-code',
      'Button example',
      '<p>Replace the sample model and API address with values from your service. On an HTTPS dashboard, generate the link with the signed-in user’s selected model and key.</p>' +
        modelImportExample('Import to EchoBird', modelImportTooltipEnglish, 'Link copied', 'Copy failed') +
        '<p>The sample fills both API address fields for <code>Example Gateway</code>, with model ID <code>example/model</code>. Use the sample addresses and key to verify the import and save flow.</p>' +
        '<p>A link that includes a key should be treated as a credential. Keep it in the signed-in dashboard and out of public pages, analytics, and logs.</p>'
    ),
    section(
      'gateway-integrations',
      'New API and Sub2API setup',
      modelImportIntegrationGuides('en', modelImportTooltipEnglish)
    ),
  ].join(''),
};

const applicationConnectorExample = `<pre><code>{
  "version": 1,
  "protocol": "openai",
  "fields": {
    "baseUrl": ["provider", "baseURL"],
    "modelId": ["provider", "model"],
    "apiKey": ["provider", "apiKey"]
  }
}</code></pre>`;

export const applicationConnectorEnglish = {
  id: 'application-connector',
  title: 'Connect an App to Model Switching',
  summary: 'Use a JSON connector to switch models in an installed application from EchoBird.',
  body: [
    section(
      'connector-workflow',
      'Connect an installed app',
      steps([
        'Open the app’s details, select <strong>Connect to model switching</strong> and send the prefilled phrase in the AI Assistant. Provide an official website, configuration docs or source repository if asked and you have a link.',
        'If the assistant verifies support, reply to its confirmation question. When EchoBird finds the app’s configuration and completes the connection, the app appears under <strong>My apps</strong>.',
        'Select a compatible model under My apps and use the existing switch or launch controls. To undo a switch, select <strong>Restore settings from before the switch</strong> and apply it.',
      ])
    ),
    section(
      'connector-format',
      'Connector v1 format',
      '<p>Select an existing JSON file up to 1 MiB that stores three separate string fields for the API base URL, model ID and key. Use <code>openai</code> for Chat Completions, <code>openai-responses</code> for the Responses API, or <code>anthropic</code> for the Messages API. Each path lists the exact object keys from the root to the field.</p>' +
        applicationConnectorExample +
        '<p>The example maps three fields inside <code>provider</code>. Supply field paths only. EchoBird gets the values from the model you select. Restore reverts mapped fields that still contain the values written by EchoBird and preserves later manual edits.</p>'
    ),
  ].join(''),
};

export const docsGroups = ['开始使用', '核心工作流', '桌面与扩展', '帮助与参考', '开放接口'];
export const docsArticles = [
  {
    id: 'welcome',
    group: '开始使用',
    title: '认识 EchoBird',
    summary: '先分清应用、账号、模型与接入方案，找到适合自己的使用路线。',
    body: [
      `<p class="doc-lead">EchoBird 把 AI 工具、账号和模型放到一个桌面里。你可以继续使用熟悉的客户端，在这里完成准备、切换与管理，再把注意力放回真正想做的事。</p>`,
      section(
        'what-it-does',
        '先看懂这四个概念',
        table(
          ['概念', '可以把它理解成', '在 EchoBird 哪里管理'],
          [
            ['应用 / Agent', '真正执行任务或与你对话的工具，例如编程客户端、桌面助手', '应用桌面'],
            ['账号', '你在服务商那里登录的身份，以及它对应的套餐、授权与额度', '账号中心'],
            ['模型', '一条可调用的 API 配置：地址、凭据和模型 ID', '模型中心'],
            ['智能接入方案', '把多个可用来源组织起来，为工具提供一个本地入口', '智能接入'],
          ]
        )
      ),
      section(
        'choose-path',
        '你可以从哪条路开始',
        list([
          '<strong>已经有官方账号：</strong>先识别或安装应用，再添加账号，在应用桌面中选择并应用。适合沿用现有订阅的人。',
          '<strong>已经有 API Key：</strong>先在模型中心保存配置、测试速度，再到支持的工具验证模型回复。适合想复用 API 服务的人。',
          '<strong>有多条模型线路：</strong>在智能接入里安排常用与备用来源，让工具连接同一个入口。',
          '<strong>想使用自己的硬件：</strong>先在本地大模型页面启动服务，再让其他支持的功能使用它。',
        ])
      ),
      section(
        'what-is-different',
        '管理、选择、应用，是不同的步骤',
        `<p>保存账号或模型，表示 EchoBird 记住了它；选中条目，表示你准备使用它；应用配置，才会把选择落实到对应工具。三者分开，方便你集中维护多份配置，也避免浏览页面时就改动正在工作的客户端。</p>${note('先跑通一个工具', '第一次使用建议只选一个已经熟悉的工具。完成一次「保存来源、选择工具、应用配置，再实际发起请求」，再增加账号、备用模型和桌面功能。')}`
      ),
      section(
        'page-map',
        '整套功能怎样衔接',
        `<p>应用桌面是入口，账号中心与模型中心提供可用来源，智能接入组织线路，AI 助手执行你提出的任务。语音输入减少打字，用量岛让状态留在桌面，TokenPet 为工作过程增加陪伴。新闻、AI 生涯和本地大模型可以按需要开启。</p><p>先读<a href="#quick-start">第一次使用</a>；已经配置好来源，可以直接看<a href="#workflows">组合使用教程</a>。</p>`
      ),
    ].join(''),
  },
  {
    id: 'quick-start',
    group: '开始使用',
    title: '第一次使用',
    summary: '从安装 EchoBird，到让第一个工具真正工作。',
    body: [
      section(
        'install',
        '安装并打开 EchoBird',
        steps([
          '从<a href="./#download">官网下载区</a>选择与你的操作系统和处理器匹配的安装包。Windows、macOS 和 Linux 的包不能混用。',
          '完成系统安装流程并打开 EchoBird。首次打开后，先在应用桌面查看哪些工具已经被识别。',
          '已安装但没有出现的工具，先点击刷新，再通过工具路径入口核对可执行文件的位置。',
        ])
      ),
      section(
        'import-config',
        '导入已有的账号和模型',
        `<p>如果本机已经配置过 AI 工具，可以在首次使用引导点「一键导入」，也可以稍后打开「设置 → 常规 → 配置备份与迁移」执行导入。EchoBird 会扫描受支持的本机配置，把可读取的账号授权和 API 模型保存到账号中心、模型中心。</p><p>在设置里查看新增、重复和跳过的数量。需要重新登录的账号可以在账号中心补上。确认导入结果后，再到应用桌面选择要用的账号或模型并应用。</p>`
      ),
      section(
        'prepare-source',
        '准备一种可用来源',
        `<p>以下两条路线任选一条即可，不必为了入门同时配置账号和 API。</p>${table(
          ['你已有的东西', '下一步', '完成后去哪里'],
          [
            [
              '受支持服务的官方账号',
              '进入账号中心，按服务要求添加并完成授权',
              '应用桌面选择对应工具与账号',
            ],
            [
              '服务商提供的 API Key',
              '进入模型中心，填写真实接口地址和模型 ID，保存后点击「测试速度」',
              '应用桌面选择支持该模型配置的工具',
            ],
          ]
        )}<p>网页聊天账号的密码不是 API Key。同一家厂商的国内、国际、订阅或不同服务入口，也不一定可以共用凭据。</p>`
      ),
      section(
        'first-launch',
        '完成第一次应用与启动',
        steps([
          '在应用桌面选中一个已安装的工具。右侧会显示这个工具支持的账号或模型选项。',
          '选择刚刚保存的来源。官方账号与 API 模型互斥：选择其中一种会清除另一种选择。',
          '阅读底部当前主操作以及启动、配置写入选项，按你的目标执行应用或启动。真实客户端的按钮会随情境变化。',
          '进入打开的工具，检查当前身份或模型，并发送一次简单请求，例如「请简要介绍你能做什么」。',
        ])
      ),
      section(
        'verify',
        '怎样算是配置成功',
        list([
          '工具能正常打开，实际请求能得到正常回复。',
          '使用官方账号时，工具中的身份是你期望的账号。',
          '使用 API 时，地址、模型 ID 和凭据匹配；需要路由时，本地接入入口处于可用状态。',
          '失败时保留具体错误。授权、模型 ID、协议、网络与安装路径是不同的问题，应分别处理。',
        ])
      ),
      section(
        'next',
        '接下来做什么',
        `<p>想让多个工具复用配置，继续阅读<a href="#models">模型中心</a>；需要备用线路，阅读<a href="#smart-access">智能接入</a>；希望减少手动安装，阅读<a href="#assistant">AI 助手</a>。如果工具已经能用，先保留这条成功配置，再逐步添加新功能。</p>`
      ),
    ].join(''),
  },
  {
    id: 'navigation',
    group: '开始使用',
    title: '界面与页面导航',
    summary: '看懂左侧导航、应用桌面顶部入口和每个页面的主区域。',
    body: [
      section(
        'main-navigation',
        '左侧导航负责切换工作区域',
        table(
          ['页面', '主要解决的问题'],
          [
            ['应用桌面', '我现在要打开哪个工具，用哪个来源？'],
            ['模型中心', '有哪些可复用的 API 服务和模型配置？'],
            ['账号中心', '我的账号、套餐和额度怎么样？'],
            ['智能接入', '如何为工具组织模型来源与备用顺序？'],
            ['语音输入', '如何配置录音、识别和文字处理？'],
            ['AI 助手', '能否直接描述目标，让助手执行任务？'],
            ['AI 资讯 / AI 生涯 / 本地大模型', '按需要开启的扩展工作区域'],
          ]
        )
      ),
      section(
        'desktop-tabs',
        '应用桌面顶部还有这些入口',
        `<p>「我的」汇总已识别的 AI 工具，「商店」用于浏览还未安装的工具，「系统」可以搜索和排序已安装的系统应用。顶部的「宠物」和「用量岛」分别打开 TokenPet 与桌面用量展示。</p><p>选中「我的」中的工具后，右侧按该工具支持的能力显示配置与资源标签。参见<a href="#apps/app-resources">技能、MCP、插件与记忆</a>。智能接入的「配置」用于组织来源，「统计」用于查看请求结果和趋势。</p>`
      ),
      section(
        'panels',
        '主区域、右侧面板和底部操作怎么看',
        list([
          '<strong>主区域：</strong>显示当前页的应用、模型、账号、对话或设置。',
          '<strong>右侧面板：</strong>补充当前选择的配置、来源、目标或详情。换一个工具后，右侧控件可能不同。',
          '<strong>底部主操作：</strong>将当前选择落实为应用配置、启动或安装请求。执行前看清按钮和选项。',
          '<strong>返回与前进：</strong>用于回到之前浏览的位置；这不是撤销已经执行的配置、命令或安装。',
        ])
      ),
      section(
        'missing-page',
        '找不到某个页面时',
        `<p>先打开左下角设置，检查对应可选页面是否开启。本地大模型还与当前版本包含的能力有关。某个工具没有账号区、Image 或 1M 按钮，通常表示它没有提供这项接入能力，不代表所有页面都缺失了功能。</p><p>页面、按钮与官网首页的交互演示并不完全相同：演示使用示例数据与简化流程，实际操作请以客户端当前界面为准。</p>`
      ),
    ].join(''),
  },
  {
    id: 'apps',
    group: '核心工作流',
    title: '应用桌面与商店',
    summary: '发现工具、安装工具、选择来源，再完成应用配置与启动。',
    body: [
      section(
        'desktop',
        '「我的」：把熟悉的工具放在一起',
        `<p>应用桌面展示常用 AI 客户端、CLI 与相关工具。选中图标后，右侧展示这个工具可用的账号与模型配置。工具本身仍是你熟悉的客户端，EchoBird 负责集中管理入口与受支持的配置。</p><p>不是每个工具都支持相同操作。有的能切换官方账号，有的能填写 API 模型，有的主要提供启动入口。先看当前工具实际显示的选项。</p>`
      ),
      section(
        'discover',
        '已安装却没被识别',
        steps([
          '确认第三方工具已经完成安装，能在系统里正常启动。',
          '回到 EchoBird 点击刷新，让它重新检测本机工具。',
          '如果仍未识别，打开工具路径配置入口，核对工具可执行文件的位置。',
          '修正后再次刷新。不要把其他项目的启动文件当成这个工具，也不要为了检测成功随意覆盖原有账号配置。',
        ])
      ),
      section(
        'install-tools',
        '「商店」：从发现到安装',
        `<p>商店提供未安装工具的分类与入口。选择工具后使用「一键安装」，会进入 AI 助手并预填该工具的安装请求。之后要结合助手输出和你的系统环境继续完成安装。</p>${note('安装并非浏览时自动发生', '浏览商店或选中图标不会自动安装软件。安装可能涉及下载、依赖、网络与系统权限；助手完成后，回到应用桌面刷新并实际启动工具，才能确认结果。')}`
      ),
      section(
        'apply',
        '账号和模型怎样真正用到工具上',
        steps([
          '选中已安装工具，再选官方账号或 API 模型。两种来源互斥，避免客户端使用冲突的身份和接口。',
          '查看底部是否需要写入配置、是否同时启动。只想配置时按当前工具允许的选项执行。',
          '执行主操作并等待结果。若涉及运行中的客户端或恢复官方接口，以客户端提示处理。',
          '打开对应客户端检查实际身份和模型。右侧高亮表示当前选择，不保证所有已经运行的窗口立即完成切换。',
        ])
      ),
      section(
        'capabilities',
        'Web Search、Image 与 1M',
        table(
          ['能力项', '含义', '需要知道'],
          [
            ['Web Search', '支持工具的联网搜索配置', '还取决于模型和服务端能力'],
            ['Image', '支持工具的图像输入配置', '开启按钮不会让纯文本模型自动获得视觉能力'],
            ['1M', '支持工具的大上下文模式', '实际上下文、费用与限制由工具及服务决定'],
          ]
        ) +
          `<p>这些能力可以分别勾选。部分工具在已有有效 API 配置时会重新应用能力设置。以所选工具右侧实际显示的选项为准。</p>`
      ),
      section(
        'app-resources',
        '技能、MCP、插件与记忆',
        `<p>在「我的」选中已安装的工具，右侧的「模型」标签用于选择账号和模型。支持资源管理的工具会显示「技能」「MCP」「插件」或「记忆」标签。可见的标签和操作由工具与系统决定。</p>` +
          list([
            '在<strong>技能</strong>里按名称搜索已发现的技能。条目提供相应按钮时，可打开所在目录，或复制到受支持的工具。',
            '在<strong>MCP</strong>里查看已配置的服务器。支持写入时，可用「添加 MCP 服务器」填写名称和配置。启停和移除以各条目显示的操作为准。',
            '在<strong>插件</strong>或<strong>记忆</strong>里查看当前工具的记录。支持时可以打开目录、切换启用状态或复制条目。',
          ])
      ),
      section(
        'result',
        '推荐用法',
        `<p>先保留一个工作正常的官方账号或模型配置，再为常用工具建立清晰的选择习惯。需要多来源与故障切换时，把工具接到<a href="#smart-access">智能接入</a>，而不是每次进入客户端重复改接口地址。</p>`
      ),
    ].join(''),
  },
  {
    id: 'accounts',
    group: '核心工作流',
    title: '账号中心',
    summary: '添加与管理账号，看清套餐、额度、余额和授权状态。',
    body: [
      section(
        'account-purpose',
        '先保存账号，再决定用在哪里',
        `<p>账号中心集中展示已接入服务的账号及可取得的用量信息。一个服务可以有多个账号；同一个页面也可以管理不同服务。这里适合比较状态、刷新和维护授权，不等于点击一张卡片就切换了某个外部客户端。</p>`
      ),
      section(
        'add-account',
        '添加第一个账号',
        steps([
          '在服务列表找到对应服务，点击添加账号。',
          '按服务要求完成浏览器登录、设备码授权、客户端登录或其他受支持流程。不同服务的步骤与前提可能不同。',
          '等待 EchoBird 保存授权结果。等待中可以取消；超时后重新发起，不要一直等旧流程完成。',
          '确认卡片上的身份，再到应用桌面选择对应应用、账号，执行应用或启动。',
        ]) +
          `<p>部分服务新增登录要求本机已安装客户端。已保存账号能否在客户端未安装时刷新或管理，也取决于接入能力。先看当前入口的提示，不必为了管理现有记录把所有客户端重新安装一遍。</p>`
      ),
      section(
        'read-quota',
        '怎样阅读额度与余额',
        table(
          ['展示信息', '应该怎样理解'],
          [
            ['套餐 / Plan', '账号的订阅或服务级别，不等于剩余可用量'],
            ['5 小时、周等额度', '不同周期的额度桶，分别看百分比与重置时间'],
            ['余额 / 积分', '服务商自己的计量单位，不能和其他服务直接相加'],
            ['倒计时', '对应周期重置或服务状态的时间参考'],
            ['— 或未知', '暂时没有可用数据，不等于零，也不等于无限'],
          ]
        ) +
          `<p>需要最新数据时使用刷新。只进入页面与主动向厂商查询是两件事；授权失效、网络异常或厂商没有开放查询接口，都可能影响结果。</p>`
      ),
      section(
        'account-actions',
        '卡片上的操作',
        list([
          '<strong>刷新 / 刷新全部：</strong>重新取得支持查询的用量信息，不负责为客户端切换账号。',
          '<strong>领取：</strong>只有服务提供这项能力时才出现，可用状态与领取结果以该账号为准。',
          '<strong>预热：</strong>仅适用于提供该操作的接入，不是所有账号都需要预热。',
          '<strong>重新授权：</strong>授权失效后重新走登录流程；先区分授权错误与普通额度查询失败。',
          '<strong>排序与隐私：</strong>把常用账号拖到前面，分享屏幕时隐藏身份。隐藏显示不会清除授权。',
          '<strong>删除：</strong>按确认流程移除 EchoBird 保存的账号记录，不是注销厂商账号或取消订阅。',
        ])
      ),
      section(
        'account-example',
        '一个多账号工作习惯',
        `<p>工作前刷新常用账号，分别查看正确的周期额度；在应用桌面为目标工具选择一个账号并应用。需要备用 API 时到模型中心准备独立配置。不要把多个账号的订阅额度误认为能直接合并给所有模型使用。</p>`
      ),
    ].join(''),
  },
  {
    id: 'models',
    group: '核心工作流',
    title: '模型中心',
    summary: '整理 API 地址、密钥和模型 ID，先测试，再把模型用于工具。',
    body: [
      section(
        'model-fields',
        '四个字段，分别填什么',
        table(
          ['字段', '用途', '例子或注意事项'],
          [
            ['名称', '方便自己辨认配置', '如「日常写作」「备用编程」，不必等于模型 ID'],
            [
              '接口地址',
              '服务实际提供的 API 入口',
              '区分 OpenAI 兼容、Anthropic 兼容与不同地区入口',
            ],
            ['API Key', '调用服务的凭据', '从服务商获取，不是网页登录密码'],
            [
              '模型 ID',
              '服务实际接受的模型标识',
              '尽量从当前服务返回的模型列表选择，不凭产品昵称猜测',
            ],
          ]
        )
      ),
      section(
        'save-model',
        '添加与验证模型',
        steps([
          '打开模型中心，从模型提供商或中转站目录选择服务，或按当前表单入口填写自己的服务。',
          '核对地区、套餐和协议版本；同一家公司的订阅接口与通用 API 接口不一定通用。',
          '填写真实地址和密钥。支持发现模型列表的服务可获取候选 ID；其他服务按其实际说明填写。',
          '设置便于识别的名称并保存。在配置视图顶部点击「测试速度」，检查服务地址的连接状态与延迟。',
          '随后到应用桌面选择支持的工具并应用，或把它加入智能接入方案；在真实工具或 AI 助手里发送请求，验证模型回复。',
        ])
      ),
      section(
        'test-vs-usage',
        '测试速度、验证回复、查询用量，分别看什么',
        `<p>配置视图顶部的「测试速度」检查服务地址的连接与延迟，不是聊天测试，也不能单凭它确认 API Key、模型 ID 或回复内容都正常。要验证模型，需到真实工具或 AI 助手发送请求；用量视图则用于查询服务能提供的余额或额度。</p><p>实际模型请求可能按服务商规则计费。模型能回复，也不代表服务开放余额 API；部分用量查询需要额外配置或授权，查询失败不能直接证明模型不可用。</p>`
      ),
      section(
        'maintain-models',
        '编辑、排序与删除',
        `<p>把常用配置放在前面，用清楚的名称区分工作、日常和备用来源。修改后再次验证地址、模型 ID 与凭据是否匹配，再确认目标工具使用的是你期望的配置。</p><p>删除本地条目并不会删除服务商账号或远程撤销 API Key。更换或撤销密钥应到对应服务商处理，再回来更新需要使用它的配置。</p>`
      ),
      section(
        'saved-not-applied',
        '最常见的误区：保存之后工具没有变化',
        `<p>模型中心是配置库。保存成功只表示条目已经建立，不会自动把所有外部客户端改成这个模型。接下来要在应用桌面选中工具并应用，或在智能接入中引用它，再让工具连接该方案。</p><p>接口兼容也不是所有能力都相同：工具调用、图片输入、上下文与模型参数，还需当前工具、模型和接入适配共同支持。</p>`
      ),
    ].join(''),
  },
  {
    id: 'smart-access',
    group: '核心工作流',
    title: '智能接入',
    summary: '组织多个模型与账号来源，实时选模型，为客户端保留一个稳定入口。',
    body: [
      `<p class="doc-lead">智能接入把模型选择留在你手里：客户端连接一个本地入口，你在 EchoBird 中管理后面的来源、模型 ID 与尝试顺序。</p>`,
      section(
        'routing-model',
        '一个方案，一条有顺序的线路',
        `<p>方案中的编号表示优先级。请求先尝试靠前的来源；限流、额度耗尽或临时不可用时，再尝试后面的来源。冷却结束后会恢复按优先级尝试。</p><p>这与同时请求多个模型不同，也不会把不同厂商的额度合并。来源能否使用、能够访问哪些模型，仍由它自己的授权、套餐和服务能力决定。</p>`
      ),
      section(
        'create-route',
        '建立你的第一个方案',
        steps([
          '进入智能接入，从「我的模型」「账号接入」或「免费模型」选择来源。已经保存在模型中心的配置可以直接引用。',
          '给方案取清楚的名字，核对它使用的本地端口、接入密钥与模型标识。端口应未被占用，使用当前界面实际显示的地址。',
          '把最常用的模型放在前面，备用来源放在后面；拖动调整后会自动保存，从下一次请求生效，不会中途替换正在回答的模型。',
          '展开来源的模型选择器，选择它真实可用的模型 ID。必要时先获取或刷新服务提供的列表。',
          '到应用桌面选择支持模型切换的工具，选择这个方案并执行配置应用。',
          '在工具里发起一次真实请求，再看接入状态与统计，确认请求已走到期望来源。',
        ])
      ),
      section(
        'quick-select-models',
        '批量选择模型创建方案',
        `<p>在智能接入里点击「批量选择」，按模型 ID 搜索，或按账号及 API 来源展开候选列表。勾选要加入的模型并确认，EchoBird 会用所选模型创建方案。之后可以在智能接入里调整优先级，或在应用桌面把方案应用到受支持的工具。</p>`
      ),
      section(
        'source-labels',
        '免费与免密钥有什么区别',
        table(
          ['标记', '表达的含义', '不代表什么'],
          [
            ['免费', '该目录中的具体模型选项标为免费', '该供应商全部模型都免费、无限量或永久可用'],
            ['免密钥', '该入口不要求你自己填写 API Key', '它一定没有限流、没有条件或适合所有任务'],
            [
              '账号接入',
              '使用账号接入所提供的模型目录和授权',
              '任何订阅账号都能调用所有厂商的模型',
            ],
          ]
        )
      ),
      section(
        'route-views',
        '卡片、列表与终端',
        `<p>卡片适合观察来源与选择模型 ID；列表便于排序、启用或暂停条目；终端可以观察编组请求信息。若终端明确提示当前为示意数据，它不代表你已经产生了真实请求或费用。</p><p>从方案中移除一个来源，只移除这份引用，原始模型或账号仍保留。删除方案后，如果外部工具还指向原地址，应主动改成其他可用入口。</p>`
      ),
      section(
        'route-endpoints',
        'OpenAI 与 Anthropic 地址怎么用',
        `<p>方案会提供本机 OpenAI 兼容和 Anthropic 兼容入口，供不同客户端使用。复制当前方案显示的地址与密钥，不要根据示例端口猜地址，也不要手动把一个协议地址的后缀改成另一个协议。</p>${note('使用本地入口时，让 EchoBird 保持运行', '完全退出 EchoBird 后，本地接入地址不可用。最小化到托盘与退出应用不同；如果工具突然连不上，先检查 EchoBird 是否仍运行、方案和端口是否正确。')}`
      ),
      section(
        'route-workflow',
        '实际效果：保持入口，调整来源',
        `<p>例如，为编程工具建立「日常编程」方案：首选模型负责常规任务，另一家可用服务作为备用，再按需要加入符合要求的免费来源。工作中调整后方模型和顺序，比在每个客户端反复改接口更集中。仍要检查重要任务的输出，备用切换不能保证所有模型质量相同。</p>`
      ),
    ].join(''),
  },
  {
    id: 'statistics',
    group: '核心工作流',
    title: '请求统计',
    summary: '观察调用、完成率、故障切换和耗时，定位线路问题。',
    body: [
      section(
        'open-statistics',
        '在哪里看统计',
        `<p>在智能接入顶部进入统计页面。可以按今天、7 天、14 天等时间范围，以及全部或具体接入方案观察数据。工作中先让工具产生真实请求，再回来看，才容易理解每项指标。</p>`
      ),
      section(
        'statistics-metrics',
        '怎样理解这些数字',
        table(
          ['指标', '解读方式'],
          [
            ['调用次数', '客户端发起的请求，不应直接等同于上游尝试次数'],
            ['完成率', '基于已有成功或失败结果的请求计算'],
            ['故障转移成功', '某次请求更换上游后最终成功，不代表每次尝试都成功'],
            ['平均耗时与趋势', '帮助比较所选时间范围内的实际表现'],
            ['来源分布与最近使用', '观察请求主要落在哪些来源以及最近活动'],
          ]
        )
      ),
      section(
        'statistics-debug',
        '发现异常时怎么排查',
        steps([
          '先核对当前选择的时间范围和方案，避免在错误范围里查找请求。',
          '观察失败来源与切换结果：首选来源失败、备用最终成功，和整次请求失败是不同情况。',
          '回到智能接入确认该来源的模型 ID、启用状态与优先级。',
          '需要时在账号或模型中心明确刷新状态、测试服务，再重新发送请求验证。',
        ])
      ),
      section(
        'statistics-limits',
        '统计和账单并非同一件事',
        `<p>这里用于了解经过接入的请求情况，不是所有厂商的完整账单，也不是精确扣费系统。未记录到请求不代表账号余额为零，尝试次数也不能直接当作付费次数。</p><p>设置中的统计记录开关、本机存储状态和所选范围都会影响可见数据。分享统计页面前，可以隐藏账号名称，避免展示真实身份。</p>`
      ),
    ].join(''),
  },
  {
    id: 'assistant',
    group: '核心工作流',
    title: 'AI 助手',
    summary: '描述目标，让助手检查环境、安装工具或执行实际任务。',
    body: [
      section(
        'assistant-first',
        '先准备可用模型，再开始对话',
        steps([
          '进入 AI 助手，普通对话模式先选择一个已经配置且可工作的模型。',
          '确认任务目标是本机，还是右侧已添加的 SSH 服务器。目标决定之后操作的上下文。',
          '写清楚要做什么、涉及哪个工具、希望达到什么结果。必要时附上具体报错。',
          '发送后观察工作状态、工具调用与返回结果。工具卡片可以展开查看参数和输出。',
        ])
      ),
      section(
        'assistant-prompts',
        '比「帮我弄一下」更有效的请求',
        list([
          '「检查本机 Claude Code 的安装和启动环境，先告诉我发现的问题。」',
          '「帮我安装 Git，完成后检查终端里能否使用。」',
          '「这个工具启动时报错：……。请检查原因，并说明修复了哪些地方。」',
          '「查看这台机器的硬件配置，说明适合怎样的本地模型。」',
        ]) +
          `<p>助手会结合模型、任务与环境决定步骤。官网动画中的找线路、装环境、配 PATH 是示例，不是所有任务都必须按同一个流水线执行。</p>`
      ),
      section(
        'assistant-progress',
        '怎样确认它做了什么',
        `<p>AI 助手具备真实命令与文件操作能力。查看工具输出，比只看最终总结更容易判断安装是否完成、文件改在哪里、错误是否消除。安装后回应用桌面刷新检测，并实际启动工具验证。</p><p>任务运行中可以停止；停止不等于撤销已经执行的命令。不同任务也不一定每一步都会弹出确认，因此先明确目标和允许处理的范围，不要把不明命令与凭据随意粘贴给助手。</p>`
      ),
      section(
        'assistant-conversations',
        '对话与本轮设置',
        `<p>可以新建、切换和删除对话，按项目或任务分开管理。删除对话有确认，但不会因此卸载已经安装的工具。模型、推理强度等参数通常在发送时确定；进行中的任务以本轮已提交的设置为准，之后的调整主要影响下一轮。</p>`
      ),
      section(
        'assistant-context',
        '设置对话上下文大小',
        `<p>在新对话发送第一条消息前，打开输入框右侧的上下文用量圆环，可以在 8K 到 1M 之间选择档位。发送后，此对话会固定在当时的档位。新版客户端会把最近一次手动选择保存为新对话的默认值，重启后也能沿用。</p><p>这个档位控制 EchoBird 在对话中保留的历史量。选择时请参考模型与服务商实际支持的上下文上限。</p>`
      ),
      section(
        'assistant-connect',
        '连接现有 Agent：Connect',
        `<p>当前连接模式支持已安装的 Claude Code CLI。进入此模式后，本轮交给 Claude Code 自己的环境、工具、记忆和模型配置，EchoBird 的模型选择器会隐藏。</p><p>想改它的模型，需要在应用桌面或 Claude Code 自己的配置中管理。不要把普通助手模式的模型选择方式直接套到连接模式上。</p>`
      ),
      section(
        'assistant-ssh',
        '把任务交给自己的服务器',
        `<p>右侧可以添加 SSH 服务器，填写主机、端口、用户名与相应认证信息，先测试连接，再选择它执行任务。远程机器必须已经有可访问的 SSH 服务；这不会替你购买或创建云服务器。</p><p>服务器删除只移除保存的连接条目，远程软件不会因此自动卸载。涉及系统权限时，按实际提示操作；本机需要密码的步骤可能交还原生终端完成。</p>`
      ),
    ].join(''),
  },
  {
    id: 'voice',
    group: '桌面与扩展',
    title: '语音输入与划词',
    summary: '配置识别通道、麦克风与快捷键，把口述内容送回输入框。',
    body: [
      section(
        'voice-setup',
        '先把一条语音通道跑通',
        steps([
          '进入语音输入，添加一个受支持的账号来源，或配置单独的语音识别 API 模型。普通聊天模型不一定支持语音识别。',
          '核对语音 API 地址、模型与授权。最多可以设置三个不同通道，第一条主用，后面的备用；拖动可以调整顺序。',
          '选择默认或指定麦克风，点击测试，观察音量是否随说话变化。测试完成后停止。',
          '先识别一句短句，确认文字正常，再设置不与常用软件冲突的快捷键。',
        ])
      ),
      section(
        'voice-use',
        '在正在工作的输入框里使用',
        steps([
          '先把光标放在聊天框、编辑器或其他可输入位置。',
          '通过话筒或快捷键开始录音。快捷键可选择长按或点按的输入方式。',
          '结束录音后等待识别与输入完成，检查回填文字，再决定是否发送。',
          '如果焦点变化或系统不允许回填，复制保留的识别结果，再手动粘贴；需要时可以回听录音。',
        ])
      ),
      section(
        'voice-island',
        '语音岛显示什么',
        `<p>语音岛展示录音、识别、回填与完成状态。可以按桌面习惯调整主题、配色和大小。它与用量岛是不同的功能：语音岛围绕输入过程，用量岛围绕账号和模型用量。</p>`
      ),
      section(
        'selection',
        '划词翻译与提问',
        `<p>先配置可用的文本模型，再开启划词翻译或提问。选中文字后，可在选区附近发起操作并选择翻译目标语言。单次选中文字上限为 16000 字符，长文可以分段。</p><p>系统无法取得选中文字时，可以先复制，再用粘贴并翻译。失败时原文保留，可以重试；没有配置文本模型时，不会自动得到翻译结果。</p>`
      ),
      section(
        'voice-permissions',
        '没有声音、快捷键无效或不能回填',
        list([
          '麦克风没有音量：先检查选中的设备、系统输入音量与麦克风权限。',
          '快捷键无效：检查按键冲突和系统键盘监听权限。macOS 回填还可能需要辅助功能权限。',
          'Linux / Wayland：快捷键、选区和回填取决于桌面的 portal 或桥接支持，按实际环境配置。',
          '识别请求失败：核对通道的服务类型、地址、凭据与网络。远程语音 API 不是完全离线识别。',
        ])
      ),
      section(
        'voice-workflow',
        '推荐组合',
        `<p>在 AI 助手的输入框放好光标，口述完整任务，检查识别文字后再发送；阅读外语资料时先划词翻译，再把已经理解的要求交给助手。语音输入负责减少打字，发送前的检查仍能帮助你避免错词改变任务含义。</p>`
      ),
    ].join(''),
  },
  {
    id: 'usage-island',
    group: '桌面与扩展',
    title: '用量岛',
    summary: '让用量显示就在桌面，按自己的习惯选择五种形态。',
    body: [
      section(
        'island-purpose',
        '哪些信息适合放在桌面',
        `<p>用量岛将常用账号的剩余额度、重置倒计时，或 API 模型余额收进小型桌面浮窗。工作时可以快速扫一眼，不必反复回到管理页。它负责显示状态，不会增加额度，也不会自动替所有工具切换账号。</p>`
      ),
      section(
        'island-setup',
        '第一次配置',
        steps([
          '在应用桌面顶部进入用量岛。先在账号中心或模型中心准备可用来源。',
          '选择希望显示的账号或模型，最多六个。优先放最常用、最容易耗尽额度的来源。',
          '选择外形与展开方向，再选择悬停、点击展开或常开。',
          '按桌面背景调整主题、大小和透明度，再启用用量岛。',
          '需要新数据时主动刷新，或根据需求设置刷新间隔。',
        ])
      ),
      section(
        'island-shapes',
        '五种形态怎么选',
        table(
          ['形态', '适合怎样摆放', '展开方向'],
          [
            ['横向', '屏幕边缘或宽一些的空位', '向左 / 向右'],
            ['上下', '侧边窄区域', '向上 / 向下'],
            ['圆盘', '紧凑地集中显示多个来源', '顺时针 / 逆时针'],
            ['列表', '希望逐项阅读状态', '按列表组织信息'],
            ['线条', '低占用的横向概览', '按所选方向展开'],
          ]
        ) + `<p>形态和方向只改变展示方式，不会改变账号权限、模型能力或路由顺序。</p>`
      ),
      section(
        'island-controls',
        '主题、大小、透明度与刷新',
        `<p>主题支持主题色、深色、浅色或跟随；大小范围为 70%–150%，透明度范围为 20%–100%。字太小可以先增加大小，再调整摆放位置。</p><p>默认使用手动刷新，也可以选择 5、15、30 或 60 分钟。来源是否支持刷新、能提供哪些字段，仍由对应接入决定。未知值不能当作零余额。</p><p>开启智能接入状态后，可以观察当前接入活动；它是状态展示，不是创建了另一条线路。</p>`
      ),
      section(
        'island-scenario',
        '与智能接入一起用',
        `<p>先建立日常接入方案，再把常用账号或模型加入用量岛。看到额度将尽时，回到对应页面刷新并核对，再调整来源或优先级。用量岛帮你发现需要关注的状态，账号与模型的真实应用操作仍在相应页面完成。</p>`
      ),
    ].join(''),
  },
  {
    id: 'pets',
    group: '桌面与扩展',
    title: '宠物与 TokenPet',
    summary: '把智能接入和 AI 生涯中可计入的 Token 转为宠物成长，了解孵化、升级和补给。',
    body: [
      section(
        'pet-entry',
        '从一只宠物开始',
        `<p>在应用桌面顶部进入宠物。当前有铁豆豆、彩虹独角兽、背鳍巨兽、九尾狐、外星人、袋鼠先生六种体素宠物，以及不同配色。你可以选择宠物、拖动旋转，或用方向键调整视角。</p><p>TokenPet 是宠物系统内的成长单位。它不等于 API 余额，不是可以提现的货币，也不会替服务商增加可用额度。</p>`
      ),
      section(
        'tokenpet-source',
        'TokenPet 从哪里来',
        `<p>TokenPet 可以来自智能接入记录的模型用量，也可以来自 AI 生涯读取到的受支持工具的本地 Token 记录。智能接入需要上游返回可识别的用量数据。要计入本地记录，请保留设置中的「我的AI生涯」开关。</p><p>宠物余额按新增可计入的用量更新，并对两种来源的重叠用量做去重。AI 生涯的图表可以显示估算用量，可计入 TokenPet 的本地用量来自工具实际记录的 Token 数。</p>`
      ),
      section(
        'pet-grow',
        '孵化与升级怎么操作',
        steps([
          '查看 TokenPet 余额，选择你想培养的宠物。',
          '点击升级，把可用余额投入成长。余额不足以一次完成整级时，可以累计本级经验。',
          '等待升级与阶段动画完成，再进行下一次操作。观察宠物从蛋、裂壳到幼体和成体的变化。',
          '需要培养更多宠物时，可以按页面显示的价格购买新蛋。当前新蛋为一亿 TokenPet，价格和升级成本以界面显示为准。',
        ])
      ),
      section(
        'pet-stages',
        '成长阶段',
        table(
          ['等级', '形态'],
          [
            ['0–9', '完整蛋'],
            ['10–19', '裂壳蛋'],
            ['20–29', '幼体'],
            ['30–49', '成长体'],
            ['50–60', '成体；当前满级为 60'],
          ]
        )
      ),
      section(
        'pet-rewards',
        '宠物补给分别有什么作用',
        list([
          '<strong>成长卡：</strong>增加宠物系统中的 TokenPet。',
          '<strong>双倍卡：</strong>影响成长卡收益，当前时长为 15 分钟；不是双倍模型额度。',
          '<strong>加速卡：</strong>让下一次补给更早，不会加速模型推理。',
        ]) +
          `<p>是否可以领取以及下一次补给时间，看页面倒计时。宠物是工作之外的陪伴体验，不是使用应用、模型或智能接入的前置条件。</p>`
      ),
    ].join(''),
  },
  {
    id: 'plugins',
    group: '桌面与扩展',
    title: '插件',
    summary: '发现和管理扩展，理解安装来源、权限与更新。',
    body: [
      section(
        'plugin-entry',
        '插件解决什么问题',
        `<p>应用桌面顶部的插件页用于发现和管理扩展。插件可以提供应用入口、账号接入、外观或其他功能。它与安装一个第三方 AI 客户端不同：客户端是你使用的工具，插件是在 EchoBird 内补充受支持能力。</p>`
      ),
      section(
        'plugin-find',
        '从目录里找扩展',
        steps([
          '打开插件页，在目录与已安装内容之间查看你需要的扩展。',
          '用搜索或分类缩小范围，例如应用、账号、外观、功能等。',
          '需要时切换国际、国内或 CNB 来源。刷新失败时先检查所选来源，已安装列表与在线目录并非同一份数据。',
          '选中扩展，阅读右侧名称、描述、来源、版本与权限，再按当前安装入口操作。',
        ])
      ),
      section(
        'plugin-import',
        '从仓库或本地目录添加',
        `<p>添加菜单提供仓库和本地目录入口。使用你确认来源的地址或扩展目录，等待候选扩展信息解析，再阅读权限并完成安装。不是任意文件夹都能成为有效插件。</p><p>账号插件涉及授权接入，模型请求权限可能让插件使用模型；剪贴板、配置、存储、命令或后台能力也各有用途。根据你要使用的功能核对权限，不要只看插件名字相似就安装。</p>`
      ),
      section(
        'plugin-manage',
        '启用、更新与卸载',
        `<p>安装后根据插件提供的控制项启用和使用。右侧可以检查更新；若新版新增权限，需要重新确认。取消确认时，不等于已经完成更新。</p><p>卸载有确认流程。扩展移除之后，对应账号能力或界面入口可能不可用；保留下来的缓存展示不表示该服务仍能继续执行操作。遇到更新失败，先检查来源、网络和具体错误，再重试。</p>`
      ),
      section(
        'plugin-account-use',
        '想添加的账号服务不在列表里',
        `<p>先检查该服务是否通过账号插件提供，以及插件是否已安装和启用。完成后回账号中心或对应工具页面查看。插件能增加接入方式，但不能绕过厂商登录、权限与套餐限制。</p>`
      ),
    ].join(''),
  },
  {
    id: 'news',
    group: '桌面与扩展',
    title: 'AI 资讯',
    summary: '按日期集中阅读资讯，在需要时回到原文。',
    body: [
      section(
        'news-read',
        '阅读当前日期的资讯',
        steps([
          '从侧栏进入 AI 资讯，等待内容加载。',
          '简体中文界面可以在国内和全球来源之间切换；其他界面语言使用全球来源。',
          '通过右侧日期树选择日期，列表展示所选日期的内容。',
          '查看标题、来源与相对时间；点击具体条目后打开原始文章。',
        ])
      ),
      section(
        'news-refresh',
        '刷新与历史缓存',
        `<p>需要新内容时使用刷新。网络失败时，已有缓存会保留，不必为了重新加载立刻清空历史或重装。查看过去内容时，也要核对当前来源和日期，避免以为历史数据全部消失。</p>`
      ),
      section(
        'news-purpose',
        '把阅读和执行分开',
        `<p>AI 资讯帮助你集中获取消息，原始内容与观点来自对应来源。看到一个新工具后，可以再到应用桌面确认是否收录；想试用前，核对它的实际系统要求和官网说明。阅读资讯不会自动安装工具，也不会自动让助手执行文章中的命令。</p><p>如果不需要资讯入口，可以在设置中关闭 AI 资讯，保留更简洁的侧栏。</p>`
      ),
    ].join(''),
  },
  {
    id: 'career',
    group: '桌面与扩展',
    title: 'AI 生涯',
    summary: '回顾本地会话、活跃记录和使用节奏，找回可继续的工作。',
    body: [
      section(
        'career-overview',
        '总览里能看到什么',
        `<p>AI 生涯整理受支持工具的本地会话和活动记录。总览包含会话数、消息数、约累计 Token、活跃天数与最长连续天数，并通过贡献热图和日活动图展示使用节奏。</p><p>会话按工具家族分组。Antigravity 家族归集桌面版和 CLI，WorkBuddy 家族归集 WorkBuddy 和 WorkBuddy AI。列表取决于本机可读取的记录。</p><p>可用字段因工具而异。图表可能包含估算 Token，实际记录的用量还可以<a href="#pets/tokenpet-source">计入 TokenPet</a>。</p>`
      ),
      section(
        'career-find',
        '找回一个会话',
        steps([
          '打开 AI 生涯，等待本地记录加载，先按日期观察活动趋势。',
          '选择工具家族，查看对应的会话列表。',
          '找到目标会话，检查时间、内容摘要以及可用的项目路径或会话信息。',
          '按该工具提供的操作复制会话 ID、恢复命令或项目路径，也可以定位记录文件。',
          '回到对应工具继续工作。并非每种工具、每个会话都提供完全相同的恢复能力。',
        ])
      ),
      section(
        'career-combine',
        '它与其他页面怎样搭配',
        `<p>应用桌面帮你打开工具，AI 生涯帮你回顾在工具中的活动。重新开始一项工作时，先找回会话和项目路径，再用应用桌面确认账号与模型来源，能减少从头复述上下文。</p><p>这里围绕本地会话和活动记录，不是多人任务看板。项目路径是会话的相关信息，复制路径不会自动迁移或备份整个项目。</p>`
      ),
    ].join(''),
  },
  {
    id: 'local-models',
    group: '核心工作流',
    title: '本地大模型',
    summary: '下载或扫描模型文件，准备运行引擎，再启动自己的模型服务。',
    body: [
      section(
        'local-entry',
        '先分清模型文件与引擎',
        `<p>本地大模型页面管理模型文件、推理引擎和服务进程。它属于完整版本，并受设置中的可选页面开关控制。</p><p>模型文件是权重，运行引擎负责加载并提供服务。下载完成不等于服务已经启动，装好引擎也不等于已经下载模型。常见本地文件使用 GGUF 格式。</p>`
      ),
      section(
        'local-run',
        '从第一个本地模型开始',
        steps([
          '在商店查看模型和硬件参考，选择适合这台机器的量化版本；已经有文件时，在本地添加模型目录并扫描。',
          '选择运行时，检测并安装对应引擎。需要时通过已有入口选择版本或升级。',
          '选择模型、端口、算力与上下文长度。先用保守配置跑通，再调整模型规模和上下文。',
          '点击启动，等待输出并核对服务状态、地址与访问密钥。失败时先看日志，不要连续重复启动。',
          '服务正常后，再让 AI 助手或其他支持的模型入口使用它。',
          '不使用时点击停止，释放运行服务占用的资源。离开页面不等于停止服务。',
        ])
      ),
      section(
        'local-platform',
        '系统与运行时怎么选',
        table(
          ['运行路径', '适用情况'],
          [
            ['llama.cpp', '三平台基础运行路径；性能取决于硬件和构建'],
            ['macOS Metal', '可利用相应 Apple 硬件加速'],
            ['NVIDIA CUDA', '使用受支持的 NVIDIA 环境和对应构建'],
            ['CPU', '没有合适 GPU 时的基础路径，速度取决于模型与硬件'],
            ['vLLM / SGLang', '当前界面仅在 Linux 且检测到 NVIDIA / AMD GPU 时提供相应选项'],
          ]
        ) +
          `<p>更长上下文、更大模型通常需要更多内存。给系统和其他工作程序留出空间，比只看模型文件大小更稳妥。</p>`
      ),
      section(
        'local-files',
        '目录、模型与自定义命令',
        `<p>移除扫描目录，只是从目录列表中移除，不会删除磁盘上的模型文件。下载完成后可以重新扫描。</p><p>高级用户可设置自定义引擎路径和启动参数。第一次使用先保留能工作的默认流程，不要同时改未知参数、端口和模型格式，否则难以确定失败来源。</p>`
      ),
      section(
        'local-use',
        '与 AI 助手组合',
        `<p>先确认本地服务成功，再在助手里选择可用模型来源。模型运行与任务执行分成两步，便于排查：找不到模型先看文件与扫描，连不上先看进程、端口和密钥，内存不足先减小模型或上下文。</p><p>推理在本机运行，不代表所有任务都离线。助手下载依赖、访问网页或调用外部服务时，仍可能使用网络。</p>`
      ),
    ].join(''),
  },
  {
    id: 'settings',
    group: '帮助与参考',
    title: '设置与个性化',
    summary: '调整界面、语言、页面开关，以及与日常使用相关的行为。',
    body: [
      section(
        'settings-entry',
        '在哪里打开设置',
        `<p>从侧栏底部的设置入口打开。设置按常规、外观和语言组织；调整前先确认你要改的是整个应用，还是某个功能自己的设置。</p>`
      ),
      section(
        'settings-general',
        '常规设置',
        table(
          ['项目', '作用'],
          [
            ['界面缩放', '根据屏幕和阅读习惯调整界面大小，可先试自动缩放'],
            ['关闭窗口行为', '选择直接关闭、最小化到托盘或每次询问'],
            ['开机启动', '控制系统登录后是否启动 EchoBird'],
            ['自动领取', '管理支持的自动领取能力，不等于所有服务都有奖励'],
            [
              '敏感信息保护',
              '使用智能接入时识别并增强密钥、Token、密码等信息防护；相关映射在本机保存',
            ],
            ['可选页面', '按需要显示 AI 资讯、AI 生涯和本地大模型'],
          ]
        )
      ),
      section(
        'settings-appearance',
        '外观与背景',
        `<p>选择配色，以及浅色、深色或跟随系统。背景有无背景、字符流、碳纤维、碳岩等选项，可以按桌面和阅读习惯搭配。界面文字偏小时，优先调整界面缩放，不必改变系统分辨率。</p><p>用量岛、语音岛还有各自的主题与大小设置。主窗口外观改变，不等于它们所有参数都会自动改成同一值。</p>`
      ),
      section(
        'settings-language',
        '语言',
        `<p>客户端提供 12 种界面语言，包括 English、简体中文、繁體中文、日本語、한국어、Español、Français、Deutsch、Português、Русский、Tiếng Việt 和 Türkçe。</p><p>首次启动且没有保存过语言时，EchoBird 从系统提供的首选语言中选择第一个受支持的语言，没有匹配时使用英语。你在「设置 → 语言」手动选择的语言会优先用于后续启动。模型 ID、服务商错误和第三方内容可能保留原始语言。</p>`
      ),
      section(
        'settings-optional',
        '找不到入口，先检查这里',
        `<p>不需要 AI 资讯或活动回顾时，可以关闭相应页面；之后也可以重新打开。本地大模型还要看当前发行版本是否包含该能力。</p><p>用量岛的桌面启用与来源在用量岛页管理；语音输入要先有可用通道。不要把页面显示开关、功能启用开关和服务运行状态混为一谈。</p>`
      ),
    ].join(''),
  },
  {
    id: 'workflows',
    group: '帮助与参考',
    title: '组合使用教程',
    summary: '把独立页面连成真正可用的工作流，理解每一步带来的效果。',
    body: [
      section(
        'workflow-account',
        '路线一：沿用现有订阅',
        steps([
          '<strong>应用桌面：</strong>识别或安装你习惯的客户端。',
          '<strong>账号中心：</strong>添加官方账号，核对身份与授权。',
          '<strong>应用桌面：</strong>选择客户端、选择账号，再执行应用与启动。',
          '<strong>真实客户端：</strong>检查身份并发起请求；需要时回账号中心刷新额度。',
        ]) +
          `<p><strong>得到的效果：</strong>账号状态集中管理，工具仍按熟悉的方式使用。添加账号和切换客户端有明确分工。</p>`
      ),
      section(
        'workflow-api',
        '路线二：多个工具，复用模型',
        steps([
          '<strong>模型中心：</strong>保存服务地址、Key 和模型 ID，点击「测试速度」检查连接与延迟。',
          '<strong>应用桌面：</strong>为支持的工具选择这条模型并应用配置。',
          '<strong>第二个工具：</strong>复用同一模型条目，按它支持的协议应用。',
          '<strong>验证：</strong>分别在工具里请求，确认不是只在 EchoBird 保存了配置。',
        ]) +
          `<p><strong>得到的效果：</strong>减少重复输入，保留清楚的模型来源。协议和能力仍以每个工具及模型的支持情况为准。</p>`
      ),
      section(
        'workflow-route',
        '路线三：常用模型与备用线路',
        steps([
          '在模型中心验证首选和备用 API，也可以准备受支持的账号来源。',
          '在智能接入创建方案，设置实际入口与密钥，按优先级安排来源。',
          '把编程客户端接入该方案，发起真实请求。',
          '在统计中观察完成与切换结果；把常用用量加入用量岛。',
        ]) +
          `<p><strong>得到的效果：</strong>客户端连接相对稳定，来源可以集中调整。看到额度或失败变化时，有状态信息可帮助判断下一步，而不是盲目重复请求。</p>`
      ),
      section(
        'workflow-install',
        '路线四：从报错到继续工作',
        steps([
          '在应用桌面确认安装状态，保留无法启动时的具体错误。',
          '进入 AI 助手，说明工具名、系统、错误和期望结果。',
          '观察环境检查和工具输出，必要时按系统提示处理权限。',
          '回应用桌面刷新检测并实际启动，再确认问题已经解决。',
        ]) +
          `<p><strong>得到的效果：</strong>把安装排障和实际验收连起来。助手的总结帮助理解过程，真实启动结果用来确认效果。</p>`
      ),
      section(
        'workflow-voice',
        '路线五：口述需求，保持专注',
        `<p>先在语音输入配置通道并测试麦克风，再把光标放到 AI 助手或你常用的工具里。口述任务、检查识别文字、发送。工作时用用量岛观察状态；通过智能接入或 AI 生涯记录的可计入用量，也可以在<a href="#pets/tokenpet-source">宠物页</a>转为 TokenPet。</p>`
      ),
      section(
        'workflow-local',
        '路线六：自己的硬件，自己的模型服务',
        `<p>本地大模型准备文件与引擎并启动服务，再让支持的模型入口和 AI 助手使用它。遇到问题先分清是服务没启动、模型不可用，还是任务本身失败。这样能把「运行模型」和「让模型做事」分别验证。</p>`
      ),
    ].join(''),
  },
  {
    id: 'support',
    group: '帮助与参考',
    title: '意见反馈与更新日志',
    summary: '收集有用信息、选择反馈渠道，并了解每次更新发生了什么。',
    body: [
      section(
        'support-entry',
        '进入意见反馈',
        `<p>点击客户端标题栏的意见反馈，或通过系统菜单进入对应页面。这里帮助你准备反馈信息、选择外部提交渠道，不是一个会自动上传所有内容的工单表单。</p>`
      ),
      section(
        'support-submit',
        '反馈一个问题',
        steps([
          '先记录系统与架构、EchoBird 版本、页面和工具名，以及触发问题的步骤。',
          '需要排查错误时，点击复制最近 30 条日志。复制不等于已经发送，日志仍需要你在反馈页面中粘贴。',
          '通过页面提供的 GitHub 入口创建 Issue；简体中文界面还提供 Gitcode 反馈入口。',
          '描述预期结果和实际结果，附上必要截图或日志，提交前检查账号、密钥和其他敏感内容。',
        ]) +
          `<p>其他界面语言还提供邮箱按钮，点击会复制 hi@echobird.ai；这一步不会自动发送邮件。你可以在自己的邮件工具中继续联系。</p>`
      ),
      section(
        'support-suggest',
        '推荐应用或提出建议',
        `<p>同样可以通过外部反馈入口描述希望接入的工具或想改善的流程。写清楚工具名称、官方地址、使用场景，以及你当前需要手动完成哪些步骤，通常比只写“希望支持”更容易理解。功能建议不必为了提交而先复制错误日志。</p>`
      ),
      section(
        'changelog',
        '更新日志与安装更新的区别',
        `<p>标题栏的更新日志打开版本说明弹窗，展示版本、发布日期和相应语言的变更说明。首次安装或升级到尚未读过的版本时，也可能自动打开一次。</p><p>查看版本说明后，可以用侧栏的下载按钮获取更新。读取版本说明失败时，可以稍后重试。</p>`
      ),
      section(
        'install-update',
        '下载并安装客户端更新',
        steps([
          '检测到新版本后，点击左侧侧栏的下载图标。安装包会保存到系统的下载文件夹。',
          'Windows 下载完成后，点击侧栏的安装包图标或「安装」。EchoBird 退出后会打开安装向导，请按向导完成更新。',
          'macOS 或 Linux 下载后，如果侧栏显示安装包图标或「打开文件夹」，点击即可找到保存的安装包，再按系统流程安装。部分旧版客户端会在下载完成后直接打开文件夹。',
        ]) +
          `<p>客户端内下载失败时，可以从<a href="./#download">官网下载区</a>选择适合当前系统和处理器的安装包。</p>`
      ),
    ].join(''),
  },
  {
    id: 'troubleshooting',
    group: '帮助与参考',
    title: '常见问题与排查',
    summary: '先找到问题发生在哪一层，再做对应的检查。',
    body: [
      section(
        'issue-account',
        '账号添加成功，客户端却没切换',
        `<p>添加只负责保存。回到应用桌面选中对应客户端与账号，执行当前主操作，并检查运行中的客户端是否需要处理。不要只根据右侧高亮判断所有窗口已完成切换。</p>`
      ),
      section(
        'issue-model',
        '模型保存了，工具还是旧模型',
        `<p>检查是否在应用桌面应用了该模型，工具是否支持对应协议，以及配置写入选项是否允许操作。先在模型中心点击「测试速度」检查连接，再在真实工具或 AI 助手发送请求，验证回复和实际配置，比重复保存同一条目更有效。</p>`
      ),
      section(
        'issue-network',
        '模型连不上或路由请求失败',
        steps([
          '直接模型：核对地址、Key、模型 ID 和服务的地区/套餐入口。',
          '智能接入：确认 EchoBird 仍在运行，工具指向当前方案显示的地址与密钥。',
          '检查来源授权、启用状态与模型目录，区分一个上游失败和最终请求失败。',
          '在对应页面明确测试或刷新，再发一次实际请求；保留错误原文。',
        ])
      ),
      section(
        'issue-quota',
        '余额或额度为什么是空的',
        `<p>服务能回答请求，不等于开放了用量查询。有些来源需要额外用量配置，有些只提供部分指标。使用明确刷新，并检查授权和服务说明；未知值不等于零。不同周期和计量单位也不能直接相加。</p>`
      ),
      section(
        'issue-install',
        '安装失败或工具没被识别',
        `<p>先确认厂商支持当前系统和架构，再检查网络、权限、依赖与安装输出。安装完成后回应用桌面刷新；仍未识别时核对工具路径。AI 助手说完成后，也要实际启动验证。</p>`
      ),
      section(
        'issue-voice',
        '语音有结果，却没有回填',
        `<p>先复制保留的识别文字，避免重说。之后检查目标输入框焦点、系统权限与快捷键冲突。macOS 关注辅助功能权限；Linux/Wayland 按桌面实际支持的桥接能力处理。</p>`
      ),
      section(
        'issue-pets',
        '用了很多 Token，TokenPet 没变化',
        `<p>宠物根据智能接入账本的新增记录入账，不覆盖所有网页或第三方客户端消费。先确认「记录统计」已开启、请求经过智能接入，且上游响应包含可识别的用量。TokenPet 也不是 API 余额。</p>`
      ),
      section(
        'issue-help',
        '怎样更高效地反馈',
        `<p>记录系统与架构、EchoBird 版本、页面和工具名、已经执行的步骤、错误原文，以及你期望的结果。分享截图前隐藏账号与密钥。你可以通过 <a href="https://github.com/edison7009/EchoBird/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a> 或 <a href="mailto:hi@echobird.ai">hi@echobird.ai</a> 联系我们。</p>`
      ),
    ].join(''),
  },
  {
    id: 'open-bridge',
    group: '开放接口',
    title: '读取和调用 EchoBird',
    summary: 'OpenBridge：让本机的其他应用读取 EchoBird 的账号和模型列表，并调用 EchoBird 切换模型或账号。',
    body: [
      `<p class="doc-lead">OpenBridge 是 EchoBird 在本机提供的开放接口。终端、编辑器插件或你自己的脚本可以通过它读取某个工具在 EchoBird 里的账号和模型，并让 EchoBird 切换到其中一项，例如额度用完时自动换一个账号继续工作。切换仍由 EchoBird 完成，接入方不需要读写任何工具的配置文件。</p>`,
      section(
        'bridge-scope',
        '它能做什么，不做什么',
        list([
          '<strong>能做：</strong>查询 EchoBird 是否在运行、列出某个工具的账号和模型（含套餐与额度）、切换到其中一项、让 EchoBird 打开该工具的面板。',
          '<strong>不做：</strong>任何接口都不会返回密码、API Key、Token 等凭据；也不能新增、删除或修改账号和模型，这些仍在 EchoBird 里管理。',
          '<strong>目前支持的工具：</strong><code>claudecode</code>（Claude Code）和 <code>codex</code>（Codex）。以 <code>/bridge/status</code> 返回的 <code>tools</code> 为准。',
        ])
      ),
      section(
        'bridge-connect',
        '找到接口并通过鉴权',
        `<p>EchoBird 运行时会写入一个连接文件，退出时删除：</p>` +
          `<pre><code>~/.echobird/config/open-bridge.json
（Windows：%USERPROFILE%\\.echobird\\config\\open-bridge.json）

{
  "bridgeVersion": 1,
  "port": 53690,
  "token": "随机生成的 64 位十六进制字符串",
  "pid": 12345,
  "echobirdVersion": "6.4.9"
}</code></pre>` +
          steps([
            '读取连接文件。文件不存在，说明 EchoBird 没有运行；<code>pid</code> 对应的进程已退出，说明文件是残留的。',
            '检查 <code>bridgeVersion</code>，只接入你支持的版本。',
            '向 <code>http://127.0.0.1:{port}</code> 发请求，每个请求都带上请求头 <code>Authorization: Bearer {token}</code>。',
            '不要缓存 token 或端口：EchoBird 每次启动都会生成新的 token，端口被占用时也会换一个。请求失败时重新读取连接文件。',
          ])
      ),
      section(
        'bridge-endpoints',
        '接口列表',
        table(
          ['方法与路径', '作用', '成功时返回'],
          [
            ['<code>GET /bridge/status</code>', '确认可用，查看支持的工具', '<code>{"bridgeVersion":1,"echobirdVersion":"…","tools":["claudecode","codex"]}</code>'],
            ['<code>GET /bridge/tools/{tool}/entries</code>', '列出该工具的账号和模型，按 EchoBird 中的顺序', '<code>{"entries":[条目…]}</code>'],
            ['<code>POST /bridge/tools/{tool}/entries/{id}/activate</code>', '切换到某个账号或模型', '<code>{"ok":true,"entry":条目}</code>'],
            ['<code>POST /bridge/tools/{tool}/open</code>', '显示 EchoBird 窗口并打开该工具的面板，例如引导用户登录', '<code>{"ok":true}</code>'],
          ]
        ) +
          `<p>EchoBird 刚启动后的第一次列表请求会刷新各账号额度，可能需要二三十秒，建议把读取超时设为 45 秒左右；之后的请求通常很快。</p>`
      ),
      section(
        'bridge-entry',
        '条目字段',
        table(
          ['字段', '含义'],
          [
            ['<code>id</code>', '条目标识，形如 <code>account:…</code> 或 <code>model:…</code>，切换时原样放进路径（需 URL 编码）'],
            ['<code>kind</code>', '<code>account</code>（官方账号）或 <code>model</code>（模型配置）'],
            ['<code>label</code>', '显示名称，例如账号邮箱或模型名'],
            ['<code>plan</code>', '套餐名称，没有时为 <code>null</code>'],
            ['<code>active</code>', '是否是该工具当前正在使用的条目'],
            ['<code>available</code>', '是否可以切换过去'],
            ['<code>quota</code>', '额度信息，未知时为 <code>null</code>；<code>windows</code> 中每项有 <code>label</code>（如 5h、7d）、<code>usedPercent</code>（已用百分比 0–100）和 <code>resetAt</code>（重置时间，毫秒时间戳，可能为 <code>null</code>）'],
          ]
        )
      ),
      section(
        'bridge-example',
        '示例',
        `<pre><code>PORT=$(jq -r .port ~/.echobird/config/open-bridge.json)
TOKEN=$(jq -r .token ~/.echobird/config/open-bridge.json)

# 列出 Claude Code 的账号和模型
curl -s -H "Authorization: Bearer $TOKEN" \\
  http://127.0.0.1:$PORT/bridge/tools/claudecode/entries

# 切换到某一项（id 来自上一步，需 URL 编码）
curl -s -X POST -H "Authorization: Bearer $TOKEN" \\
  http://127.0.0.1:$PORT/bridge/tools/claudecode/entries/account%3A{账号ID}/activate</code></pre>`
      ),
      section(
        'bridge-errors',
        '错误处理',
        `<p>出错时返回 <code>{"ok":false,"error":"错误码"}</code>：</p>` +
          table(
            ['错误码', 'HTTP 状态', '含义与建议'],
            [
              ['<code>unauthorized</code>', '401', 'token 缺失或已失效。重新读取连接文件。'],
              ['<code>unsupportedTool</code>', '404', '该工具暂不支持。以 <code>/bridge/status</code> 的 <code>tools</code> 为准。'],
              ['<code>toolNotInstalled</code>', '列表 409 / 切换 200', '这台电脑上没有安装该工具。'],
              ['<code>entryNotFound</code>', '200', '条目已在 EchoBird 中被删除或改名。重新获取列表。'],
              ['其他文字', '200 或 409', '来自 EchoBird 切换逻辑的说明，例如账号授权已过期，可直接展示给用户。'],
            ]
          ) +
          `<p>切换接口即使失败也可能返回 200，请以响应里的 <code>ok</code> 判断结果。</p>`
      ),
      section(
        'bridge-safety',
        '安全与使用约定',
        list([
          '接口只监听 <code>127.0.0.1</code>，局域网和外网都无法访问；连接文件只有当前用户可读。',
          '网页无法读取连接文件，拿不到 token，因此不能借浏览器操控 EchoBird。',
          '切换会改变该工具全局的登录或模型，正在使用它的其他窗口也会受影响。请只在用户开启了相应功能、或明确操作时才切换，不要频繁轮询切换。',
          '接口按 <code>bridgeVersion</code> 演进：同一版本内只会新增字段，不会改变已有字段的含义。',
        ])
      ),
    ].join(''),
  },
  {
    id: 'application-connector',
    group: '开放接口',
    title: '自定义应用接入模型切换',
    summary: '用 JSON 连接器，让 EchoBird 为本机已安装的应用切换模型。',
    body: [
      section(
        'connector-workflow',
        '接入已安装的应用',
        steps([
          '在应用详情选择<strong>接入到模型切换</strong>，发送填入 AI 助手输入框的短语。助手询问时，可以提供官网、配置文档或源码仓库链接。',
          '助手核实支持后会询问是否接入。回复确认后，由 EchoBird 查找应用配置并完成接入。成功后，应用会出现在<strong>「我的」</strong>。',
          '在「我的」里选一个兼容模型，用底部按钮切换或启动。要撤销切换，选择<strong>恢复切换前的配置</strong>并应用。',
        ])
      ),
      section(
        'connector-format',
        '连接器 v1 格式',
        '<p>应用需要有一个不超过 1 MiB 的现有 JSON 配置文件，API 基础地址、模型 ID 和密钥分别保存为文本字段。Chat Completions 使用 <code>openai</code>，Responses API 使用 <code>openai-responses</code>，Messages API 使用 <code>anthropic</code>。路径数组逐项填写从根对象到字段的原始键名。</p>' +
          applicationConnectorExample +
          '<p>这个示例对应 <code>provider</code> 对象下的三个字段。草稿只填写字段路径，实际值由 EchoBird 从所选模型取得。恢复时只还原仍保留 EchoBird 写入值的字段，用户后来手动修改的字段会保留。</p>'
      ),
    ].join(''),
  },
  {
    id: 'model-import',
    group: '开放接口',
    title: '模型商/中转站 快速导入',
    summary: '在控制台添加「导入到 EchoBird」复制图标，让你的客户快速导入模型配置。',
    body: [
      section(
        'import-flow',
        '用户如何导入',
        `<p>模型服务商和 New API、Sub2API 等中转站可以在模型旁放一个复制图标，悬停提示为「${modelImportTooltip}」。用户点击图标复制链接。</p>`
      ),
      section(
        'link-fields',
        '链接格式和字段',
        '<p>链接以 <code>echobird://models/add?</code> 开头，用 <code>URLSearchParams</code> 编码查询参数。字段名区分大小写。服务同时支持 OpenAI 和 Anthropic 时，可在一条链接里带上两个地址。只支持一种协议时，填写对应的地址即可。</p>' +
          table(
            ['字段', '是否必填', '取值'],
            [
              ['<code>name</code>', '必填', '模型在列表中的显示名称。'],
              ['<code>modelId</code>', '必填', '服务商 API 接受的准确模型 ID。'],
              ['<code>baseUrl</code>', '至少一个地址', 'OpenAI 兼容基础地址，例如 https://api.example.invalid/v1。'],
              ['<code>anthropicUrl</code>', '至少一个地址', 'Anthropic 兼容基础地址，例如 https://api.example.invalid/anthropic。'],
              ['<code>apiKey</code>', '选填', '当前用户的 API Key。免密钥服务或需要用户手动填写时可省略。'],
            ]
          ) +
          '<p>地址必须使用 HTTP 或 HTTPS。请传入基础地址，去掉内嵌凭据、查询参数和片段。</p>'
      ),
      section(
        'button-code',
        '按钮代码',
        '<p>将示例中的模型和 API 地址替换为实际值。在 HTTPS 控制台使用当前登录用户选择的模型和密钥生成链接。</p>' +
          modelImportExample('导入到 EchoBird', modelImportTooltip, '链接已复制', '复制失败') +
          '<p>示例会为 <code>Example Gateway</code> 预填两个 API 地址和模型 ID <code>example/model</code>。可用示例地址和密钥验证导入和保存流程。</p>' +
          '<p>含 API Key 的链接本身就是凭据。请只在用户登录后的控制台生成，避免将它放入公开页面、统计事件或日志。</p>'
      ),
      section(
        'gateway-integrations',
        'New API 和 Sub2API 接入',
        modelImportIntegrationGuides('zh', modelImportTooltip)
      ),
    ].join(''),
  },
];
