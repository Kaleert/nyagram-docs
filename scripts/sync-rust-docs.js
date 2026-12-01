import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rust = process.argv[2] ? resolve(process.argv[2]) : resolve(site, '..', 'nyagram-rust');
const destination = join(site, 'public/rust-data');
const docs = join(destination, 'docs');
const versions = join(destination, 'version');
const { version, telegramApiVersion, repository } = JSON.parse(readFileSync(join(rust, 'package.json'), 'utf8'));
const pages = [
  { source: 'README.ru.md', file: 'intro.md', label: 'README на русском', link: '/docs/intro' },
  { source: 'README.md', file: 'intro-en.md', label: 'README in English', link: '/docs/intro-en' },
];

function readMarkdown(source) {
  return readFileSync(join(rust, source), 'utf8').replace(
    /\]\(((?:\.{1,2}\/)?[\w-][\w./-]*)(#[^\s)]*)?\)/g,
    (_, href, fragment = '') => {
      const target = posix.normalize(href);
      const page = pages.find(page => page.source === target);
      const link = page?.link ?? `${repository}/blob/HEAD/${target}`;
      return `](${link}${fragment})`;
    }
  );
}

const readmes = pages.map(({ file, source }) => [file, readMarkdown(source)]);
const api = readFileSync(join(rust, 'target/nyagram-docs/api.yaml'));

mkdirSync(docs, { recursive: true });
mkdirSync(versions, { recursive: true });
for (const [file, content] of readmes) {
  writeFileSync(join(docs, file), content);
}
for (const file of readdirSync(docs, { withFileTypes: true })) {
  if (file.isFile() && file.name.endsWith('.md') && !pages.some(page => page.file === file.name)) {
    rmSync(join(docs, file.name));
  }
}
writeFileSync(join(versions, `${version}.md`), `# Nyagram Rust ${version}\n\nПоддерживаемая версия Telegram Bot API — ${telegramApiVersion}.\n\n- [Начало работы](/docs/intro)\n- [Справочник API](/api)\n`);

const config = {
  metadata: { title: 'Nyagram Docs', githubUrl: repository },
  sidebar: [
    { title: 'Source code', icon: 'code', link: repository },
    {
      title: 'Documentation',
      icon: 'book',
      items: pages.map(({ label, link }) => ({ label, link })),
    },
    { title: 'Updates', icon: 'updates', items: [{ label: `v${version}`, link: `/version/${version}`, icon: 'version' }] },
    { title: 'API Reference', type: 'generated_api', icon: 'package' },
  ],
};
writeFileSync(join(destination, 'config.yaml'), JSON.stringify(config, null, 2) + '\n');
writeFileSync(join(destination, 'api.yaml'), api);
console.log(`Обновлены README и справочник Nyagram Rust ${version}.`);
