/* eslint-env mocha */
const { expect } = require('expect')
const ChatMessage = require('..')('1.16')

describe('ChatMessage.toAnsi literal hex sequences', () => {
  it('does not interpret literal §#rrggbb text as an ANSI RGB color code', () => {
    const msg = new ChatMessage({ text: '§#123456a' })
    expect(msg.toAnsi()).toBe('\u001b[0m§#123456a\u001b[0m')
  })

  it('still converts component hex color properties while preserving literal §#rrggbb text', () => {
    const msg = new ChatMessage({ text: '§#123456a', color: '#FF0000' })
    expect(msg.toAnsi()).toBe('\u001b[0m\u001b[38;2;255;0;0m§#123456a\u001b[0m')
  })

  it('resets parent color after translated hex-colored child components', () => {
    const msg = new ChatMessage({
      color: 'blue',
      translate: 'chat.type.text',
      with: [{ text: 'Alice', color: '#FF0000' }, { text: 'hi', color: 'green' }]
    })
    expect(msg.toAnsi()).toBe('\u001b[0m\u001b[94m<\u001b[38;2;255;0;0mAlice\u001b[0m\u001b[94m> \u001b[92mhi\u001b[0m\u001b[94m\u001b[0m')
  })

  it('preserves existing toMotd output for hex color properties', () => {
    const msg = new ChatMessage({ text: 'uwu', color: '#FF0000' })
    expect(msg.toMotd()).toBe('§#FF0000uwu')
  })
})
