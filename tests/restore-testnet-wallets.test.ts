import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { Client, Wallet } from 'xrpl'
import {
  assertTestnet,
  getActiveWallets,
  restoreMissingWallets,
} from '../scripts/restore-testnet-wallets'
import { getXRPLConfig } from '../src/lib/xrpl/config'
import type { XRPLWallet } from '../src/lib/xrpl/config'

function createWallet(id: string, isActive = true): XRPLWallet {
  const wallet = Wallet.generate()
  return { id, address: wallet.classicAddress, secret: wallet.seed!, isActive }
}

describe('assertTestnet', () => {
  it('testnetでは通過する', () => {
    expect(() => assertTestnet('testnet')).not.toThrow()
  })

  it.each(['mainnet', 'devnet', ''])('testnet以外では中止する: "%s"', network => {
    expect(() => assertTestnet(network)).toThrow('Testnet以外では実行できません')
  })
})

describe('getActiveWallets', () => {
  it('有効なIssuerとTreasuryだけを返す', () => {
    const wallets = getActiveWallets({
      network: 'testnet',
      server: '',
      issuerWallets: [createWallet('issuer-1'), createWallet('issuer-2', false)],
      treasuryWallets: [createWallet('treasury-1')],
    })

    expect(wallets.map(wallet => wallet.id)).toEqual(['issuer-1', 'treasury-1'])
  })
})

describe('restoreMissingWallets (Testnet)', () => {
  let client: Client

  beforeAll(async () => {
    const config = getXRPLConfig()
    assertTestnet(config.network)
    client = new Client(config.server)
    await client.connect()
  })

  afterAll(async () => {
    await client?.disconnect()
  })

  it('存在しないウォレットを同じアドレスで復旧し、2回目は入金しない', async () => {
    const wallet = createWallet('issuer-1')

    expect(await restoreMissingWallets(client, [wallet])).toEqual(['issuer-1'])

    const info = await client.request({
      command: 'account_info',
      account: wallet.address,
      ledger_index: 'validated',
    })
    const balance = info.result.account_data.Balance
    expect(Number(balance)).toBeGreaterThan(0)

    expect(await restoreMissingWallets(client, [wallet])).toEqual([])
    expect(Number(await client.getXrpBalance(wallet.address))).toBe(Number(balance) / 1_000_000)
  })

  it('アドレスとシークレットが一致しなければ、どこにも入金しない', async () => {
    const missing = createWallet('issuer-1')
    const mismatched = { ...createWallet('treasury-1'), address: Wallet.generate().classicAddress }

    await expect(restoreMissingWallets(client, [missing, mismatched])).rejects.toThrow('treasury-1')
    await expect(client.getXrpBalance(missing.address)).rejects.toThrow()
  })
})
