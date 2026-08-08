import * as assert from 'node:assert'
import { describe, it } from 'node:test'

import { HEIF } from '../lib/types/heif'
import { ICNS } from '../lib/types/icns'
import { JXL } from '../lib/types/jxl'

const ascii = (value: string) => [...Buffer.from(value, 'ascii')]
const uint32 = (value: number) => [
  (value >>> 24) & 0xff,
  (value >>> 16) & 0xff,
  (value >>> 8) & 0xff,
  value & 0xff,
]

describe('container parser forward progress', () => {
  it('rejects an ICNS entry whose declared length is zero', () => {
    const input = new Uint8Array([
      ...ascii('icns'),
      ...uint32(16),
      ...ascii('ic07'),
      ...uint32(0),
    ])

    assert.throws(() => ICNS.calculate(input), /Invalid ICNS entry length/)
  })

  it('terminates on a zero-sized JXL partial codestream box', () => {
    const input = new Uint8Array([
      ...uint32(12),
      ...ascii('ftyp'),
      ...ascii('jxl '),
      ...uint32(0),
      ...ascii('jxlp'),
    ])

    assert.throws(() => JXL.calculate(input), /Reached end of input/)
  })

  it('terminates on a zero-sized HEIF image-property box', () => {
    const input = new Uint8Array(60)
    input.set([...uint32(12), ...ascii('ftyp'), ...ascii('heic')], 0)
    input.set([...uint32(48), ...ascii('meta')], 12)
    input.set([...uint32(36), ...ascii('iprp')], 24)
    input.set([...uint32(28), ...ascii('ipco')], 32)
    input.set([...uint32(0), ...ascii('ispe')], 40)

    assert.deepEqual(HEIF.calculate(input), {
      width: 0,
      height: 0,
      type: 'heic',
    })
  })
})
