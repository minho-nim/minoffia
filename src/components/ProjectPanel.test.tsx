import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ProjectPanel } from './ProjectPanel';

function render(repo: string | null) {
  const project = {
    id: '1', name: '미니허브', repo, description: '', createdAt: '2026-12-15',
    previewHost: 'example.pages.dev', demoUrl: 'https://minho-nim.github.io/minihub/',
  };
  return renderToStaticMarkup(
    <ProjectPanel projects={[project]} tasks={[]} turnsByProject={new Map()}
      onOpen={() => {}} onDelete={() => {}} onSave={async () => {}} />,
  );
}

it('미니허브 운영·데모 주소를 유지하고 미노클로를 별도로 연다', () => {
  const html = render('minho-nim/MiniHub');
  expect(html).toContain('href="https://example.pages.dev/"');
  expect(html).toContain('href="https://minho-nim.github.io/minihub/"');
  expect(html).toContain('href="https://minho-nim.github.io/minihub/minoclaw/"');
});

it('이름만 같은 프로젝트에는 하위 앱을 붙이지 않는다', () => {
  expect(render('other/minihub')).not.toContain('미노클로');
  expect(render(null)).not.toContain('미노클로');
});
