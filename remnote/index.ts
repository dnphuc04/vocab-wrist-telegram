import { declareIndexPlugin, ReactRNPlugin } from '@remnote/plugin-sdk';
import type { RemObject } from '@remnote/plugin-sdk/dist/name_spaces/rem';

const rootId = 'DevLzQ23x57jSnnZh';
const scope = `Study4-${rootId}`;
const done = /\(done\)/i;
let timer: ReturnType<typeof setInterval> | undefined;
let running = false;
let lastExport = '';

type ExportCard = { id: string; docId: string; docTitle: string; front: string; answer: string };

function emphasized(parts: RemObject['text']) {
  return parts?.filter(part => typeof part === 'object' && 'b' in part && part.b && 'text' in part).map(part => (part as { text: string }).text).join(' ').trim() || '';
}

async function collect(plugin: ReactRNPlugin): Promise<ExportCard[]> {
  const root = await plugin.rem.findOne(rootId);
  if (!root) throw new Error('Không tìm thấy English → Toeic → Study4');
  const cards: ExportCard[] = [];
  async function scan(rem: RemObject, docId: string, docTitle: string) {
    const title = rem.text ? await plugin.richText.toString(rem.text) : '';
    if (done.test(title)) return;
    const isDocument = await rem.isDocument();
    if (isDocument) { docId = rem._id; docTitle = title; }
    if (rem.backText) {
      const back = await plugin.richText.toString(rem.backText);
      const generated = await rem.getCards();
      const bold = emphasized(rem.text);
      const word = title.match(/^\s*\(([^)]+)\)\s*\./)?.[1] || bold || title;
      const meaning = emphasized(rem.backText);
      let answer = !meaning || back.toLowerCase().startsWith(`(${meaning.toLowerCase()})`) ? back : `${meaning}\n\n${back}`;
      if (word !== title) answer += `\n\nVí dụ: ${title}`;
      for (const card of generated) {
        if (card.type !== 'forward' && card.type !== 'backward') continue;
        if (!title || !back) continue;
        // Study English vocabulary with the English side as the prompt.
        cards.push({ id: card._id, docId, docTitle, front: word, answer });
      }
    }
    for (const child of await rem.getChildrenRem()) await scan(child, docId, docTitle);
  }
  const documents = await root.getChildrenRem();
  if (!documents.length) throw new Error('Study4 chưa tải xong hoặc không có tài liệu');
  for (const document of documents) {
    const title = document.text ? await plugin.richText.toString(document.text) : '';
    if (!done.test(title)) await scan(document, document._id, title);
  }
  return cards;
}

async function synchronize(plugin: ReactRNPlugin, manual = false) {
  if (running) return;
  running = true;
  try {
    const endpoint = await plugin.settings.getSetting<string>('api');
    const secret = await plugin.settings.getSetting<string>('secret');
    if (!endpoint || !secret) {
      if (manual) await plugin.app.toast('Cấu hình URL AWS và mã đồng bộ trong Settings → Plugins → Vocab Wrist.');
      return;
    }
    const cards = await collect(plugin);
    const body = JSON.stringify({ scope, cards });
    if (body === lastExport && !manual) return;
    const result = await fetch(`${endpoint.replace(/\/$/, '')}/sync`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sync-secret': secret }, body });
    if (!result.ok) throw new Error(`AWS HTTP ${result.status}`);
    lastExport = body;
    await plugin.app.toast(`Vocab Wrist: đồng bộ ${cards.length} flashcard.`);
  } catch (error) {
    console.error('Vocab Wrist sync failed', error);
    await plugin.app.toast(`Vocab Wrist: ${String(error)}`);
  } finally { running = false; }
}

async function activate(plugin: ReactRNPlugin) {
  await plugin.settings.registerStringSetting({ id: 'api', title: 'AWS endpoint', defaultValue: '' });
  await plugin.settings.registerStringSetting({ id: 'secret', title: 'Mã đồng bộ', defaultValue: '' });
  await plugin.app.registerCommand({ id: 'vocab-wrist-sync', name: 'Vocab Wrist: Đồng bộ ngay', action: () => synchronize(plugin, true) });
  await plugin.app.waitForInitialSync();
  void synchronize(plugin);
  timer = setInterval(() => void synchronize(plugin), 120000);
}
async function deactivate() { if (timer) clearInterval(timer); }
declareIndexPlugin(activate, deactivate);
