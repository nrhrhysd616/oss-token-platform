import { Client } from 'xrpl'
import { getXRPLConfig } from '../../src/lib/xrpl/config'
import type { XRPLWallet } from '../../src/lib/xrpl/config'

/**
 * faucetから入金済みの使い捨てウォレットを作成
 *
 * Testnetは定期的にリセットされてアカウントごと消えるため、固定のウォレットには依存しない
 */
export async function createFundedTestWallets(ids: string[]): Promise<XRPLWallet[]> {
  const config = getXRPLConfig()

  // 実際に送金するテストなので、mainnetでは実行させない
  if (config.network !== 'testnet') {
    throw new Error(`XRPL client tests must run on testnet: ${config.network}`)
  }

  const client = new Client(config.server)
  await client.connect()

  try {
    return await Promise.all(
      ids.map(async (id): Promise<XRPLWallet> => {
        const { wallet, balance } = await client.fundWallet()
        if (!wallet.seed) {
          throw new Error(`Failed to generate test wallet: ${id}`)
        }
        console.log(`✅ Funded test wallet ${id}: ${wallet.classicAddress} (${balance} XRP)`)
        return { id, address: wallet.classicAddress, secret: wallet.seed, isActive: true }
      })
    )
  } finally {
    await client.disconnect()
  }
}
