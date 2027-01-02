/**
 * 一行「公式」其实是程序：`MOV R0, #0`、`for i in range(10):`、`sum = sum + i;`。
 *
 * 推导板书的每一行都按公式排。公式不认空格，字母还会斜过来，`R1` 会当成电阻 R₁，程序就成了「MOVR₁,#2」。
 * 认出来的照原样写，字母一样宽，空格留着。只认看得准的，正经公式一条也不能认错。
 */

/** LaTeX 里给普通字用的写法换回原样。还剩反斜杠的，是真公式。 */
function unwrapped(source: string): { readonly text: string; readonly typed: boolean } | undefined {
  const bare = source.trim().replace(/^\$+|\$+$/g, '').trim()
  const typed = /^\\(?:texttt|mathtt)\s*\{[^{}]*\}$/.test(bare.replace(/\\[{}]/g, ''))
  const text = bare.replace(/\\(?:texttt|mathtt|textrm|text|mathrm|mathsf)\s*\{((?:[^{}\\]|\\.)*)\}/g, '$1')
    .replace(/\\q?quad(?![a-zA-Z])[ \t]*|\\[ ,;:!]|~/g, ' ').replace(/\\([#%&_{}$])/g, '$1').trim()
  return text === '' || text.includes('\\') ? undefined : { text, typed }
}

const any = (words: string): string => `(?:${words.trim().split(/\s+/).join('|')})`
const WHEN = any('EQ NE CS HS CC LO MI PL VS VC HI LS GE LT GT LE AL')
/** 后面跟着几样东西、中间有逗号的指令：ARM、x86、MIPS、RISC-V、8051 常见的。 */
const SEVERAL = any(`MOV MOVS MOVW MOVT MOVZ MOVK MOVX MOVC MOVSX MOVZX MOVL MOVQ MVN ADD ADDS ADC ADDI ADDU ADDIU ADDL ADDQ SUB SUBS SBC SUBB SUBI SUBU SUBL SUBQ RSB MUL MULS MLA IMUL MULT DIV SDIV UDIV REM
  AND ANDS ANDI ANL OR ORI ORR ORL EOR XOR XORI XRL BIC NOR CMP CMPL CMPQ CMN TST TEQ TEST LDR LDRB LDRH LDRSB LDRSH LDP LDM LDMIA LDMFD LDMDB STR STRB STRH STP STM STMIA STMFD STMDB ADR ADRP LEA LEAL LEAQ
  LSL LSR ASR ROR RRX SHL SHR SAL SAR ROL RCL RCR SLL SRL SRA SLLI SRLI SRAI SLT SLTI SLTU LW SW LB SB LH SH LD SD LBU LHU LUI LA LI MOVE BEQ BNE BLT BGE BGT BLE BLTU BGEU CBZ CBNZ DJNZ CJNE JB JNB JBC XCH XCHG IN OUT SWP MRS MSR MCR MRC VADD VMUL VLDR VSTR VMOV`)
/** 后面跟一个地方的名字：跳到哪、叫哪段程序。 */
const JUMPS = `(?:${any('BL BX BLX BR JMP JE JNE JZ JNZ JG JGE JL JLE JA JAE JB JBE JC JNC JO JS JNS JAL JALR JR CALL ACALL LCALL SJMP AJMP LJMP LOOP LOOPE LOOPNE')}|B\\.?${WHEN}|BL${WHEN})`
/** 后面跟一个寄存器。 */
const SINGLE = any('PUSH POP PUSHQ POPQ PUSHL POPL INC DEC NEG MUL DIV IMUL IDIV CLR SETB BX BLX JR')
const REGISTER = '(?:%?[er]?(?:[a-d]x|[sd]i|[sbi]p)|r\\d{1,2}|%\\w+|\\$[a-z]\\w|@\\w+|lr|DPTR|\\[[^\\[\\]]+\\]|\\{[^{}]+\\})'
const ALONE = any('NOP RET RETI IRET HLT LEAVE SYSCALL ECALL EBREAK CLI STI CLC STC CLD WFI ERET')
const OPERAND = '(?:[#=$%@*&]{0,2}[-+]?[\\w.]+(?:\\([^()]*\\))?|\\[[^\\[\\]]+\\](?:!)?|\\{[^{}]+\\}\\^?|\\([^()]*\\))(?:\\s*[-+*]\\s*\\w+)?!?'
const LABEL = '(?:[A-Za-z_.][\\w.]*\\s*:\\s*)?'
const REMARK = '(?:\\s*(?:[;@]|//).*)?'
// 短标号只放行 L1 这类带数字的写法，避免把 B A、B xy 当跳转。
const DEST = '(?:[A-Za-z_.]\\w{2,}|[A-Za-z]\\d)'
const ASSEMBLY = [
  `${SEVERAL}${WHEN}?S?\\s+${OPERAND}(?:\\s*,\\s*${OPERAND})+`,
  `${JUMPS}\\s+${DEST}`,
  `${SINGLE}${WHEN}?\\s+${REGISTER}`,
  ALONE,
].map((form) => new RegExp(`^${LABEL}${form}${REMARK}$`, 'i'))
/** 8051 只认累加器 A 和进位 C 的那几条，还有软中断。都是大写才算：小写的 `div A` 是散度。 */
const UPPER = new RegExp(`^${LABEL}(?:(?:INC|DEC|CLR|CPL|SWAP|DA|RLC?|RRC?)\\s+A|(?:CLR|SETB|CPL)\\s+(?:C|P\\d\\.\\d)|(?:MUL|DIV)\\s+AB|(?:INT|SWI|SVC)\\s+#?(?:0x)?[\\dA-Fa-f]+h?|NOT\\s+[ER]?[A-D]X)${REMARK}$`)
/** 小写的时候是平常的英文字，得带着寄存器或者立即数才算。 */
const PLAIN = new RegExp(`^${LABEL}(?:in|out|and|or|test|rem|move|la|li|sh|sb|sd|ld|lb|lh|sw|lw)\\s`)
const MARKED = /[#%$[(]|\b(?:[er]?[a-d]x|[rxast]\d{1,2}|sp|zero)\b|0x/
/** 只有一个字母的跳转 `B loop`：后面得是个名字，不能是 `B max` 这种。 */
const SHORT_JUMP = new RegExp(`^${LABEL}[BJ]\\s+(?!(?:min|max|sin|cos|tan|log|exp|lim|det|dim|mod|and|or|if|for)\\b)${DEST}${REMARK}$`)
/** 伪指令 `.global main`，和单独占一行的标号 `loop:`。 */
const PLACE = /^(?:[A-Za-z]\d:|\.[a-z]{2,}(?:\s+[\w.,"@% ]+)?|[a-z_][a-z\d_]{2,}:|[A-Z_][A-Z\d_]{2,}:)$/

const WORDED = /^(?:(?:for|while|if|elif|switch|catch|printf?|scanf)\s*\(.*\)\s*[{;:]?|(?:for|while|if|elif|def|class|with|except)\s.+:|else\s*[:{]|import\s+[\w.]+.*|from\s+[\w.]+\s+import\s.+|\}?\s*else(?:\s+if\s*\(.*\))?\s*\{|#\s*(?:include|define)\s.+|(?:const|let|var|unsigned|static|float|double|char|bool|void|long|string|String|auto|struct)\s+\**[A-Za-z_]\w*\s*(?:[=;([].*)?|(?:SELECT|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE|ALTER TABLE|DROP TABLE|FROM|WHERE|GROUP BY|ORDER BY|HAVING|(?:LEFT |RIGHT |INNER )?JOIN)\s+[\w*"'(].*)$/
/** `int a = 5`。忘了写反斜杠的积分 `int x dx` 不是。 */
const INTEGER = /^int\s+\**[A-Za-z_]\w*\s*(?:=(?!.*\bd[a-z]\b).*|;|[([].*[)\]]\s*[;{]?)$/
/** `i += 1`、`i++`、`a && b`、`std::cout`、`np.dot(a, b)`。 */
const SIGNED = /^[A-Za-z_][\w.[\]]*\s*(?:[-+*/%]=\s*\S.*|\+\+|--);?$|&&|[a-z]::[a-z]|\b[A-Za-z_]\w+\.[a-z_]\w+\(/
/** `sum = sum + i;`：一行以分号收尾，里面有整个词做名字的。 */
const ENDED = /^(?=.*[A-Za-z_]\w{2,}).*[=)\]\w"']\s*;$/

const isAssembly = (text: string): boolean => SHORT_JUMP.test(text) || UPPER.test(text) || (ASSEMBLY.some((form) => form.test(text)) && (!PLAIN.test(text) || MARKED.test(text)))
/** 有的把寄存器写成带下标的 `R_1`。 */
const registers = (text: string): string => text.replace(/\b([RXWVSD])_\{?(\d{1,2})\}?(?!\w)/gi, '$1$2')

/** 是程序，就给回照原样写的那一行；是公式就是空的。 */
export function codeLine(source: string): string | undefined {
  // 原始指令直接保留空白；带 LaTeX 包装的注释与指令分开还原。
  const comment = /^(\\(?:texttt|text)\{[^{}]*\})(?:\s|\\q?quad|\\[;, ])+((?:;|\/\*).*)$/.exec(source.trim())
  if (comment) {
    const instruction = unwrapped(comment[1]!)?.text
    const note = unwrapped(comment[2]!)?.text
    if (instruction && note && isAssembly(registers(instruction))) return registers(instruction) + ' ' + note
  }
  const found = unwrapped(source)
  if (!found) return undefined
  const { text, typed } = found
  const flat = registers(text)
  if (isAssembly(flat)) return source.trim() === text ? registers(source) : flat
  return typed || PLACE.test(text) || WORDED.test(text) || INTEGER.test(text) || SIGNED.test(text) || ENDED.test(text) ? text : undefined
}

/** 几行排在一起的：一半以上是程序，夹在中间的 `sum = 0` 也是程序，别一行斜一行正。 */
export function codeLines(sources: readonly string[]): (string | undefined)[] {
  const found = sources.map(codeLine)
  const whole = found.filter((one) => one !== undefined).length * 2 > sources.length
  return found.map((one, i) => one ?? (whole && !/[\\^]/.test(sources[i]!) ? sources[i]!.trim() : undefined))
}
