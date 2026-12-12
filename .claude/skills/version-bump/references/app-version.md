# 보이는 곳 넣기(처음 한 번)

> version-bump 스킬의 참고 문서. 앱 화면과 version.json에 package.json 버전이 아직 없을 때만 읽는다.

## Vite 앱

1. `vite.config.ts`에서 package.json 번호를 읽어 상수로 넣는다.

```ts
import { readFileSync } from 'node:fs';
const APP_RELEASE = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version as string;
export default defineConfig({
  define: { __APP_RELEASE__: JSON.stringify(APP_RELEASE) },
  // ...
});
```

2. 타입 선언(`src/version.d.ts`): `declare const __APP_RELEASE__: string;`

3. 화면: 머리 줄 로고 옆이나 설정 아래에 작게 `v{__APP_RELEASE__}`. 눈에 띌 필요는 없고, 소유자가 "지금 몇 버전이지?" 할 때 찾을 수 있으면 된다.

4. version.json: 이미 커밋을 내보내는 플러그인이 있으면 같은 객체에 `version: APP_RELEASE`만 더한다. 없으면:

```ts
const versionFile = (): Plugin => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: APP_RELEASE, builtAt: new Date().toISOString() }) });
  },
});
```

`plugins: [versionFile()]`에 넣는다. 서비스 워커가 있으면 version.json은 캐시하지 않게 둔다(새 버전 확인에 쓰인다).

## 확인

- 빌드 뒤 `dist/version.json`에 `"version"`이 있는지 본다.
- 화면 번호가 package.json과 같은지 본다.
- 배포 뒤 운영 주소의 `/version.json`을 다시 읽는다.
