/**
 * 语音会念错的多音字。交出去念之前，换成同音、只有一个读音的字：「奇函数」念「基函数」，不念「骑函数」。
 *
 * - 只管念，字幕不动。一个字换一个字，长短不变，读到第几个字照样对得上。
 * - 看前后的字才换：「行变换」换，「进行变换」不换；「重排」换，「权重排序」不换。拿不准的不换。
 * - 单子是用 macOS 的婷婷一个词一个词量出来的（2026-12-28）：和换成错读音的字念出来一模一样，就是念错了。
 *   「概率」「参数」「误差」「倒数」这些念得对，不用列。
 */

/** 「相」后面跟着这些，多半是「相互」的相，念 xiāng。 */
const EACH_OTHER = '对同似比等当关互应反接邻交加遇连差隔距信处符称近减乘切容干伴依继通离约传吸斥识见像较信映'
/** 「行」前面是这些，念 xíng。 */
const GOING = '进运执平可施实举飞步旅发流并串送绕航通履推盛横现品言德爬滑游穿试自骑同出暂先'
/** 「一行」「第 3 行」后面是这些，念 xíng 或者不是说矩阵的行。 */
const NOT_ROW = '为动走驶星程进人业政使文径其得不'
/** 「重」前面是这些，说的是轻重，念 zhòng。 */
const HEAVY = '体比权加轻超失称自净毛严沉载起承稳着注看尊慎贵保荷笨繁吃配总很'

/** 算式里单独一个 2 念「二」，有的声音念成「两」。「2 个」「2 米」本来就念两，不动。 */
const TWO = /(?<![\d.:/\-第])2(?![\d.:/\-])(?=\s*(?:分之|次方|的|加|减|乘|除以|等于|不等于|约等于|大于|小于|比(?!如|较|赛)|派|范数|正弦|余弦|正切|余切|根号|[a-zA-Z](?![a-zA-Z])\s*(?:[加减乘等]|的|[，。]|$)|[，。；、？！,;)]|$))/g

/** 差 chā。DeepSeek 不用这条：「方差」写成「方插」，它反而会念错。 */
const DIFFERENCE: readonly [RegExp, string] = [/(?<=[方残公位压])差(?![点一不劲])|差(?=商|集)/g, '插']

/** 数字 2 念「二」的共享规则：婷婷和 DeepSeek 都需要，「二」无多音字且不改变长度。 */
const NUMBER_READS: readonly (readonly [RegExp, string])[] = [
  [TWO, '二'],
  // DeepSeek 的声音把「第 2 个」念成「第两个」
  [/(?<=第\s?)2(?!\d|[.:/\-]\d)/g, '二'],
  // 「5 选 2 种选法」会念成「五选两种」
  [/(?<=\d\s?选\s?)2(?!\d|\.\d)/g, '二'],
]

const READINGS: readonly (readonly [RegExp, string])[] = [
  ...NUMBER_READS,
  // 奇 jī
  [new RegExp('(?<![好新惊神离传出稀猎珍])奇(?=[、和或与]?偶|数(?![学据字目])|函数|次|项|阶|度|部|圈|环|倍|排列|置换|宇称|质数|素数|整数|自然数|约数|因[子数]|延拓|校验|对称|多项式|谐|变偶|顶点|节点|映射|波函数|完全数)', 'g'), '基'],
  [/(?<=非|一|偶|(?<!不足)[为是])奇(?=非|一|时|的|且|则|[，。；、,;]|$)/g, '基'],
  // 行 háng
  [new RegExp(`(?<![${GOING}])行(?=列|向量|变换|阶梯|秩|空间|满秩|最简|等价|主元|标|指标|下标|号|数|首|末|展开|元素|[和与或、乘]列)|(?<=列[和与或、])行(?![${NOT_ROW}])`, 'g'), '杭'],
  [new RegExp(`(?<=第\\s?[\\da-zA-Z一二三四五六七八九十百几]+\\s?|\\d\\s?|(?<![a-zA-Z])[a-zA-Z]\\s?|[一二两三四五六七八九十几每各某逐按整首末隔该])行(?![${NOT_ROW}])`, 'g'), '杭'],
  // 重 chóng
  [new RegExp(`(?<![${HEAVY}])重(?=根|数(?![据字学值量])|零点|极[点限]|积分|特征|本征|因[式子]|边|图|排|构|置|采样|抽样|参数化|正化|整化|标度|定向|命名|归一|投影|赋值|铬|氮)|(?<=函数|方法|运算符|算符)重(?=载)|重(?=载(?:函数|运算符|方法))`, 'g'), '崇'],
  // 相 xiàng
  [/(?<!互)相(?=图|位(?!于|置)|平面|空间|轨|速度|律|界|移|量|平衡|态|稳定|区(?![别分])|点(?![头击名])|角(?!力))/g, '像'],
  [new RegExp(`(?<=固|液|气|晶|均|异|反|同|初|水|油|有机|流动|固定|单|多|三|超导|母|新|锁|鉴|移)相(?![${EACH_OTHER}])|(?<=两)相(?=流|共存|混合|之间)`, 'g'), '像'],
  // 倒 dào
  [/倒(?=格|易|代换|推|序)/g, '到'],
  // 缝 fèng
  [/(?<=[单双多三狭窄])缝|缝(?=宽|距|间距|数)/g, '奉'],
  [/薄(?=膜|层)/g, '博'],
  // 「多组分」「组分的浓度」换，「按组分两行」不换
  [/(?<=[单双多二三]组)分(?![成析别为给开配布类离解])|(?<=组)分(?=[的、]|浓度|含量|体系|之间)/g, '份'],
  [/累(?=乘)/g, '垒'],
  [/伽(?=[马玛])|(?<=欧米)伽/g, '嘎'],
  // μ：「缪」会念成「妙」
  [/(?<!绸)缪/g, '谬'],
]

const swap = (text: string, list: readonly (readonly [RegExp, string])[]): string => list.reduce((out, [word, sound]) => out.replace(word, sound), text)

/** 交给语音去念的字。长短和原来一样。 */
export const asRead = (text: string): string => swap(text, [...READINGS, DIFFERENCE])

/** 单独一个 a、e。前后是英文单词的（this is a cat）不算。 */
const LONE = /(?<![a-zA-Z])(?<![a-zA-Z]{2} )[aeAE](?![a-zA-Z])(?! [a-zA-Z]{2})/g

/**
 * 只给 Mac 自带的婷婷换（2026-12-30 念出来再听写量的）：
 * - 单独一个 a、e 会当拼音，「a₁」念成「啊 1」、「E 的旋度」念成「鹅的旋度」。换成「诶」「伊」就是字母的念法。
 * - 「卷积」念成「倦积」。「锩」少见，别的声音不一定认得，它们本来就念得对。
 */
export const asTingtingReads = (text: string): string => text.replace(/(?<![试答考问案画])卷(?=积(?![极累攒]))/g, '锩').replace(LONE, (letter) => (/a/i.test(letter) ? '诶' : '伊'))

/** 前缀树：从左往右扫一遍，同一个地方挑最长的词。 */
interface TrieNode {
  readonly next: Map<string, TrieNode>
  value?: string
}

const buildTrie = (entries: readonly (readonly [string, string])[]): { readonly root: TrieNode; readonly first: ReadonlySet<string> } => {
  const root: TrieNode = { next: new Map() }
  const first = new Set<string>()
  for (const [src, dst] of entries) {
    if (!src) continue
    first.add(src[0]!)
    let node = root
    for (const ch of src) {
      let child = node.next.get(ch)
      if (!child) {
        child = { next: new Map() }
        node.next.set(ch, child)
      }
      node = child
    }
    node.value = dst
  }
  return { root, first }
}

interface Span {
  readonly start: number
  readonly end: number
  readonly dst: string
}

const STARTS_LATIN = /^\p{Script=Latin}/u
const ENDS_LATIN = /\p{Script=Latin}$/u

/** 在原始文本上收集所有 Trie 最长匹配区间，不改原串。 */
const findTrieSpans = (text: string, trie: { readonly root: TrieNode; readonly first: ReadonlySet<string> }): Span[] => {
  const spans: Span[] = []
  const n = text.length
  let i = 0
  while (i < n) {
    if (!trie.first.has(text[i]!)) {
      i += 1
      continue
    }
    let node: TrieNode | undefined = trie.root
    let bestEnd = -1
    let bestVal: string | undefined
    let j = i
    while (j < n && node) {
      node = node.next.get(text[j]!)
      if (!node) break
      j += 1
      if (node.value !== undefined) {
        bestEnd = j
        bestVal = node.value
      }
    }
    if (bestVal !== undefined) {
      spans.push({ start: i, end: bestEnd, dst: bestVal })
      i = bestEnd
    } else {
      i += 1
    }
  }
  return spans
}

const DS_EACH_OTHER = `${EACH_OTHER}成思聚助扑逢守爱知济帮拥随送`
const DS_GOING = `${GOING.replace(/[出现]/g, '')}上下前修风强逆潜直慢缓`
const DS_HEAVY = `${HEAVY}侧偏负厚危并惨郑珍庄隆凝`
const NOT_CHAA = '(?:不多|一点(?!\\d|[零一二三四五六七八九十])|点|劲|很多|得远|极了|评|生|强人意|了(?=[一二两三四五六七八九十\\d])|[一二两三四五六七八九十\\d]+[分级个块])'

/** 可复用的上下文多音字正则积木（已通过红队分词对抗测试），按各模型 215 句 / 427 考点全量实测结果按需组合。 */
const RULE_QU: readonly [RegExp, string] = [/(?<![歌乐戏词舞金响作编谱])(?<!(?<!著)名)曲(?=线(?!上(?:发布|首发|播放|发行)|下演出)|面)/gu, 'qū']
const RULE_QU_EXT: readonly [RegExp, string] = [/(?<![歌乐戏词舞金响作编谱])(?<!(?<!著)名)曲(?=线(?!上(?:发布|首发|播放|发行)|下演出)|面|率|边)/gu, 'qū']
const RULE_QI_TAIL: readonly [RegExp, string] = [/(?<=非|偶|(?<![足以更颇实甚真很最也]|并不)[为是])奇(?=非|一|时|的|且|则|[，。；、,;]|$)|(?<=一)奇(?=一偶)/gu, 'jī']
const RULE_QI_ALL: readonly [RegExp, string] = [/(?<![新惊神离传稀猎珍])(?<!(?<![正恰])好)(?<!(?<![输得给取列])出)奇(?=[、和或与]?偶(?![遇像然尔])|数(?![学据字目])|函数|次|项|阶|度|部|圈|环|倍|排列|置换|宇称|质数|素数|整数|自然数|约数|因[子数]|延拓|校验|对称|多项式|谐|变偶|顶点|节点|映射|波函数|完全数)/gu, 'jī']
const RULE_QI_NO_OU: readonly [RegExp, string] = [/(?<![新惊神离传稀猎珍])(?<!(?<![正恰])好)(?<!(?<![输得给取列])出)奇(?=[、和或与]偶(?![遇像然尔])|数(?![学据字目])|函数|次|项|阶|度|部|圈|环|倍|排列|置换|宇称|质数|素数|整数|自然数|约数|因[子数]|延拓|校验|对称|多项式|谐|变偶|顶点|节点|映射|波函数|完全数)/gu, 'jī']
const RULE_QI_NO_SHU: readonly [RegExp, string] = [/(?<![新惊神离传稀猎珍])(?<!(?<![正恰])好)(?<!(?<![输得给取列])出)奇(?=[、和或与]偶(?![遇像然尔])|函数|次|项|阶|度|部|圈|环|倍|排列|置换|宇称|质数|素数|整数|自然数|约数|因[子数]|延拓|校验|对称|多项式|谐|变偶|顶点|节点|映射|波函数|完全数)/gu, 'jī']
const RULE_HANG_NTH: readonly [RegExp, string] = [/(?<=第\s?(?:[\d零一二三四五六七八九十百几]+|(?<!\p{Script=Latin})[a-zA-Z](?:\s*[+-]\s*\d+)?)\s?)行(?!(?:动|走|驶|星|程|进|人|业|政|使|文|径|其|不行|得通|为(?:准则|规范|模式|习惯|方式|表现|艺术|科学)))/gu, 'háng']
const RULE_ZHUAN_ALL: readonly [RegExp, string] = [/转(?=矩(?![阵形]))|(?<![旋翻偏扭运回倒逆中跳])转(?=速(?![度率递记]))|(?<![各独来亲私擅出源暗径兀]自)(?<=自)转(?![换化移弯身向告学账让发述录念达头])/gu, 'zhuàn']
const RULE_ZHUAN_JU_SU: readonly [RegExp, string] = [/转(?=矩(?![阵形]))|(?<![旋翻偏扭运回倒逆中跳])转(?=速(?![度率递记]))/gu, 'zhuàn']
const RULE_ZHUAN_JU_ZI: readonly [RegExp, string] = [/转(?=矩(?![阵形]))|(?<![旋翻偏扭运回倒逆反跳好流划结中周])转(?=子(?![页公女站]))/gu, 'zhuàn']
const RULE_ZHUAN_DONG_ZI: readonly [RegExp, string] = [/(?<![旋翻偏扭运回倒逆反跳好流划结中周])转(?=动(?![画态作])|子(?![页公女站]))/gu, 'zhuàn']
const RULE_ZHUAN_GONG: readonly [RegExp, string] = [/(?<![办出因对老外相充]公)(?<=公)转(?![移账让达告入出私款民铁水身过卖])/gu, 'zhuàn']
const RULE_GUOZAI: readonly [RegExp, string] = [/(?<![通经跳]过)(?<=过)载(?![荷入明录于歌])/gu, 'zài']
const RULE_ZAIHE: readonly [RegExp, string] = [/(?<!下载)(?<=载)荷(?![花兰叶塘包])/gu, 'hè']
const RULE_GUANGSHAN: readonly [RegExp, string] = [/(?<!阳光)(?<=光)栅(?![栏格])/gu, 'shān']
const RULE_FEN: readonly [RegExp, string] = [/(?<=[单双多二三]组)分(?![成析别为给开配布类离解工])|(?<![小按分本]组)(?<=组)分(?=[的、]|浓度|含量|体系|之间)/gu, 'fèn']
const RULE_GA: readonly [RegExp, string] = [/伽(?=[马玛])|(?<=欧米)伽/gu, 'gā']
const RULE_MIU: readonly [RegExp, string] = [/(?<![绸秦姓小老])缪(?![老先女同师公斯教氏博])/gu, 'miù']
const RULE_LEI: readonly [RegExp, string] = [/(?<![连拖劳疲困太很更])累(?=乘(?![客车坐机船]))/gu, 'lěi']
const RULE_DAO_YI: readonly [RegExp, string] = [/(?<![摔病晕昏绊跌打击推压倾躺跪卧就])倒(?=易)/gu, 'dào']
const RULE_DAO_ALL: readonly [RegExp, string] = [/(?<![摔病晕昏绊跌打击推压倾躺跪卧就])倒(?=格|易|代换|推|序)/gu, 'dào']

const makeHangRule = (after: string, before = ''): readonly [RegExp, string] => [
  new RegExp(before ? `(?<![${DS_GOING}])(?<!(?<!输)出)(?<!(?<!出)现)行(?=${after})|(?<=${before})行(?![${NOT_ROW}])` : `(?<![${DS_GOING}])(?<!(?<!输)出)(?<!(?<!出)现)行(?=${after})`, 'gu'),
  'háng',
]
const makeChongRule = (after: string, withOverload = false): readonly [RegExp, string] => [
  new RegExp(withOverload
    ? `(?<![${DS_HEAVY}])重(?=${after})|(?<=函数|方法|运算符|算符)重(?=载(?!荷))|(?<![${DS_HEAVY}过])重(?=载(?:函数|运算符|方法))`
    : `(?<![${DS_HEAVY}])重(?=${after})`, 'gu'),
  'chóng',
]

/** 通用的单遍 Span 合并与拉丁边界自动补空格引擎。 */
const makePinyinReader = (
  regexes: readonly (readonly [RegExp, string])[],
  terms: readonly (readonly [string, string])[],
  numbers: readonly (readonly [RegExp, string])[] = NUMBER_READS,
): ((text: string) => string) => {
  const trie = buildTrie(terms)
  return (text: string): string => {
    const base = numbers.length > 0 ? swap(text, numbers) : text
    const spans = findTrieSpans(base, trie)
    for (const [re, dst] of regexes) {
      re.lastIndex = 0
      let match: RegExpExecArray | null
      while ((match = re.exec(base)) !== null) {
        spans.push({ start: match.index, end: match.index + match[0].length, dst })
      }
    }
    if (spans.length === 0) return base

    spans.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start))

    let out = ''
    let pos = 0
    let prevWasPinyin = false
    for (const span of spans) {
      if (span.start < pos) continue
      if (span.start > pos) {
        const chunk = base.slice(pos, span.start)
        if (prevWasPinyin && STARTS_LATIN.test(chunk)) out += ' '
        out += chunk
        prevWasPinyin = false
      }
      if (ENDS_LATIN.test(out) && STARTS_LATIN.test(span.dst)) out += ' '
      out += span.dst
      prevWasPinyin = ENDS_LATIN.test(span.dst)
      pos = span.end
    }
    if (pos < base.length) {
      const tail = base.slice(pos)
      if (prevWasPinyin && STARTS_LATIN.test(tail)) out += ' '
      out += tail
    }
    return out
  }
}

/**
 * 只给 DeepSeek 云端声音换（基于 stella + tide 双音色双语境声学实测）：
 * - 原 `READINGS` 中 DeepSeek 本来就稳定念对的词不再替换；易跨词边界误伤的 2 字词与动态句式用上下文正则，不再需要反例放行表。
 */
const DEEPSEEK_REGEX_READS: readonly (readonly [RegExp, string])[] = [
  RULE_QI_NO_OU, RULE_QI_TAIL,
  makeHangRule('向量|阶梯|秩|空间|满秩|最简|等价|指标|下标|数|元素|[和与或、乘]列', '列[和与或、]|(?<![回俯翘举])首'),
  RULE_HANG_NTH,
  makeChongRule('零点|极[点限]|特征|本征|因[式子]|边|图|采样|抽样|参数化|标度|投影|铬|氮'),
  [/(?<!互)相(?=图|平面|空间|轨|速度|律|界|移|量|平衡|稳定|区(?![别分])|点(?![头击名])|角(?!力))/gu, 'xiàng'],
  [new RegExp(`(?<=固|油|均|异|反|同|流动|固定|单|双|多|超导|锁|鉴|移)相(?![${DS_EACH_OTHER}])|(?<=三)相(?=点)|(?<!两两)(?<=两)相(?=流|区|共存|混合|之间|交流|接地|通电|信号|间|绕组|电|态|平衡|界|永磁|步进|曲线|转矩|转速|[，。；、]|$)`, 'gu'), 'xiàng'],
  [new RegExp(`(?<![地各双配药我甲乙官]方)(?<=方)差(?!${NOT_CHAA}|我)|(?<![出办]公)(?<=公)差(?!${NOT_CHAA})|(?<![座段地这车品]位)(?<=位)差(?!${NOT_CHAA})|(?<=[残压])差(?!${NOT_CHAA})|(?<=等)差(?=数列)|(?<![各双]标准)(?<=标准)差(?!${NOT_CHAA})|差(?=商|集)`, 'gu'), 'chā'],
  RULE_QU, RULE_ZHUAN_ALL, RULE_GUOZAI, RULE_ZAIHE, RULE_GUANGSHAN, RULE_DAO_YI, RULE_LEI,
  [/(?<=[单窄])缝(?![纫合补织])|缝(?=距|间距|数(?![针下]))/gu, 'fèng'],
  [/薄(?=膜|层)/gu, 'bó'],
  RULE_FEN, RULE_GA, RULE_MIU,
]

/** 化学义按《汉典》字头 https://www.zdic.net/hans/胺 及同站的铵、羟、腈、脂、氰。
 * 胺 àn、铵 ǎn、羟 qiǎng、腈 jīng、脂 zhī、氰 qíng 只按各模型实测的词替换。 */
const AMINE_TERMS: readonly (readonly [string, string])[] = [
  ['乙二胺', '乙二àn'], ['脂肪胺', '脂肪àn'], ['伯胺', '伯àn'], ['仲胺', '仲àn'], ['叔胺', '叔àn'],
  ['甲胺', '甲àn'], ['酰胺', '酰àn'], ['亚胺', '亚àn'],
]

const DEEPSEEK_PINYIN_TERMS: readonly (readonly [string, string])[] = [
  ['铵根', 'ǎn根'], ['乙腈', '乙jīng'], ['丙烯腈', '丙烯jīng'],
  ['胺类', 'àn类'], ['苯胺', '苯àn'], ['丙胺', '丙àn'], ['油脂', '油zhī'], ['硫氰酸钾', '硫qíng酸钾'],
  ...AMINE_TERMS, ['羟胺', 'qiǎng胺'],
  ['多肽', '多tài'], ['高锰酸钾', '高měng酸钾'], ['氯化铵', '氯化ǎn'], ['硝酸铵', '硝酸ǎn'],
  ['噻吩', 'sāi吩'], ['吡咯', '吡luò'], ['嘌呤', 'piào呤'], ['赋比兴', '赋比xìng'],
]

/** 交给 DeepSeek 云端声音去念的字：彻底与婷婷同音字表解耦，单遍合并区间并处理拉丁边界空格。会变长，只能交出去念，不能拿来数念到第几个字。 */
export const asDeepSeekReads = makePinyinReader(DEEPSEEK_REGEX_READS, DEEPSEEK_PINYIN_TERMS)

/** 豆包语音 3.0（doubao-seed-tts-3.0）：215 句 / 427 考点双音色全量实测通过门禁的专属规则。 */
export const asDoubao3Reads = makePinyinReader(
  [
    RULE_QU_EXT, RULE_QI_NO_SHU, RULE_QI_TAIL,
    makeHangRule('向量|空间|秩|阶梯|满秩|最简|等价|指标'),
    makeChongRule('根|数(?![据字学值量])|零点|极[点限]|积分|本征|因[式子]|边|图|抽样|参数化|正化|标度|归一|铬|氮', true),
    [/(?<!互)相(?=图|平面|速度|律|界|移|平衡|态|区(?![别分]))/gu, 'xiàng'],
    [new RegExp(`(?<=固|液|气|同|反|单|三|多|移)相(?![${DS_EACH_OTHER}])|(?<!两两)(?<=两)相(?=流|区|共存|混合|之间|交流|接地|通电|信号|间|绕组|电|态|平衡|界|永磁|步进|曲线|转矩|转速|[，。；、]|$)`, 'gu'), 'xiàng'],
    [new RegExp(`(?<![出办老]公)(?<=公)差(?!${NOT_CHAA})|(?<![出相偏误反落温时色价汇])差(?=分(?![钟数析别享配辨离散组明]))`, 'gu'), 'chā'],
    RULE_ZHUAN_JU_SU,
    [/(?<=[双多])缝(?![纫合补织针制])/gu, 'fèng'],
    [/薄(?=层)/gu, 'bó'],
    RULE_FEN, RULE_LEI, RULE_GA,
  ],
  [
    ['乙腈', '乙jīng'],
    ['胺类', 'àn类'], ['丙胺', '丙àn'],
    ['乙二胺', '乙二àn'], ['伯胺', '伯àn'], ['仲胺', '仲àn'], ['叔胺', '叔àn'], ['脂肪胺', '脂肪àn'], ['羟胺', '羟àn'], ['亚胺', '亚àn'],
    ['载流子', 'zài流子'], ['负载均衡', '负zài均衡'], ['夹角', 'jiā角'], ['楞次', 'léng次'],
    ['丙炔', '丙quē'], ['炔烃', 'quē烃'], ['羟基', 'qiǎng基'], ['硫氰酸钾', '硫qíng酸钾'], ['磺酸', 'huáng酸'],
    ['吡咯', '吡luò'], ['磷脂', '磷zhī'], ['血红蛋白', 'xuè红蛋白'], ['胚芽鞘', 'pēi芽鞘'], ['殷墟', '殷xū'], ['赋比兴', '赋比xìng'],
  ],
  [],
)

/** 豆包语音 2.0（seed-tts-2.0）：215 句 / 427 考点双音色全量实测通过门禁的专属规则。 */
export const asDoubao2Reads = makePinyinReader(
  [
    RULE_QU, RULE_QI_NO_OU, RULE_QI_TAIL,
    makeHangRule('向量|空间|秩|指标'),
    makeChongRule('零点|极[点限]|本征|图|采样|参数化|标度|铬|氮', true),
    [/(?<!互)相(?=速度|变|移)/gu, 'xiàng'],
    [new RegExp(`(?<=液|气|同|单|多)相(?![${DS_EACH_OTHER}])|(?<!两两)(?<=两)相(?=流|区|共存|混合|之间|交流|接地|通电|信号|间|绕组|电|态|平衡|界|永磁|步进|曲线|转矩|转速|[，。；、]|$)`, 'gu'), 'xiàng'],
    RULE_ZHUAN_DONG_ZI, RULE_GUOZAI,
    [/缝(?=距|间距|数(?![针下]))/gu, 'fèng'],
    [/薄(?=层)/gu, 'bó'],
    RULE_FEN, RULE_LEI, RULE_MIU,
  ],
  [
    ['羟胺', 'qiǎng àn'],
    ['丙胺', '丙àn'],
    ['奇偶校验', 'jī偶校验'],
    ['乙二胺', '乙二àn'], ['仲胺', '仲àn'], ['脂肪胺', '脂肪àn'], ['亚胺', '亚àn'],
    ['重负载', '重负zài'], ['负载均衡', '负zài均衡'], ['夹角', 'jiā角'], ['同胚', '同pēi'],
    ['丙炔', '丙quē'], ['炔烃', 'quē烃'], ['吡咯', '吡luò'], ['嘌呤', '嘌lìng'], ['磷脂', '磷zhī'], ['赋比兴', '赋比xìng'],
  ],
  [],
)

/** 阿里百炼 Qwen Audio 4 TTS（qwen-audio-4-tts）：215 句 / 427 考点双音色全量实测通过门禁的专属规则。 */
export const asQwen4Reads = makePinyinReader(
  [
    RULE_QU_EXT, RULE_QI_ALL, RULE_QI_TAIL,
    makeHangRule('向量|空间|秩|阶梯|满秩|最简|等价|[和与或、乘]列'),
    makeChongRule('极[点限]|因[式子]|特征|本征|边|图|采样|抽样|参数化|正化|标度|结晶|氮'),
    [/(?<!互)相(?=图|平面|空间|轨|速度|律|界|态|变|区(?![别分]))/gu, 'xiàng'],
    [new RegExp(`(?<=液|同|反)相(?![${DS_EACH_OTHER}])`, 'gu'), 'xiàng'],
    [/差(?=集)/gu, 'chā'],
    RULE_ZHUAN_JU_ZI, RULE_GUANGSHAN, RULE_FEN, RULE_LEI,
  ],
  [
    ['硫酸铵', '硫酸ǎn'], ['碳酸铵', '碳酸ǎn'], ['高氯酸铵', '高氯酸ǎn'], ['羟乙基', 'qiǎng乙基'],
    ['胺类', 'àn类'], ['乙胺', '乙àn'], ['丙胺', '丙àn'], ['乙醇胺', '乙醇àn'], ['油脂', '油zhī'],
    ['氰基', 'qíng基'], ['硫氰酸铵', '硫qíng酸铵'],
    ...AMINE_TERMS, ['苯胺', '苯àn'], ['多巴胺', '多巴àn'], ['羟胺', 'qiǎng胺'], ['羟基', 'qiǎng基'],
    ['重负载', '重负zài'], ['负载', '负zài'], ['空载', '空zài'], ['满载', '满zài'], ['载流子', 'zài流子'], ['荷质比', 'hè质比'],
    ['夹角', 'jiā角'], ['余切', '余qiē'], ['势垒', '势lěi'], ['帕累托', '帕lèi托'],
    ['乙炔', '乙quē'], ['丙炔', '丙quē'], ['炔烃', 'quē烃'], ['烷烃', 'wán烃'], ['硫氰酸钾', '硫qíng酸钾'],
    ['氯化铵', '氯化ǎn'], ['酚酞', '酚tài'], ['吡啶', 'bǐ啶'], ['噻吩', 'sāi吩'], ['嘌呤', '嘌lìng'], ['磷脂', '磷zhī'],
    ['供给侧', 'gōng给侧'], ['殷墟', '殷xū'], ['赋比兴', '赋比xìng'], ['篆隶', 'zhuàn隶'],
  ],
  [NUMBER_READS[2]!],
)

/** 阿里百炼 Qwen3-TTS Flash（qwen3-tts-flash）：215 句 / 427 考点双音色全量实测通过门禁的专属规则。 */
export const asQwen3Reads = makePinyinReader(
  [
    RULE_QU_EXT, RULE_QI_ALL, RULE_QI_TAIL,
    makeHangRule('向量|秩|阶梯|满秩|最简|指标|优先'),
    makeChongRule('零点|极[点限]|因子|本征|采样|标度|归一|铬|氮', true),
    [/(?<!互)相(?=图|角(?!力)|律|界|态|变|区(?![别分]))/gu, 'xiàng'],
    [new RegExp(`(?<=气|均|异|有机|单|多|锁|鉴|移)相(?![${DS_EACH_OTHER}])|(?<!两两)(?<=两)相(?=流|区|共存|混合|之间|交流|接地|通电|信号|间|绕组|电|态|平衡|界|永磁|步进|曲线|转矩|转速|[，。；、]|$)`, 'gu'), 'xiàng'],
    [new RegExp(`(?<![出办老]公)(?<=公)差(?!${NOT_CHAA})|(?<=电势)差|(?<![好很不同雕图画头人肖偶]像)(?<=像)差(?!${NOT_CHAA})`, 'gu'), 'chā'],
    [/(?<!山)重(?=水(?!复))/gu, 'zhòng'],
    [/(?<![理本更皆均都])应(?=力(?![争求行]))/gu, 'yìng'],
    RULE_GUANGSHAN, RULE_DAO_ALL,
    [/(?<=[单双多])缝(?![纫合补织针制])|缝(?=宽|距|间距|数(?![针下]))/gu, 'fèng'],
    [/薄(?=膜|层)/gu, 'bó'],
    RULE_FEN, RULE_GA, RULE_MIU,
  ],
  [
    ['胺类', 'àn类'], ['丙胺', '丙àn'], ['油脂', '油zhī'],
    ['伯胺', '伯àn'], ['仲胺', '仲àn'], ['叔胺', '叔àn'], ['苯胺', '苯àn'], ['甲胺', '甲àn'], ['脂肪胺', '脂肪àn'], ['酰胺', '酰àn'], ['羟胺', '羟àn'], ['亚胺', '亚àn'],
    ['重负载', 'zhòng负载'], ['空载', '空zài'], ['载流子', 'zài流子'],
    ['挠率', 'náo率'], ['泊松', 'bó松'], ['楞次', 'léng次'],
    ['炔烃', 'quē烃'], ['羟基', 'qiǎng基'], ['吡咯', '吡luò'], ['磷脂', '磷zhī'], ['脱落酸', 'tuō落酸'],
    ['拥塞', '拥sè'], ['供给侧', 'gōng给侧'], ['赋比兴', '赋比xìng'],
  ],
)

/** 阿里百炼 CosyVoice v3（cosyvoice-v3-flash / cosyvoice-v3-plus）：215 句 / 427 考点双音色全量实测通过门禁的专属规则。 */
export const asCosyVoice3Reads = makePinyinReader(
  [
    RULE_QU_EXT, RULE_QI_ALL, RULE_QI_TAIL,
    makeHangRule('空间|阶梯|秩|满秩|最简|等价|元素|[和与或、乘]列'),
    makeChongRule('积分|因子|特征|本征|边|图|采样|抽样|参数化|结晶|氮', true),
    [/(?<!互)相(?=位(?!于|置)|移|速度|量|态|区(?![别分]))/gu, 'xiàng'],
    [new RegExp(`(?<=液|均|有机|流动|新|同|初|单|锁)相(?![${DS_EACH_OTHER}])|(?<!两两)(?<=两)相(?=流|区|共存|混合|之间|交流|接地|通电|信号|间|绕组|电|态|平衡|界|永磁|步进|曲线|转矩|转速|[，。；、]|$)`, 'gu'), 'xiàng'],
    [new RegExp(`(?<![地各双配药我甲乙官]方)(?<=方)差(?!${NOT_CHAA}|我)|(?<![出办老]公)(?<=公)差(?!${NOT_CHAA})|(?<=残)差(?!${NOT_CHAA})`, 'gu'), 'chā'],
    RULE_ZHUAN_JU_SU, RULE_ZHUAN_GONG, RULE_ZAIHE, RULE_GUANGSHAN,
    [/(?<![摔病晕昏绊跌打击推压倾躺跪卧就])倒(?=代换|序)/gu, 'dào'],
    [/缝(?=宽|距|数(?![针下]))/gu, 'fèng'],
    [/薄(?=膜)/gu, 'bó'],
    RULE_FEN,
  ],
  [
    ['乙胺', '乙àn'], ['丙胺', '丙àn'], ['乙醇胺', '乙醇àn'],
    ['胺类', 'àn类'],
    ...AMINE_TERMS, ['苯胺', '苯àn'], ['多巴胺', '多巴àn'], ['羟胺', 'qiǎng胺'], ['羟基', 'qiǎng基'],
    ['负载', '负zài'], ['荷质比', 'hè质比'], ['夹角', 'jiā角'], ['楞次', 'léng次'],
    ['酰氯', 'xiān氯'], ['酸酐', '酸gān'], ['高锰酸钾', '高měng酸钾'], ['吡咯', '吡luò'], ['嘌呤', 'piào呤'],
    ['拥塞', '拥sè'], ['供给侧', 'gōng给侧'], ['赋比兴', '赋比xìng'],
  ],
  [NUMBER_READS[2]!],
)

/** 按第三方云端语音服务（kind + model）返回实测适配的中文单字拼音转换器；未适配的服务返回 `undefined`，继续沿用原有 `asRead`。 */
export const readerForService = (kind: string | undefined, model: string | undefined): ((text: string) => string) | undefined => {
  if (kind === 'doubao' && model === 'doubao-seed-tts-3.0') return asDoubao3Reads
  // 同一家的 1.0 和声音复刻没量过，认不认拼音不知道
  if (kind === 'doubao2' && model === 'seed-tts-2.0') return asDoubao2Reads
  if (kind === 'bailian') {
    if (model === 'qwen-audio-4-tts') return asQwen4Reads
    if (model === 'qwen3-tts-flash') return asQwen3Reads
    if (model === 'cosyvoice-v3-flash' || model === 'cosyvoice-v3-plus') return asCosyVoice3Reads
  }
  return undefined
}
