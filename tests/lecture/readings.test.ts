import { describe, expect, it } from 'vitest'

import {
  asCosyVoice3Reads,
  asDeepSeekReads,
  asDoubao2Reads,
  asDoubao3Reads,
  asQwen3Reads,
  asQwen4Reads,
  asRead,
  asTingtingReads,
  readerForService,
} from '../../src/model/lecture/readings.js'

describe('多音字念对', () => {
  it('理科课上常念错的，换成同音的字', () => {
    const said: Readonly<Record<string, string>> = {
      奇偶性: '基偶性', '奇函数乘奇函数是偶函数': '基函数乘基函数是偶函数', '前 n 个奇数的和': '前 n 个基数的和', '非奇非偶': '非基非偶', '奇、偶项分开算': '基、偶项分开算', '当 n 为奇时': '当 n 为基时',
      '初等行变换': '初等杭变换', '列向量和行向量': '列向量和杭向量', '第 2 行减去第 1 行': '第 二 杭减去第 1 杭', '第 i 行第 j 列': '第 i 杭第 j 列', '3 行 4 列': '3 杭 4 列', '每一行都加到首行上': '每一杭都加到首杭上', '行和列互换': '杭和列互换', '列和行': '列和杭', '按行展开': '按杭展开',
      '三重根': '三崇根', '代数重数': '代数崇数', '重极限不存在': '崇极限不存在', '二重积分': '二崇积分', '重铬酸钾': '崇铬酸钾', '重采样': '崇采样', '函数重载': '函数崇载',
      '固相和液相': '固像和液像', '看相图': '看像图', '两个波反相': '两个波反像', '相平面': '像平面', '三相电': '三像电', '相速度': '像速度',
      '倒格子': '到格子', '双缝干涉': '双奉干涉', '缝宽': '奉宽', '残差图': '残插图', '差商': '插商', '薄膜': '博膜', '多组分体系': '多组份体系', '伽马函数': '嘎马函数',
    }
    for (const [text, aloud] of Object.entries(said)) expect(asRead(text), text).toBe(aloud)
  })

  it('字一样、意思不一样的，不动', () => {
    for (const text of [
      '你会不会好奇，函数为什么连续', '很神奇，数一数就知道', '我很好奇数学家怎么想', '奇异值和奇点', '这不足为奇。',
      '进行变换', '平行向量', '先运行，再执行数值计算', '可行空间', '一行人', '行星绕行', '这样行不行', '各行业', '并行空间', '沿第一象限前行',
      '权重排序', '体重数据', '物体的重力和重心', '加权重构造', '比重置于水中', '重量',
      '互相平衡', '相等、相似、相反', '两相邻的点', '单相对来说', '平均相对误差', '反相关', '同相似三角形', '互相变换',
      '倒水', '推倒', '按词组分类', '分组分两次做', '分组分析', '每组分别算', '裁缝', '效果差一点', '方差一点就对了', '累加',
    ]) expect(asRead(text), text).toBe(text)
  })

  it('「第 2 个」不念成「第两个」', () => {
    expect(asRead('第 2 个方程减去第 1 个的 2 倍，第 12 步，第 2。')).toBe('第 二 个方程减去第 1 个的 2 倍，第 12 步，第 二。')
  })

  it('「5 选 2 种」不念成「两种」；相位、锁相环的「相」念 xiàng', () => {
    expect(asRead('一共有 5 选 2 种选法')).toBe('一共有 5 选 二 种选法')
    expect(asRead('两列波同相，相位差是 0')).toMatch(/^两列波同像，像位.是 0$/)
    expect(asRead('锁相环')).toBe('锁像环')
    for (const text of ['两点互相位于两侧', '两条线相位于同侧']) expect(asRead(text)).toBe(text)
  })

  it('μ 和 ω 不念成「妙」「欧米家」', () => {
    expect(asRead('缪等于 0，角频率欧米伽')).toBe('谬等于 0，角频率欧米嘎')
    expect(asRead('未雨绸缪')).toBe('未雨绸缪')
  })

  it('婷婷：「卷积」和单独的字母 a、e 念对，别的不动', () => {
    expect(asTingtingReads('f 卷积 g，卷积核')).toBe('f 锩积 g，锩积核')
    expect(asTingtingReads('数列 a n 等于 a 1 加 d，E 的旋度，N a 正')).toBe('数列 诶 n 等于 诶 1 加 d，伊 的旋度，N 诶 正')
    for (const text of ['这张试卷积分不多，把纸卷起来', 'this is a cat', 'Attention 和 AE 都是英文']) expect(asTingtingReads(text)).toBe(text)
  })

  it('长短不变，读到第几个字照样对得上', () => {
    const text = '第 3 行是奇函数，重根在相图上，双缝的倒格子有伽马。'
    expect(asRead(text)).toHaveLength(text.length)
  })
})

describe('算式里的 2 念「二」，不念「两」', () => {
  it.each([['2 分之 1', '二 分之 1'], ['x 等于 2，', 'x 等于 二，'], ['2 加 2 等于 4', '二 加 二 等于 4'], ['2x 的平方', '二x 的平方']])('%s', (text, read) => { expect(asRead(text)).toBe(read) })
  it.each(['2 个', '2 米', '第 2.1 节', '12 加 3', '2.5 加 1', '2:30', '2 倍'])('%s 不动', (text) => { expect(asRead(text)).toBe(text) })
})

describe('DeepSeek 云端声音：上下文正则 + 专名 Trie 单遍拼音替换', () => {
  it('将实测会念错或飘音的理科与文科高频词换成单字 Unicode 拼音', () => {
    const cases: Readonly<Record<string, string>> = {
      '把光滑曲线画在坐标系里': '把光滑qū线画在坐标系里',
      '双曲线的渐近线': '双qū线的渐近线',
      '电机输出转矩与转速': '电机输出zhuàn矩与zhuàn速',
      '乙二胺与重氮盐反应': '乙二àn与chóng氮盐反应',
      '高锰酸钾与氯化铵': '高měng酸钾与氯化ǎn',
      '多肽链与嘌呤碱基': '多tài链与piào呤碱基',
      '通过光栅测缝距': '通过光shān测fèng距',
      '诗经的赋比兴': '诗经的赋比xìng',
      '第 2 条等差数列的公差': '第 二 条等chā数列的公chā',
      '样本方差、标准差、协方差与残差': '样本方chā、标准chā、协方chā与残chā',
      '相位差与流体压差': '相位chā与流体压chā',
      '减小过载荷': '减小过载hè',
      '两相交流电和两相绕组': '两xiàng交流电和两xiàng绕组',
      '相反转速，电流转速双闭环': '相反zhuàn速，电流zhuàn速双闭环',
      '对方差求导，方差不变': '对方chā求导，方chā不变',
      // 原 READINGS 中实测 DeepSeek 会念错/飘音的词已迁为单字拼音
      '奇函数乘以奇数，非奇非偶，当指数为奇时': 'jī函数乘以jī数，非jī非偶，当指数为jī时',
      '第 2 行的行向量和行空间': '第 二 háng的háng向量和háng空间',
      '求重零点、重特征值和重采样结果': '求chóng零点、chóng特征值和chóng采样结果',
      '看相图和相移，同相叠加，反相抵消，流动相和两相流': '看xiàng图和xiàng移，同xiàng叠加，反xiàng抵消，流动xiàng和两xiàng流',
      '单缝的缝间距、薄膜干涉和多组分体系': '单fèng的fèng间距、bó膜干涉和多组fèn体系',
      '伽马函数、欧米伽和均值缪': 'gā马函数、欧米gā和均值miù',
      '5选2种选法': '5选二种选法',
      // 容易被过度拦截误杀的真实理工科表达
      '方差太大，压差远大于大气压，标准差一点五': '方chā太大，压chā远大于大气压，标准chā一点五',
      '这样就能算出方差了，两端就没有电压差了，这就是标准差了': '这样就能算出方chā了，两端就没有电压chā了，这就是标准chā了',
      '第 1 行为零，第 2 行不变，第 k - 1 行，第零行': '第 1 háng为零，第 二 háng不变，第 k - 1 háng，第零háng',
      '输出行数、输出行向量并出现行阶梯形': '输出háng数、输出háng向量并出现háng阶梯形',
      '再找新曲线上的拐点，这是一条单曲线，极小曲面与著名曲线': '再找新qū线上的拐点，这是一条单qū线，极小qū面与著名qū线',
      '正好奇数个元素，恰好奇数个节点，若 k 不为奇，输出奇数序列，确保电路不过载': '正好jī数个元素，恰好jī数个节点，若 k 不为jī，输出jī数序列，确保电路不过zài',
      '两相永磁步进电机、在单相和双相之间交替与两相曲线拟合': '两xiàng永磁步进电机、在单xiàng和双xiàng之间交替与两xiàng qū线拟合',
    }
    for (const [text, expected] of Object.entries(cases)) expect(asDeepSeekReads(text), text).toBe(expected)
  })

  it('原 READINGS 中 DeepSeek 双语境 5/5 稳定念对的词，不再套同音字也不换拼音', () => {
    for (const text of [
      '奇偶性',
      '行列式和初等行变换',
      '二重积分、三重积分、函数重载与代码重构',
      '液相、气相、晶相、水相和三相电',
      '双缝干涉、狭缝和缝宽',
      '倒格子、倒代换、倒推和倒序相加',
    ]) expect(asDeepSeekReads(text), text).toBe(text)
  })

  it('相邻拼音与拉丁边界自动补空格，防止连写翻车和阶段污染', () => {
    const cases: Readonly<Record<string, string>> = {
      '残差曲线与压差曲线': '残chā qū线与压chā qū线',
      '电机承受过载转矩和过载转速': '电机承受过zài zhuàn矩和过zài zhuàn速',
      '二极管的I-V曲线和S曲线': '二极管的I-V qū线和S qū线',
      '画出f曲线和x曲面': '画出f qū线和x qū面',
      '第i行的元素': '第i háng的元素',
      '地球自转行不行': '地球自zhuàn行不行',
    }
    for (const [text, expected] of Object.entries(cases)) expect(asDeepSeekReads(text), text).toBe(expected)
  })

  it('不误伤跨词边界伪匹配、非目标词和普通量词', () => {
    for (const text of [
      '旋转矩阵把向量转过去', '把它写成转矩阵', '反转矩阵和跳转矩阵', '旋转矩形检测',
      '旋转速度越快', '电机的运转速度', '反转速度和流转速度', '反转速率和周转速率',
      '各自转换成热能', '来自转移矩阵', '自转化和自转移', '私自转账和源自转录过程',
      '3 个点两两相连', '这两相邻的点', '两相交直线', '两相比较', '两相抵消', '两相情愿',
      '两者相反相成，他一直单相思，老友同相聚，同相逢共相守',
      '进行空间变换', '平行空间', '上行数据速率和下行数据通道', '前行空间和强行等价',
      '出行数据创历史新高，现行指标已经过时，第一行为准则不可违背',
      '侧重特征提取，偏重图像识别，达到负重极限',
      '电压差不多', '两个地方差不多', '两个地方差很多', '对方差得远，对方差一分及格，官方差评，座位差极了，品位差强人意，出公差',
      '歌曲线索', '名曲线条优美，单曲线上首发，新曲线上发布，作曲面试，交响曲面对听众',
      '听一首老歌曲，看物体重量和下载进度',
      '下载荷花图片，搭载荷兰游客，阳光栅栏投影，灯光栅格效果',
      '不过载入数据，跳过载入步骤，看过载于史册的故事',
      '这何足为奇，大家引以为奇，这并不为奇，这结构出奇对称，天下第一奇，莫过于此',
      '单缝纫机，单缝合线，伤口缝数针',
      '三组分工明确，小组分的蛋糕，按组分的任务清单',
      '未雨绸缪，缪老师、缪教授、姓缪的同学和秦缪公',
      '效果差一点，今天状态很差',
      '2 个苹果，第 2.1 节',
    ]) expect(asDeepSeekReads(text), text).toBe(text)
  })
})

describe('国内 Top 5 流行模型专属单字拼音适配与严格隔离', () => {
  it('readerForService 只对实测通过门禁的 5 款模型生效，未适配服务返回 undefined', () => {
    expect(readerForService('doubao', 'doubao-seed-tts-3.0')).toBe(asDoubao3Reads)
    expect(readerForService('doubao2', 'seed-tts-2.0')).toBe(asDoubao2Reads)
    expect(readerForService('bailian', 'qwen-audio-4-tts')).toBe(asQwen4Reads)
    expect(readerForService('bailian', 'qwen3-tts-flash')).toBe(asQwen3Reads)
    expect(readerForService('bailian', 'cosyvoice-v3-flash')).toBe(asCosyVoice3Reads)
    expect(readerForService('bailian', 'cosyvoice-v3-plus')).toBe(asCosyVoice3Reads)
    // 严格隔离：开源小模型 / 未实测服务 / 自定义接口均不启用
    expect(readerForService('siliconflow', 'FunAudioLLM/CosyVoice2-0.5B')).toBeUndefined()
    for (const model of ['seed-tts-1.0', 'seed-icl-2.0', 'seed-icl-1.0']) expect(readerForService('doubao2', model)).toBeUndefined()
    expect(readerForService('minimax', 'speech-2.8-turbo')).toBeUndefined()
    expect(readerForService('openai-like', 'tts-1')).toBeUndefined()
    expect(readerForService('own', '')).toBeUndefined()
    expect(readerForService(undefined, undefined)).toBeUndefined()
    expect(readerForService('bailian', 'unknown-model')).toBeUndefined()
  })

  it('豆包 3.0 与 2.0：基于 215 句 / 427 考点全量实测，精准修掉各模型独有错词并保留原生全对词', () => {
    expect(asDoubao3Reads('光滑曲线、曲率、奇函数、行向量、函数重载、固相、差分、转矩、载流子、硫氰酸钾、血红蛋白、殷墟和欧米伽')).toBe('光滑qū线、qū率、jī函数、háng向量、函数chóng载、固xiàng、chā分、zhuàn矩、zài流子、硫qíng酸钾、xuè红蛋白、殷xū和欧米gā')
    expect(asDoubao3Reads('2分之1、样本方差、倒序、光学薄膜、光栅和氯化铵')).toBe('2分之1、样本方差、倒序、光学薄膜、光栅和氯化铵')
    expect(asDoubao2Reads('光滑曲线、奇数、行空间、同相、两相交流、转动惯量、过载、缝距、同胚、嘌呤和赋比兴')).toBe('光滑qū线、jī数、háng空间、同xiàng、两xiàng交流、zhuàn动惯量、过zài、fèng距、同pēi、嘌lìng和赋比xìng')
    expect(asDoubao2Reads('2分之1、样本方差、倒序、光栅和欧米伽')).toBe('2分之1、样本方差、倒序、光栅和欧米伽')
  })

  it('阿里百炼 3 款模型（Qwen Audio 4 / Qwen3-TTS Flash / CosyVoice v3）：覆盖 215 句全学科独有错词并严守门禁', () => {
    expect(asQwen4Reads('5选2种、曲率、奇偶性、行最简、重结晶、液相、转矩、载流子、余切、势垒、帕累托、氯化铵、供给侧和篆隶')).toBe('5选二种、qū率、jī偶性、háng最简、chóng结晶、液xiàng、zhuàn矩、zài流子、余qiē、势lěi、帕lèi托、氯化ǎn、gōng给侧和zhuàn隶')
    expect(asQwen4Reads('样本方差、欧米伽、均值缪和倒序')).toBe('样本方差、欧米伽、均值缪和倒序')
    expect(asQwen3Reads('2分之1、曲边、奇函数、行优先、重负载、重水、电势差、倒格子、单缝、薄膜、泊松、拥塞、欧米伽和光栅')).toBe('二分之1、qū边、jī函数、háng优先、zhòng负载、zhòng水、电势chā、dào格子、单fèng、bó膜、bó松、拥sè、欧米gā和光shān')
    expect(asQwen3Reads('样本方差和氯化铵')).toBe('样本方差和氯化铵')
    expect(asCosyVoice3Reads('5选2种、双曲线、奇偶性、行最简、重结晶、同相、方差、公转、载荷、荷质比、酰氯、酸酐、拥塞和嘌呤')).toBe('5选二种、双qū线、jī偶性、háng最简、chóng结晶、同xiàng、方chā、公zhuàn、载hè、hè质比、xiān氯、酸gān、拥sè和piào呤')
    expect(asCosyVoice3Reads('欧米伽、氯化铵和倒格子')).toBe('欧米伽、氯化铵和倒格子')
  })

  it('5 款新模型同样具备跨词边界保护与相邻拉丁/拼音补空格', () => {
    for (const reader of [asDoubao3Reads, asDoubao2Reads, asQwen4Reads, asQwen3Reads, asCosyVoice3Reads]) {
      for (const safe of [
        '旋转矩阵把向量转过去', '反转速度和反转速率', '3 个点两两相连', '两相比较和单相思',
        '上行数据速率和出行数据', '下载荷花和阳光栅栏', '单曲线上首发和作曲面试', '这何足为奇，缪老师讲课',
        '连累乘客和太累乘车', '负重载函数和过重载方法', '周末行车和回首行囊', '摔倒易骨折和奇偶遇',
        '办公转账、对公转入和老公转身', '相差分别、出差分享和成绩差分配不均',
        '好像差不多、头像差评、老公差钱', '直行优先、跳转动画、跳转子页面',
        '山重水复疑无路、理应力争、编曲率高、重新相拥',
      ]) expect(reader(safe), safe).toBe(safe)
      expect(reader('二极管的I-V曲线')).toBe('二极管的I-V qū线')
    }
    expect(asCosyVoice3Reads('残差曲线和两相曲线拟合')).toBe('残chā qū线和两xiàng qū线拟合')
    expect(asDoubao2Reads('两相曲线拟合')).toBe('两xiàng qū线拟合')
  })
})

describe('化学专名只改实测有错的云端声音', () => {
  it('胺读 àn，保留氨气、铵盐和没有收录的单字', () => {
    const text = '氨气、铵盐、胺、苯胺、乙胺、丙胺、乙醇胺、胺类'
    expect(asDeepSeekReads(text)).toBe('氨气、铵盐、胺、苯àn、乙胺、丙àn、乙醇胺、àn类')
    expect(asDoubao3Reads(text)).toBe('氨气、铵盐、胺、苯胺、乙胺、丙àn、乙醇胺、àn类')
    expect(asDoubao2Reads(text)).toBe('氨气、铵盐、胺、苯胺、乙胺、丙àn、乙醇胺、胺类')
    expect(asQwen4Reads(text)).toBe('氨气、铵盐、胺、苯àn、乙àn、丙àn、乙醇àn、àn类')
    expect(asQwen3Reads(text)).toBe('氨气、铵盐、胺、苯àn、乙胺、丙àn、乙醇胺、àn类')
    expect(asCosyVoice3Reads(text)).toBe('氨气、铵盐、胺、苯àn、乙àn、丙àn、乙醇àn、àn类')
    expect(asRead(text)).toBe(text)
  })

  it('按模型区分铵盐和羟胺，连续拼音之间保留边界', () => {
    const text = '铵根、硫酸铵、碳酸铵、磷酸铵、高氯酸铵、羟乙基、羟胺'
    expect(asDeepSeekReads(text)).toBe('ǎn根、硫酸铵、碳酸铵、磷酸铵、高氯酸铵、羟乙基、qiǎng胺')
    expect(asDoubao2Reads(text)).toBe('铵根、硫酸铵、碳酸铵、磷酸铵、高氯酸铵、羟乙基、qiǎng àn')
    expect(asQwen4Reads(text)).toBe('铵根、硫酸ǎn、碳酸ǎn、磷酸铵、高氯酸ǎn、qiǎng乙基、qiǎng胺')
    expect(asDoubao2Reads('A羟胺B')).toBe('A qiǎng àn B')
    expect(asRead(text)).toBe(text)
  })

  it('模型之间不共享未经验证的腈和油脂读音', () => {
    const text = '乙腈、丙烯腈、腈纶、油脂'
    expect(asDeepSeekReads(text)).toBe('乙jīng、丙烯jīng、腈纶、油zhī')
    expect(asDoubao3Reads(text)).toBe('乙jīng、丙烯腈、腈纶、油脂')
    expect(asQwen3Reads(text)).toBe('乙腈、丙烯腈、腈纶、油zhī')
    expect(asCosyVoice3Reads(text)).toBe(text)
  })

  it('区分脂和酯、氰和腈，保留已有的硫氰酸钾规则', () => {
    const text = '油脂、乙酸乙酯、氰基、乙腈、硫氰酸铵、硫氰酸钾'
    expect(asDeepSeekReads(text)).toBe('油zhī、乙酸乙酯、氰基、乙jīng、硫氰酸铵、硫qíng酸钾')
    expect(asQwen4Reads(text)).toBe('油zhī、乙酸乙酯、qíng基、乙腈、硫qíng酸铵、硫qíng酸钾')
    expect(asDoubao2Reads(text)).toBe(text)
  })
})
