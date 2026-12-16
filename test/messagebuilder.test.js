/* eslint-env mocha */

const expect = require('expect').default

describe('MessageBuilder', () => {
  describe('1.16.5', () => {
    const { MessageBuilder } = require('prismarine-chat')('1.16.5')
    const ChatMessage = require('prismarine-chat')('1.16.5')
    describe('setX', () => {
      const properties = [
        ['Bold', true],
        ['Italic', true],
        ['Underlined', true],
        ['Strikethrough', true],
        ['Obfuscated', true],
        ['Color', 'red'],
        ['Text', 'this is a chat message'],
        ['Font', 'minecraft:not_default'],
        ['Translate', 'chat.type.text'],
        ['Insertion', "Hi I'm inserted!"],
        ['Selector', '@p'],
        ['Keybind', 'key.inventory']
      ]
      for (const [prop, val] of properties) {
        it(`builder#set${prop}`, () => { // ex: builder#setBold
          const msg = new MessageBuilder()[`set${prop}`](val) // ex: .setBold(true)
          const json = msg.toJSON() // ex: { bold: true}
          const propName = prop.toLowerCase() // ex: 'bold'
          expect(json[propName]).toStrictEqual(val) // ex: json[bold] === true
        })
      }
    })

    describe('with/extra', () => {
      it('no translate w/ .with', () => {
        const msg = new MessageBuilder()
          .addWith('Hello,')
          .addWith('World.')
        expect(msg.toJSON()).toStrictEqual({})
      })
      it('translate w/ .with', () => {
        const msg = new MessageBuilder()
          .setTranslate('chat.type.text')
          .addWith(new MessageBuilder().setText('U9G'))
          .addWith(new MessageBuilder().setText('Hello world'))
        const expected = { translate: 'chat.type.text', with: [{ text: 'U9G' }, { text: 'Hello world' }] }
        expect(msg.toJSON()).toStrictEqual(expected)
        // as text:
        const text = new ChatMessage(msg.toJSON()).toString()
        expect(text).toStrictEqual('<U9G> Hello world')
      })

      it('w/ .addExtra add split hello & world', () => {
        const msg = new MessageBuilder()
          .addExtra(new MessageBuilder().setText('Hello'))
          .addExtra(new MessageBuilder().setText(' ').setColor('reset'))
          .addExtra(new MessageBuilder().setText('world'))
          .setText('')
        expect(msg.toJSON()).toStrictEqual({ extra: [{ text: 'Hello' }, { text: ' ', color: 'reset' }, { text: 'world' }], text: '' })
        // as text:
        const text = new ChatMessage(msg.toJSON()).toString()
        expect(text).toStrictEqual('Hello world')
      })

      it('resetFormatting resets color and styles to values clients understand', () => {
        const msg = new MessageBuilder()
          .setBold(true)
          .setItalic(true)
          .setUnderlined(true)
          .setStrikethrough(true)
          .setObfuscated(true)
          .setColor('red')
        msg.resetFormatting()
        expect(msg.toJSON()).toStrictEqual({
          strikethrough: false,
          obfuscated: false,
          underlined: false,
          italic: false,
          color: 'white',
          bold: false
        })
      })
    })

    describe('MessageBuilder#fromColorCodeString', () => {
      const tests = [
        ['&0&l[&4&lYou&f&lTube&0&l]', '{"color":"black","text":"","extra":[{"bold":true,"text":"[","extra":[{"color":"dark_red","text":"","extra":[{"bold":true,"text":"You","extra":[{"color":"white","text":"","extra":[{"bold":true,"text":"Tube","extra":[{"color":"black","text":"","extra":[{"bold":true,"text":"]"}]}]}]}]}]}]}]}'],
        ['&0&l[&4You&fTube&0]', '{"color":"black","text":"","extra":[{"bold":true,"text":"[","extra":[{"color":"dark_red","text":"You","extra":[{"color":"white","text":"Tube","extra":[{"color":"black","text":"]"}]}]}]}]}'],
        ['Hello world!', '{"text":"Hello world!"}'],
        ['&cSome &rSample &aText', '{"color":"red","text":"Some ","extra":[{"strikethrough":false,"obfuscated":false,"underlined":false,"italic":false,"color":"white","bold":false,"text":"Sample ","extra":[{"color":"green","text":"Text"}]}]}'],
        ['&c&lSome &rSample &aText', '{"color":"red","text":"","extra":[{"bold":true,"text":"Some ","extra":[{"strikethrough":false,"obfuscated":false,"underlined":false,"italic":false,"color":"white","bold":false,"text":"Sample ","extra":[{"color":"green","text":"Text"}]}]}]}']
      ]
      let i = 0
      for (const [before, after] of tests) {
        it(`Test ${i++}`, () => {
          const json = JSON.stringify(MessageBuilder.fromString(before))
          expect(json).toStrictEqual(after)
        })
      }

      it('renders resets in string messages', () => {
        const msg = new ChatMessage('§cSome §rSample §aText')
        expect(msg.toMotd()).toBe('§cSome §fSample §aText')
      })
    })
  })
})
