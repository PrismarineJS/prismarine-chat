/* eslint-env mocha */
const expect = require('expect').default
const ChatMessage = require('prismarine-chat')('1.16')

describe('toHTML numeric text handling', function () {
  it('renders non-zero numeric text without throwing', function () {
    const msg = new ChatMessage(42)
    expect(msg.toHTML()).toBe('<span>42</span>')
  })

  it('renders numeric zero text instead of dropping it', function () {
    const msg = new ChatMessage(0)
    expect(msg.toHTML()).toBe('<span>0</span>')
  })

  it('renders numeric text in extra components', function () {
    const msg = new ChatMessage({ text: 123, extra: [{ text: 0 }] })
    expect(msg.toHTML()).toBe('<span>123<span>0</span></span>')
  })
})
