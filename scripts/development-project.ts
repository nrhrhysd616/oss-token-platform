/**
 * データを全削除してよい、development環境のFirebaseプロジェクトID
 *
 * `.firebaserc` の `default` と同じ値にする。一致は tests/development-project.test.ts で確認している
 */
export const DEVELOPMENT_PROJECT_ID = 'oss-token-platform-development'

/**
 * 接続先がdevelopment環境でなければエラーにする
 *
 * Firebase Authの削除先は `firebase use` ではなく `FIREBASE_PROJECT_ID` で決まるため、
 * 全削除の前に必ず呼び出す
 */
export function assertDevelopmentProject(
  projectId: string | undefined = process.env.FIREBASE_PROJECT_ID
): void {
  if (projectId !== DEVELOPMENT_PROJECT_ID) {
    throw new Error(
      `development環境以外のため中止しました。FIREBASE_PROJECT_ID: ${projectId || '(未設定)'}、` +
        `実行できる環境: ${DEVELOPMENT_PROJECT_ID}`
    )
  }
}
