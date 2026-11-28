import { docPath } from './site-locale.js';

const newApiGuideId = 'new-api-integration';
const sub2ApiGuideId = 'sub2api-integration';

export function modelImportSummaryLinks(articleId, locale) {
  if (articleId !== 'model-import') return '';
  const page = docPath(locale, articleId);
  return `<a href="${page}#${newApiGuideId}">New API</a><a href="${page}#${sub2ApiGuideId}">Sub2API</a>`;
}

const newApiSource =
  'https://github.com/QuantumNous/new-api/blob/04dfcbb7128982d78b63a2ecb15f6d20c7305f44/web/src/features/keys/components/data-table-row-actions.tsx#L237-L255';
const sub2ApiSource =
  'https://github.com/Wei-Shaw/sub2api/blob/f53641e53c8da5efd959595c1eac696bdc0a3a57/frontend/src/views/user/KeysView.vue#L402-L411';

const codeBlock = (source) =>
  '<pre><code>' +
  source.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') +
  '</code></pre>';

const newApiAction = (text, tooltip) => String.raw`<DropdownMenuItem
  title=${JSON.stringify(tooltip)}
  disabled={isRealKeyLoading}
  onClick={async () => {
    const modelId = window.prompt(${JSON.stringify(text.modelPrompt)})?.trim()
    if (!modelId) return

    const key = await resolveRealKey(apiKey.id)
    if (!key) return

    const root = getServerAddress().replace(/\/+$/, '').replace(/\/v1$/i, '')
    const params = new URLSearchParams({
      name: apiKey.name || modelId,
      modelId,
      baseUrl: root + '/v1',
      anthropicUrl: root,
      apiKey: key,
    })
    const link = 'echobird://models/add?' + params.toString()

    if (await copyToClipboard(link)) toast.success(${JSON.stringify(text.copied)})
    else toast.error(${JSON.stringify(text.failed)})
  }}
>
  ${text.label}
  <DropdownMenuShortcut>
    <Copy size={16} />
  </DropdownMenuShortcut>
</DropdownMenuItem>`;

const sub2ApiButton = (text, tooltip) => `<button
  v-if="row.group?.platform === 'openai' || row.group?.platform === 'anthropic'"
  type="button"
  title=${JSON.stringify(tooltip)}
  @click="importToEchoBird(row)"
  class="flex flex-col items-center gap-0.5 rounded-lg p-1.5 text-gray-500"
>
  <Icon name="copy" size="sm" />
  <span class="text-xs">${text.label}</span>
</button>`;

const sub2ApiAction = (text) => String.raw`const importToEchoBird = async (row: ApiKey) => {
  const platform = row.group?.platform
  if (platform !== 'openai' && platform !== 'anthropic') return

  const modelId = window.prompt(${JSON.stringify(text.modelPrompt)})?.trim()
  if (!modelId) return

  const root = (publicSettings.value?.api_base_url || window.location.origin)
    .replace(/\/+$/, '')
    .replace(/\/v1$/i, '')
  const params = new URLSearchParams({
    name: row.name || modelId,
    modelId,
    apiKey: row.key,
  })
  if (platform === 'openai') params.set('baseUrl', root + '/v1')
  else params.set('anthropicUrl', root)
  await clipboardCopy('echobird://models/add?' + params.toString(), ${JSON.stringify(text.copied)})
}`;

const copy = {
  zh: {
    label: '导入到 EchoBird',
    modelPrompt: '填写要导入的模型 ID',
    copied: '链接已复制',
    failed: '复制失败',
    newApiStart: `<p>打开 <code>web/src/features/keys/components/data-table-row-actions.tsx</code>，搜索 <code>Copy Connection Info</code> 找到「复制连接信息」菜单项。把下面的代码贴在该项结束后、紧接着的 <code>&lt;DropdownMenuSeparator /&gt;</code> 之前。文件里已包含读取完整密钥、复制和消息提示所需的函数。<a href="${newApiSource}">查看 New API 源码位置</a></p>`,
    newApiCheck:
      '<p>示例同时填 OpenAI 和 Anthropic 的地址。用当前密钥实际可调用的模型 ID 测试。站点只为该模型提供一种协议时，删掉另一种地址对应的字段。</p>',
    sub2ApiStart: `<p>打开 <code>frontend/src/views/user/KeysView.vue</code>，搜索 <code>openUseKeyModal(row)</code> 找到「使用密钥」按钮。把下面的按钮紧接着贴在它后面。<a href="${sub2ApiSource}">查看 Sub2API 源码位置</a></p>`,
    sub2ApiHandler:
      '<p>在同一个文件的 <code>&lt;script setup&gt;</code> 里，找到 <code>const copyToClipboard =</code>，把下面的函数粘贴到该函数结束后。按钮会在 OpenAI 和 Anthropic 分组的密钥行显示，并按分组填入对应的 API 地址。</p>',
    deployment: (service) =>
      `<p>使用 Docker 部署时，在源码根目录构建镜像。然后回到原部署目录，把原 Compose 文件中 <code>${service}</code> 服务的 <code>image</code> 改为 <code>${service}:echobird</code>，执行 <code>docker compose up -d --no-deps ${service}</code>。原来使用 <code>-f</code> 指定文件的，继续带上同一个参数。沿用现有数据库、卷和环境配置。</p>`,
  },
  en: {
    label: 'Import to EchoBird',
    modelPrompt: 'Enter the model ID to import',
    copied: 'Link copied',
    failed: 'Copy failed',
    newApiStart: `<p>Open <code>web/src/features/keys/components/data-table-row-actions.tsx</code> and search for <code>Copy Connection Info</code> in the API key row menu. Paste this code after that item and before the next <code>&lt;DropdownMenuSeparator /&gt;</code>. The file already has the functions for reading the full key, copying text, and showing feedback. <a href="${newApiSource}">View the New API source</a></p>`,
    newApiCheck:
      '<p>The example includes both OpenAI and Anthropic addresses. Test it with a model ID the current key can call. If your service offers one protocol for that model, remove the other address field.</p>',
    sub2ApiStart: `<p>Open <code>frontend/src/views/user/KeysView.vue</code> and search for <code>openUseKeyModal(row)</code> to find the Use Key button. Paste this button immediately after it. <a href="${sub2ApiSource}">View the Sub2API source</a></p>`,
    sub2ApiHandler:
      '<p>In the same file, find <code>const copyToClipboard =</code> inside <code>&lt;script setup&gt;</code> and paste this function right after it ends. The button appears on keys in OpenAI and Anthropic groups and includes the API address for that group.</p>',
    deployment: (service) =>
      `<p>For a Docker deployment, build the image from the source root. In your original deployment directory, set the <code>${service}</code> service’s <code>image</code> to <code>${service}:echobird</code> in your existing Compose file, then run <code>docker compose up -d --no-deps ${service}</code>. Keep the same <code>-f</code> argument if you used one, along with your existing database, volumes, and environment settings.</p>`,
  },
};

export function modelImportIntegrationGuides(locale, tooltip) {
  const text = copy[locale];
  return [
    `<details id="${newApiGuideId}"><summary>New API</summary>`,
    text.newApiStart,
    codeBlock(newApiAction(text, tooltip)),
    text.newApiCheck,
    text.deployment('new-api'),
    codeBlock('docker build -t new-api:echobird .'),
    '</details>',
    `<details id="${sub2ApiGuideId}"><summary>Sub2API</summary>`,
    text.sub2ApiStart,
    codeBlock(sub2ApiButton(text, tooltip)),
    text.sub2ApiHandler,
    codeBlock(sub2ApiAction(text)),
    text.deployment('sub2api'),
    codeBlock('docker build -t sub2api:echobird .'),
    '</details>',
  ].join('');
}
