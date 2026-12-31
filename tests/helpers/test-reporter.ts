/**
 * テスト実行時間が長い場合の警告表示
 */
export function warnIfLongRunning(startTime: number, thresholdMs = 120000): void {
  const elapsed = Date.now() - startTime
  if (elapsed > thresholdMs) {
    const minutes = Math.floor(elapsed / 60000)
    const seconds = Math.floor((elapsed % 60000) / 1000)
    console.warn(
      `⚠️  Test execution time is long: ${minutes}m ${seconds}s (threshold: ${Math.floor(thresholdMs / 60000)}m)`
    )
  }
}

/**
 * テスト開始時の警告表示
 */
export function showTestnetWarning(): void {
  console.log('🌐 Running tests against XRPL Testnet')
  console.log('⚠️  These tests will consume actual testnet XRP')
  console.log('⏱️  Tests may take several minutes to complete due to network latency')
  console.log('🔄 Rate limiting is applied to prevent API throttling')
  console.log('')
}

/**
 * テスト完了時のサマリー表示
 */
export function showTestSummary(startTime: number, testCount: number): void {
  const elapsed = Date.now() - startTime
  const minutes = Math.floor(elapsed / 60000)
  const seconds = Math.floor((elapsed % 60000) / 1000)

  console.log('')
  console.log('📊 Test Summary:')
  console.log(`   Tests completed: ${testCount}`)
  console.log(`   Total time: ${minutes}m ${seconds}s`)
  console.log(`   Average time per test: ${Math.floor(elapsed / testCount)}ms`)

  if (elapsed > 120000) {
    console.log('⚠️  Consider running fewer tests or using mocks for faster feedback')
  }
}
