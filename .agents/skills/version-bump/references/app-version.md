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

## 빌드가 없는 정적 웹 게임

GitHub Pages로 HTML 파일을 그대로 제공하면 배포 브랜치와 기본 브랜치의 내용이 다를 수 있다. Pages 설정에서 배포 브랜치와 폴더를 확인한다. 미니발굽은 `gh-pages`의 루트를 사용한다.

1. 실제 공개 주소의 `version.json`, 화면, 배포 브랜치, 태그, 릴리스, 민랩의 해당 프로젝트 기록을 차례로 대조한다. 문서가 오래됐거나 버전 파일 하나가 없다는 이유만으로 번호를 초기화하지 않는다.
2. 번호가 한 번도 없었다면 기존 프로젝트 규칙부터 확인한다. 별도 규칙이 없는 개발 중 앱은 첫 기록을 `0.1.0`으로 두고 이전 배포의 버전을 추측해 소급하지 않는다. 공개 URL이 있다는 이유만으로 정식 출시를 선언하지 않는다.
3. 배포 폴더에 `{"version":"0.1.0"}` 형식의 `version.json`을 둔다. 다음 배포부터 이 파일을 번호의 기준으로 쓴다. 예를 들어 독립 기능이 추가되면 아래처럼 미리 확인한다. 버전 때문에 별도의 패키지나 빌드 도구를 추가할 필요는 없다.

```bash
node <스킬 폴더>/scripts/bump-version.mjs minor --pkg version.json --title "달리기 개선" --why "손질한 말과 달리는 동작을 추가했다." --news "함께 달리기 추가" --dry
```

이 예시는 같은 폴더에 `package-lock.json`이 없을 때만 쓴다. 스크립트는 옆에 있는 잠금 파일도 갱신한다. 실제로 올릴 때는 미리 본 번호를 확인한 뒤 `--dry`를 빼고 한 번만 실행한다.

4. 시작 화면이나 설정에서 번호를 확인할 수 있게 한다. HTML에 직접 쓴 번호는 스크립트가 바꾸지 않는다. HTML과 README 새 소식, CHANGELOG 맨 위 기록이 같은 버전인지 확인한다. 민랩 개발일지에는 앱 번호를 쓰고 민랩 자체 소개 화면을 수정한 경우 민랩의 배포 번호는 따로 계산한다.
5. 배포 후 실제 URL에서 버전 파일과 화면을 모두 확인한다. 하위 경로로 배포하는 앱은 도메인 루트가 아니라 앱 폴더를 기준으로 확인한다. 파일이 이전 버전이면 배포 커밋과 캐시부터 확인하고 재시도로 번호를 다시 올리지 않는다.
