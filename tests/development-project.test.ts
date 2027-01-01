import { describe, it, expect } from 'bun:test'
import { tmpdir } from 'os'
import { join } from 'path'
import { assertDevelopmentProject, DEVELOPMENT_PROJECT_ID } from '../scripts/development-project'

const ROOT = join(import.meta.dir, '..')

describe('assertDevelopmentProject', () => {
  it('development環境では通過する', () => {
    expect(() => assertDevelopmentProject(DEVELOPMENT_PROJECT_ID)).not.toThrow()
  })

  it.each([
    'oss-token-platform',
    'oss-token-platform-preview',
    'oss-token-platform-development-2',
    ` ${DEVELOPMENT_PROJECT_ID}`,
    'your-project-id',
    '',
  ])('development環境以外では中止する: "%s"', projectId => {
    expect(() => assertDevelopmentProject(projectId)).toThrow('development環境以外のため中止')
  })

  it('FIREBASE_PROJECT_IDが未設定なら中止する', () => {
    const original = process.env.FIREBASE_PROJECT_ID
    delete process.env.FIREBASE_PROJECT_ID
    try {
      expect(() => assertDevelopmentProject()).toThrow('(未設定)')
    } finally {
      if (original !== undefined) process.env.FIREBASE_PROJECT_ID = original
    }
  })

  it('.firebasercのdefaultと一致する', async () => {
    const firebaserc = await Bun.file(join(ROOT, '.firebaserc')).json()
    expect(firebaserc.projects.default).toBe(DEVELOPMENT_PROJECT_ID)
  })
})

describe('リセット系スクリプト', () => {
  // 実際の環境に接続しないよう、.envの無い場所から認証情報なしで起動する。
  // development環境のIDを渡すテストは、実データを消しうるので追加しないこと
  it.each(['reset-auth.ts', 'reset-confirm.ts'])(
    '%s はproduction環境のIDなら削除前に終了する',
    script => {
      const result = Bun.spawnSync([process.execPath, join(ROOT, 'scripts', script)], {
        cwd: tmpdir(),
        env: { PATH: process.env.PATH, FIREBASE_PROJECT_ID: 'oss-token-platform' },
        stdin: 'ignore',
      })

      expect(result.exitCode).toBe(1)
      expect(result.stderr.toString()).toContain('development環境以外のため中止')
      expect(result.stdout.toString()).not.toContain('リセット開始')
    }
  )
})
