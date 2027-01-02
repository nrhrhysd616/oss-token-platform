import { describe, it, expect, beforeEach, afterEach, spyOn } from 'bun:test'
import { getXRPToRLUSDRate } from '../src/lib/pricing/rate-converter'
import { XRPLClient, closeXRPLClient } from '../src/lib/xrpl/client'

const TEST_ENV = {
  XRPL_ISSUER_1_ADDRESS: 'rTestIssuer1Address1234567890',
  XRPL_ISSUER_1_SECRET: 'dummy',
  XRPL_ISSUER_1_ACTIVE: 'true',
  XRPL_TREASURY_1_ADDRESS: 'rTestTreasury1Address1234567890',
  XRPL_TREASURY_1_SECRET: 'dummy',
  XRPL_TREASURY_1_ACTIVE: 'true',
}

describe('getXRPToRLUSDRate', () => {
  const originalEnv = { ...process.env }

  beforeEach(async () => {
    await closeXRPLClient()
    Object.assign(process.env, TEST_ENV)
  })

  afterEach(async () => {
    await closeXRPLClient()
    process.env = { ...originalEnv }
  })

  it.each(['testnet', 'mainnet'])('%sの板のレートを補正せずに返す', async network => {
    process.env.XRPL_NETWORK = network
    const spy = spyOn(XRPLClient.prototype, 'getXRPToRLUSDRate').mockResolvedValue(0.71)

    try {
      expect((await getXRPToRLUSDRate()).rate).toBe(0.71)
    } finally {
      spy.mockRestore()
    }
  })
})
