#!/usr/bin/env bun

import { Client, Wallet } from 'xrpl'
import { getXRPToRLUSDRate } from '../src/lib/pricing/rate-converter'
import { closeXRPLClient } from '../src/lib/xrpl/client'
import { getXRPLConfig, validateXRPLConfig } from '../src/lib/xrpl/config'
import type { XRPLConfig, XRPLWallet } from '../src/lib/xrpl/config'

/**
 * Testnetのリセットで消えたIssuer / Treasuryウォレットを、同じアドレスのまま復旧するスクリプト
 *
 * アドレスを変えると、登録済みプロジェクトのissuerAddressと一致しなくなり、
 * トークンを発行できなくなる
 */

/**
 * 接続先がTestnetでなければエラーにする
 */
export function assertTestnet(network: string): void {
  if (network !== 'testnet') {
    throw new Error(`Testnet以外では実行できません。XRPL_NETWORK: ${network}`)
  }
}

/**
 * 有効化されているIssuer / Treasuryウォレットを取得
 */
export function getActiveWallets(config: XRPLConfig): XRPLWallet[] {
  return [...config.issuerWallets, ...config.treasuryWallets].filter(wallet => wallet.isActive)
}

/**
 * シークレットからウォレットを復元し、設定されたアドレスと一致することを確認
 */
function toFundableWallet({ id, address, secret }: XRPLWallet): Wallet {
  const wallet = Wallet.fromSeed(secret)
  if (wallet.classicAddress !== address) {
    throw new Error(`アドレスとシークレットの組み合わせが一致しません: ${id}`)
  }
  return wallet
}

/**
 * アカウントがレジャー上に存在するか確認
 */
async function accountExists(client: Client, address: string): Promise<boolean> {
  try {
    await client.request({
      command: 'account_info',
      account: address,
      ledger_index: 'validated',
    })
    return true
  } catch (error) {
    if ((error as { data?: { error?: string } }).data?.error === 'actNotFound') {
      return false
    }
    throw error
  }
}

/**
 * 存在しないウォレットにだけfaucetから入金し、入金したウォレットのIDを返す
 */
export async function restoreMissingWallets(
  client: Client,
  wallets: XRPLWallet[]
): Promise<string[]> {
  // 途中まで入金して止まらないよう、先に全件を検証する
  const targets = wallets.map(wallet => ({
    id: wallet.id,
    address: wallet.address,
    fundable: toFundableWallet(wallet),
  }))
  const restoredIds: string[] = []

  for (const { id, address, fundable } of targets) {
    if (await accountExists(client, address)) {
      console.log(`✅ ${id}: 存在するため何もしません (${address})`)
      continue
    }

    const { balance } = await client.fundWallet(fundable)
    restoredIds.push(id)
    console.log(`💧 ${id}: 入金しました (${address}, ${balance} XRP)`)
  }

  return restoredIds
}

/**
 * トークン価格の計算に使うXRP/RLUSDレートを取得できるか確認
 */
async function checkRLUSDRate(): Promise<void> {
  try {
    const { rate } = await getXRPToRLUSDRate()
    console.log(`✅ アプリが使うレート: 1 XRP = ${rate} RLUSD`)
  } catch {
    console.warn(
      '⚠️  XRP/RLUSDレートを取得できないため、トークンは発行されません。' +
        'XRPL_RLUSD_ISSUER_TESTNETが.env.exampleの値と同じか確認してください'
    )
  } finally {
    await closeXRPLClient()
  }
}

async function main(): Promise<void> {
  const config = getXRPLConfig()
  assertTestnet(config.network)
  validateXRPLConfig()

  const client = new Client(config.server)
  await client.connect()
  try {
    const restoredIds = await restoreMissingWallets(client, getActiveWallets(config))
    console.log(`✨ ${restoredIds.length}件のウォレットを復旧しました`)
  } finally {
    await client.disconnect()
  }

  await checkRLUSDRate()
}

// スクリプトが直接実行された場合のみ実行
if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error('❌ ウォレット復旧エラー:', (error as Error).message)
    process.exit(1)
  })
}
