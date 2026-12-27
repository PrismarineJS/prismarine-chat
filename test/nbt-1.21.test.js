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
