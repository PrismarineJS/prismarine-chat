/* eslint-env mocha */
const expect = require('expect').default

describe('NBT chat messages on 1.21', function () {
  const ChatMessage = require('prismarine-chat')('1.21')

  it('should parse NBT message with selector field', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: '' },
        extra: {
          type: 'list',
          value: {
            type: 'compound',
            value: [
              {
                text: { type: 'string', value: '<[M] ' }
              },
              {
                selector: { type: 'string', value: '@p' },
                color: { type: 'string', value: 'aqua' }
              },
              {
                text: { type: 'string', value: '> » hi' }
              }
            ]
          }
        }
      }
    }

    const msg = ChatMessage.fromNotch(nbtMessage)
    const result = msg.toString()
    // Selector should be rendered as the selector string
    expect(result).toBe('<[M] @p> » hi')
  })

  it('should parse NBT message with keybind field', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'Press ' },
        extra: {
          type: 'list',
          value: {
            type: 'compound',
            value: [
              {
                keybind: { type: 'string', value: 'key.inventory' }
              },
              {
                text: { type: 'string', value: ' to open inventory' }
              }
            ]
          }
        }
      }
    }

    const msg = ChatMessage.fromNotch(nbtMessage)
    const result = msg.toString()
    // Keybind should be rendered as the keybind string
    expect(result).toBe('Press key.inventory to open inventory')
  })

  it('should parse NBT message with score field', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'Your score: ' },
        extra: {
          type: 'list',
          value: {
            type: 'compound',
            value: [
              {
                score: {
                  type: 'compound',
                  value: {
                    name: { type: 'string', value: '*' },
                    objective: { type: 'string', value: 'kills' }
                  }
                }
              }
            ]
          }
        }
      }
    }

    const msg = ChatMessage.fromNotch(nbtMessage)
    const result = msg.toString()
    // Score should be rendered as a placeholder since we don't have access to actual scores
    expect(result).toBe('Your score: <score:*:kills>')
  })

  it('should handle complex NBT message with mixed content types', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: '' },
        extra: {
          type: 'list',
          value: {
            type: 'compound',
            value: [
              {
                '': { type: 'string', value: '<[M] ' },
                color: { type: 'string', value: '#ff471a' }
              },
              {
                selector: { type: 'string', value: '@s' },
                color: { type: 'string', value: 'aqua' },
                clickEvent: {
                  type: 'compound',
                  value: {
                    action: { type: 'string', value: 'suggest_command' },
                    value: { type: 'string', value: '/msg PLAYER ' }
                  }
                }
              },
              {
                '': { type: 'string', value: '> » ' }
              },
              {
                text: { type: 'string', value: 'hello world' }
              }
            ]
          }
        }
      }
    }

    const msg = ChatMessage.fromNotch(nbtMessage)
    const result = msg.toString()
    expect(result).toBe('<[M] @s> » hello world')
  })

  it('should parse JSON message with selector (non-NBT)', function () {
    const jsonMessage = {
      text: '',
      extra: [
        { text: '<' },
        { selector: '@p', color: 'aqua' },
        { text: '> hello' }
      ]
    }

    const msg = new ChatMessage(jsonMessage)
    expect(msg.toString()).toBe('<@p> hello')
  })

  it('should parse JSON message with keybind (non-NBT)', function () {
    const jsonMessage = {
      text: 'Press ',
      extra: [
        { keybind: 'key.jump' },
        { text: ' to jump' }
      ]
    }

    const msg = new ChatMessage(jsonMessage)
    expect(msg.toString()).toBe('Press key.jump to jump')
  })

  it('should parse JSON message with score (non-NBT)', function () {
    const jsonMessage = {
      text: 'Player score: ',
      extra: [
        {
          score: {
            name: 'player1',
            objective: 'deaths'
          }
        }
      ]
    }

    const msg = new ChatMessage(jsonMessage)
    expect(msg.toString()).toBe('Player score: <score:player1:deaths>')
  })

  it('should parse NBT message with BigInt id (longArray) without crashing', function () {
    // prismarine-nbt's simplify() returns BigInt for long/longArray values,
    // which 1.21+ NBT chat messages use for component ids. Buffer.writeInt32BE
    // throws on BigInt, so these previously crashed uuidFromIntArray.
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'hello' },
        id: {
          type: 'longArray',
          value: [1865612848n, 1293497642n, -1342104417n, 1263725874n]
        }
      }
    }
    const msg = ChatMessage.fromNotch(nbtMessage)
    expect(msg.toString()).toBe('hello')
  })

  it('should convert BigInt id longArray to a UUID hex string', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'hello' },
        id: {
          type: 'longArray',
          value: [1865612848n, 1293497642n, -1342104417n, 1263725874n]
        }
      }
    }
    const json = JSON.parse(require('prismarine-chat').processNbtMessage(nbtMessage))
    expect(json.id).toBe('6f32fe304d19352ab0011c9f4b52ed32')
  })

  it('should drop out-of-range BigInt id instead of crashing', function () {
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'bye' },
        id: {
          type: 'longArray',
          value: [3000000000n, 1n, 2n, 3n]
        }
      }
    }
    const json = JSON.parse(require('prismarine-chat').processNbtMessage(nbtMessage))
    expect(json.id).toBe(null)
    const msg = ChatMessage.fromNotch(nbtMessage)
    expect(msg.toString()).toBe('bye')
  })

  // Builds a raw NBT compound with the given named tags ([tagType, name, body]),
  // the way a real 1.21+ server sends chat components.
  function buildCompound (tags) {
    const parts = [Buffer.from([0x0A, 0x00, 0x00])] // TAG_Compound, empty name
    tags.forEach(([tagType, name, body]) => {
      const nameBuf = Buffer.from(name, 'utf8')
      const nameLen = Buffer.alloc(2)
      nameLen.writeUInt16BE(nameBuf.length, 0)
      parts.push(Buffer.from([tagType]), nameLen, nameBuf, body)
    })
    parts.push(Buffer.from([0x00])) // TAG_End
    return Buffer.concat(parts)
  }

  function longArrayBody (values) {
    const body = Buffer.alloc(4 + values.length * 8)
    body.writeInt32BE(values.length, 0)
    values.forEach((v, i) => body.writeBigUInt64BE(BigInt.asUintN(64, BigInt(v)), 4 + i * 8))
    return body
  }

  function longBody (v) {
    const body = Buffer.alloc(8)
    body.writeBigUInt64BE(BigInt.asUintN(64, BigInt(v)), 0)
    return body
  }

  it('should convert SignedBigInt id longArray decoded from raw NBT bytes to a UUID hex string', function () {
    // Real servers send component ids as NBT longArray bytes. prismarine-nbt
    // decodes the i64 elements into protodef SignedBigInt wrapper objects
    // (Array subclasses whose valueOf() returns a BigInt), which a typeof
    // check for 'bigint' does not catch, so the id used to come back as null.
    const nbt = require('prismarine-nbt')
    const words = [1865612848, 1293497642, -1342104417, 1263725874]
    const parsed = nbt.parseUncompressed(buildCompound([[0x0C, 'id', longArrayBody(words)]]), 'big')
    // Pins the decoder behavior this test exists for: elements are protodef
    // wrapper objects (Array subclasses), not plain bigints.
    const first = parsed.value.id.value[0]
    expect(Array.isArray(first)).toBe(true)
    expect(typeof first.valueOf()).toBe('bigint')
    expect(parsed.value.id.value.map(v => Number(v.valueOf()))).toEqual(words)
    const json = JSON.parse(require('prismarine-chat').processNbtMessage(parsed))
    expect(json.id).toBe('6f32fe304d19352ab0011c9f4b52ed32')
  })

  it('should serialize SignedBigInt longs outside id arrays as numbers', function () {
    // The same wrapper objects show up for any long/longArray field in the
    // message; JSON.stringify would otherwise serialize them as [high, low]
    // pairs instead of numbers.
    const nbt = require('prismarine-nbt')
    const parsed = nbt.parseUncompressed(buildCompound([
      [0x0C, 'id', longArrayBody([1865612848, 1293497642, -1342104417, 1263725874])],
      [0x04, 'time', longBody(1234567890123)]
    ]), 'big')
    const obj = JSON.parse(require('prismarine-chat').processNbtMessage(parsed))
    expect(obj.id).toBe('6f32fe304d19352ab0011c9f4b52ed32')
    expect(obj.time).toBe(1234567890123)
  })

  it('should convert non-id BigInts to numbers instead of throwing', function () {
    // JSON.stringify throws "Do not know how to serialize a BigInt" for
    // any BigInt in the message, not just id arrays.
    const nbtMessage = {
      type: 'compound',
      name: '',
      value: {
        text: { type: 'string', value: 'num' },
        count: { type: 'long', value: 42n }
      }
    }
    const msg = ChatMessage.fromNotch(nbtMessage)
    expect(msg.toString()).toBe('num')
  })

  it('should handle score with missing properties gracefully', function () {
    // Test score with missing name
    const msg1 = new ChatMessage({
      text: 'Score: ',
      extra: [{ score: { objective: 'deaths' } }]
    })
    expect(msg1.toString()).toBe('Score: ')

    // Test score with missing objective
    const msg2 = new ChatMessage({
      text: 'Score: ',
      extra: [{ score: { name: 'player1' } }]
    })
    expect(msg2.toString()).toBe('Score: ')

    // Test score as null
    const msg3 = new ChatMessage({
      text: 'Score: ',
      extra: [{ score: null }]
    })
    expect(msg3.toString()).toBe('Score: ')
  })
})
