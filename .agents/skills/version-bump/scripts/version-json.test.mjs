import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {bump} from './bump-version.mjs';

for (const pkg of ['version.json', 'package.json']) {
  test(pkg + ' 원본과 연결된 파일만 올린다', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'version-test-'));
    t.after(() => fs.rmSync(root, {recursive:true, force:true}));
    const lock = path.join(root, 'package-lock.json');
    const original = '{"version":"0.5.0","packages":{"":{"version":"0.5.0"}}}';
    fs.writeFileSync(path.join(root, pkg), '{"version":"0.5.0"}');
    fs.writeFileSync(lock, original);
    const options = {root, level:'patch', pkg};
    assert.equal(bump({...options,dry:true}).to,'0.5.1');
    assert.equal(fs.readFileSync(lock,'utf8'),original);
    assert.equal(bump(options).from,'0.5.0');
    assert.equal(JSON.parse(fs.readFileSync(path.join(root,pkg))).version,'0.5.1');
    const result = fs.readFileSync(lock,'utf8');
    if (pkg === 'version.json') assert.equal(result,original);
    else {
      assert.equal(JSON.parse(result).version,'0.5.1');
      assert.equal(JSON.parse(result).packages[''].version,'0.5.1');
    }
  });
}
