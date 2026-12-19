// 마켓에 등록된 폴더가 모두 있을 때만 해당 꾸러미를 제공한다.
export function bundleIndex(raw: string, folders: Map<string, string>) {
  const index = new Map<string, string>();
  try {
    const { plugins } = JSON.parse(raw);
    if (!Array.isArray(plugins)) return index;
    for (const p of plugins) {
      if (typeof p?.name !== 'string' || !/^minoffia-[a-z0-9-]+$/.test(p.name) || !Array.isArray(p.skills)) continue;
      const members: string[] = [];
      for (const path of p.skills) {
        if (typeof path !== 'string') break;
        const name = path.split('/').pop()!;
        if (!folders.has(name) || folders.get(name) !== path.replace(/^\.\//, '') || index.has(name)) break;
        members.push(name);
      }
      if (members.length === p.skills.length) for (const n of members) index.set(n, p.name.slice(9));
    }
  } catch {
    // 마켓이 없는 저장소도 개별 스킬은 계속 쓸 수 있다.
  }
  return index;
}

export function requestedSkills(value: unknown, remove: boolean) {
  if (typeof value !== 'string') return [];
  const names = [...new Set(value.split(',').map(n => n.trim()).filter(Boolean))];
  return names.length <= (remove ? 10 : 80) && names.every(n => /^[a-z0-9][a-z0-9-]{0,63}$/.test(n)) ? names : [];
}
