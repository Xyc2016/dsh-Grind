/** 程序写在推导板书里：照原样排，不当公式；正经公式一条也不能认错。 */
import { describe, expect, it } from 'vitest'

import { checkTex } from '../../src/host/lecture/tools.js'
import { codeLine, codeLines } from '../../src/model/lecture/code-line.js'
import { ActionSchema } from '../../src/model/lecture/schema.js'
import { bareTex, parseInk } from '../../src/model/lecture/ink.js'
import { aloudOf, linesOf } from '../../src/model/lecture/said.js'
import { tex } from '../../src/client/ui/tex.js'

describe('程序照原样写', () => {
  it('汇编：空格留着，R1 不变成电阻的 R₁，井号不让整行排不出来', () => {
    const lines = ['MOV R0, #0', 'MOV R_1, \\#2', 'loop: CMP R1, #100', 'BGT end', 'ADD R0, R0, R1', 'B loop', 'end: LDR R1, =0x20009000', 'STR R0, [R1]', 'MOV PC, LR']
    expect(codeLines(lines)).toEqual(lines.map((line) => line.replace('R_1', 'R1').replace('\\#', '#')))
    for (const line of lines) expect(checkTex(bareTex(line)), line).toBeNull()
    expect(tex(bareTex('MOV R1, #2'))).toBe('<code class="dt2-math-code">MOV R1, #2</code>')
  })
  it('短标签和带注释的跳转也要单独认出来，不能靠多数行推断', () => {
    for (const line of ['BNE L1', 'BEQ L2', 'B L1', 'b.ne L1', 'JNZ L2', 'L1:', 'BNE L1 ; repeat']) {
      expect(codeLine(line)).toBe(line)
      expect(tex(bareTex(line))).toBe(`<code class="dt2-math-code">${line}</code>`)
    }
    expect(codeLine('\\text{BGT  L2} \\quad ;\\ i > 10')).toBe('BGT  L2 ; i > 10')
    expect(codeLine('\\texttt{mov\\quad w0, \\#0} \\;\\; /* s = 0 */')).toBe('mov w0, #0 /* s = 0 */')
    expect(codeLines(['x = 1', 'BNE L1', 'R1 + R2'])).toEqual([undefined, 'BNE L1', undefined])
  })
  it('代码块和旧推导板都保留指令的缩进和对齐', () => {
    const lines = ['    MOV  R0, #3', 'L1: SUBS R0, R0, #1', '    BNE  L1']
    const block = parseInk(['```asm', ...lines, '```'].join('\n'))[0]!
    expect(block.units.map(u => u.kind === 'char' ? u.ch : '').join('')).toBe(lines.join('\n'))
    const action = ActionSchema.parse({ type: 'derive', id: 'loop', lines: lines.map(tex => ({ tex })) })
    if (action.type !== 'derive') throw new Error('expected derive')
    expect(codeLines(action.lines.map(l => l.tex))).toEqual(lines)
    expect(ActionSchema.safeParse({ ...action, lines: [{ tex: '  ' }, { tex: 'x' }] }).success).toBe(false)
  })
  it('别的程序也认', () => {
    for (const line of ['mov eax, [ebx+4]', 'pushq %rbp', 'lw $t0, 4($sp)', 'MUL AB', 'PUSH {R4, LR}', 'for i in range(10):', 'for (int i = 0; i < n; i++) {', 'int a = 5', 'sum = sum + i;', 'i += 1', 'np.dot(a, b)', 'SELECT name FROM users']) expect(codeLine(line), line).toBe(line)
    // 夹在程序中间的一行跟着走，夹在公式中间的不带跑别人
    expect(codeLines(['MOV R1, #2', 'sum = 0', 'B loop'])[1]).toBe('sum = 0')
    expect(codeLines(['x = 1', 'MOV R0, #1', 'y = 2'])).toEqual([undefined, 'MOV R0, #1', undefined])
  })
  it('公式不动', () => {
    for (const line of ['x = 1', 'R1 + R2', 'R = R_1 + R_2', '\\frac{1}{2}', 'int x dx', 'div A', 'B A', 'B max', 'a, b', 'x[n] = 3', 'sin x, cos x', 'E = mc^2', 'x = 1;', 'NOT A', 'A AND B', 'O(n log n)', 'J = sigma E', '.5 x']) expect(codeLine(line), line).toBeUndefined()
  })
  it('念的时候不把井号念成「元素个数」', () => {
    expect(aloudOf('先写 $MOV R0, \\#0$。')).toBe('先写 MOV R0, 0。')
  })
})

describe('音标念得出来', () => {
  it('中文课换成口型最近的字，字幕照原样', () => {
    const [line] = linesOf('元音从 /uː/ 变成了 /ə/，读成 /tə/。')
    expect(line).toEqual({ text: '元音从 /uː/ 变成了 /ə/，读成 /tə/。', aloud: '元音从，呜，变成了，呃，读成，特。' })
    expect(linesOf('「sheep」是 /ʃiːp/。')[0]).toEqual({ text: '「sheep」是 /ʃiːp/。', aloud: 'sheep是，sheep。' })
    expect(aloudOf('/iː/ 和 /ɪ/ 差在长短。')).toBe('长音衣，和，短音衣，差在长短。')
    expect(aloudOf('/p/ 和 /b/ 是一对。', true, '/p/ 和 /b/ 是一对。', '先听两个辅音。')).toBe('泼，和，波，是一对。')
  })
  it('英文课用英文的读法', () => {
    expect(aloudOf('The vowel changes from /uː/ to /ə/.')).toBe('The vowel changes from, ooh, to, uh.')
  })
  it('长得像音标的不动：希腊字母照希腊字母念', () => {
    for (const [say, read] of [['β 射线和 β 衰变。', '贝塔射线和贝塔衰变。'], ['取 arr[i] 的值。', '取 arr[i] 的值。'], ['区间 [a] 里。', '区间 [a] 里。']]) expect(aloudOf(say!)).toBe(read)
  })
})
