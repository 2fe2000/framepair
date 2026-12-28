import { readFile, writeFile, mkdir } from "node:fs/promises";
const revision = "b32ad4dbb17cedd50ff4735730bc8f076552dbda";
await mkdir(".cache/i18n/en", { recursive: true });
async function load(name) {
  const file = ".cache/" + name + ".json";
  try {
    return JSON.parse(await readFile(file));
  } catch {
    const res = await fetch(
      "https://raw.githubusercontent.com/anhao/ai-pose-gallery-zh/" +
        revision +
        "/data/" +
        name +
        ".json",
      { signal: AbortSignal.timeout(45000) },
    );
    if (!res.ok) throw Error(name + " " + res.status);
    const data = await res.json();
    await writeFile(file, JSON.stringify(data));
    return data;
  }
}
const [
  people,
  poses,
  cards,
  looks,
  anime,
  gia,
  history,
  terms,
  characters,
  costumes,
  actions,
] = await Promise.all(
  [
    "portrait-zh",
    "pose-zh",
    "character-zh",
    "costume-zh",
    "costume-anime-zh",
    "costume-gia-anime-zh",
    "costume-shisei-zh",
    "i18n/en/terms",
    "i18n/en/characters",
    "i18n/en/costumes",
    "i18n/en/poses",
  ].map(load),
);
const dict = {};
function map(keys, values) {
  const k = keys.split(" "),
    v = values.split(" ");
  if (k.length !== v.length)
    throw Error(keys + " " + k.length + " " + v.length);
  k.forEach((key, i) => (dict[key] = v[i].replaceAll("_", " ")));
}
map(
  "象牙白 荷叶边 针织 牛仔 迷你 半身裙 大衣 短袜 白色 运动鞋 黄色 碎花 吊带衫 开衫 粉色 百褶 奶油色 女衫 蝴蝶结 短裤 夹克 米色 连裤袜 连衣裙 包 中长 凉鞋 浅口单鞋 金色 项链 蓝色 雪纺 托特包 绿色 衬衫 长裤 蕾丝 缎面 薄荷绿 颈链 礼帽 束腰胸衣 藏青色 牛仔裤 黑色 乐福鞋 皮质 银色 卡其色 灯芯绒 靴子 红色 灰色 腰带 棕色 橙色 高领 薄纱 马甲 麂皮 高跟鞋 连帽卫衣 长款 丝绒 墨镜 酒红色 网纱 长筒丝袜 波点 橄榄绿 丝巾 羊毛 贝雷帽 文胸 毛衣 紫色 毛绒 针织冷帽 围巾 发箍 内裤 薰衣草紫 罩衫 手套 泳衣 围裙",
  "아이보리 프릴 니트 데님 미니 스커트 코트 양말 화이트 운동화 옐로 잔꽃 뷔스티에 가디건 핑크 플리츠 크림 블라우스 리본 반바지 재킷 베이지 스타킹 원피스 가방 미디 샌들 펌프스 골드 목걸이 블루 시폰 토트백 그린 셔츠 바지 레이스 새틴 민트 초커 페도라 코르셋 네이비 청바지 블랙 로퍼 가죽 실버 카키 코듀로이 부츠 레드 그레이 벨트 브라운 오렌지 터틀넥 튤 조끼 스웨이드 하이힐 후드티 롱 벨벳 선글라스 버건디 메시 롱스타킹 도트 올리브 스카프 울 베레모 브라 스웨터 퍼플 퍼 비니 머플러 헤어밴드 속옷 라벤더 오버셔츠 장갑 수영복 앞치마",
);
map(
  "制服与校园风 水手服 制服 西装外套 格纹 条纹 领带 过膝袜 春夏休闲 无袖 露肩 比基尼 秋冬休闲 睡衣 通勤与职场 礼服与派对 露背 和服 紧身连体衣 浴衣 女仆 泳装 紧身衣 运动 职业与角色扮演 奇幻 护甲 居家与睡衣 节庆与季节 偶像与舞台 洛丽塔与地雷系 束腰 军事与科幻 商 男装 汉 女装 魏晋 唐 宋 元 明 清 民国 婚服",
  "캠퍼스 세일러복 유니폼 블레이저 체크 스트라이프 넥타이 니삭스 봄여름 민소매 오프숄더 비키니 가을겨울 잠옷 오피스룩 파티룩 백리스 기모노 바디수트 유카타 메이드 수영복 타이츠 스포츠 코스튬 판타지 갑옷 홈웨어 축제 무대의상 로리타 허리장식 밀리터리_SF 상나라 남성복 한나라 여성복 위진시대 당나라 송나라 원나라 명나라 청나라 중화민국 혼례복",
);
map(
  "日韩日常 都市职场 法式复古 礼服派对 学院制服 国风雅韵 街头潮酷 运动休闲 甜美哥特 幻想立绘 甜美少女 春季穿搭 夏季穿搭 秋季穿搭 冬季穿搭 派对・礼服 中国历代 短发 中发 中长发 长发 正面 俯视 仰视 侧面 斜侧 站姿 坐姿 跪立 侧坐・女孩坐 趴卧 蹲姿 前倾 后仰・挺背 扭身 可爱系",
  "한일_데일리룩 도시_오피스룩 프렌치_빈티지 파티_드레스 캠퍼스룩 중국_전통복 스트리트웨어 애슬레저 고딕 판타지 러블리 봄 여름 가을 겨울 파티_드레스 중국_시대복 숏컷 중단발 세미롱 긴머리 정면 하이앵글 로우앵글 측면 사선 서기 앉기 무릎꿇기 옆으로_앉기 눕기 쪼그려_앉기 앞으로_숙이기 뒤로_기대기 몸통_비틀기 귀여운_손동작",
);
const hair =
  "기본형|시스루뱅 숏컷|젖은 질감의 단발|미니 울프컷|블랙 나선형 펌 단발|밀크티 단발|하이라이트 숏컷|긴 앞머리 머시룸컷|자연스러운 웨이브 미니 단발|처피뱅 미니 단발|얼굴선을 감싸는 레이어드 단발|다크브라운 시스루뱅 단발|라벤더 그레이 C컬 단발|앞머리 없는 일자 단발|블랙 비대칭 단발|짙은 외뻗침 단발|귀 뒤로 넘긴 숏컷|사이드뱅 태슬컷|투웨이뱅 C컬 단발|이너 컬러 단발|풍성한 히피펌|풀뱅 생머리|밀크티 애쉬 베이지|한국식 허쉬컷|헤이즐넛 버터플라이컷|버건디 레이어드컷|울프컷 웨이브|자연스러운 고데기 웨이브|베이지 레이어드 C컬|민트 베이지 롱보브|일자 외뻗침 단발|밤색 비대칭 단발|앞머리 없는 윤기 나는 단발|발레아주 레이어드컷|애쉬 베이지 쇄골 단발|투웨이뱅 레이어드컷|투명한 색감의 S컬|라벤더 그레이지 하이 레이어드컷|시스루뱅 샤기컷|한국식 나선형 웨이브|체리레드 울프컷|앞머리 있는 짙은 생머리|자연스러운 웨이브|밀크티 베이지 레이어드컷|윤기 나는 흑발 레이어드컷|금발 끝염색 하이 레이어드컷|그레이지 허쉬컷|민트 베이지 시스루뱅 버터플라이컷|젤리피시 울프컷|초콜릿 브라운 레이어드 C컬|사선 앞머리 에어펌".split(
    "|",
  );
[...new Set(people.map((x) => x.发型名称))].forEach(
  (key, i) => (dict[key] = hair[i]),
);
const full =
  "한쪽 무릎을 세우고 뒤로 기대 앉기|한 손으로 버티고 두 다리를 앞으로 비스듬히 뻗기|양손을 뒤에 짚고 가슴 펴기|무릎을 세워 왼쪽으로 기울이기|한쪽 무릎을 세우고 머리에 손 얹기|다리를 비스듬히 뻗고 허리에 손 얹기|양 팔꿈치로 기대기|무릎을 세우고 양손을 머리 뒤로|오른쪽 팔꿈치에 기대기|발목에 손 얹기|양손을 머리 뒤로 올리고 등 젖히기|한쪽 무릎을 세우고 턱 괴기|뒤로 기대며 양발 들기|한쪽 무릎을 세우고 발목 잡기|한 발에 체중을 싣고 허리에 손 얹기|양손으로 머리 넘기기|어깨 너머로 돌아보기|양손을 허리에 얹기|양팔을 머리 위로 뻗기|한 손을 머리 뒤에 대기|한 손은 목에 다른 손은 허벅지에 얹기|양팔을 뒤로 하고 가슴 펴기||한쪽 다리를 뒤로 들기|다리를 벌리고 양손을 허리에 얹기|한 팔을 들고 골반을 옆으로 기울이기|양손을 목 뒤에 대기||머리카락을 날리며 서기|까치발로 양팔을 V자로 들기|양손을 허벅지에 얹기|양손을 머리 뒤에 대기|한쪽 무릎을 꿇고 무릎에 손 얹기|상체를 뒤로 젖히기|양팔 들어 올리기|한 손은 머리에 다른 손은 허리에|한쪽 무릎을 꿇고 올려다보기|옆으로 기울여 바닥 짚기|허리에 양손을 얹고 등 젖히기|골반을 기울이며 한 팔 들기|양손을 허벅지에 얹기|양손으로 앞쪽 바닥 짚기|양손을 머리 뒤로|양손으로 뒤쪽 바닥 짚기|다리를 오른쪽으로 모으기|뺨에 손 대기|한 팔 들기|목에 손 얹기|바로 누워 팔을 머리 위로 뻗기|옆으로 누워 머리 괴기|엎드려 다리 들기|바로 누워 무릎 하나 세우기||옆으로 누워 허리를 굽히기||바로 누워 양다리 수직으로 들기|옆으로 누워 한 팔을 머리 위로|엎드려 팔에 머리 기대기|바로 누워 등을 아치형으로 들기||무릎에 양손 얹기|한 손으로 바닥 짚기|손으로 머리 괴기|머리에 손 얹기|발끝으로 앉아 양손으로 바닥 짚기|뒤돌아보기|양손으로 무릎 짚기|정강이에 손 대기|한 손을 허리에 얹고 올려다보기|허벅지에 손을 대고 엉덩이 뒤로|양팔을 자연스럽게 늘어뜨리기|한 다리를 뒤로 들기|선 채로 등 젖히기|무릎 꿇고 양손을 뒤에 짚고 등 젖히기|팔을 들고 몸을 활처럼 젖히기||서서 양팔 벌리기|무릎 꿇고 뒤돌아보기|앉아서 상체 비틀기".split(
    "|",
  );
const upper =
  "가슴 앞 양손 하트|머리 위 팔 하트|볼 옆 손가락 하트|턱 아래 양손 브이|손등을 보이는 브이|볼에 주먹 대기|토끼 귀|고양이 앞발|양손으로 어흥|입술 앞에 검지 대기|고개를 기울이고 한쪽 눈 가리기|손키스|양손으로 꽃받침|검지로 볼 찌르기|긴 소매로 입 가리기|양 손바닥을 모아 부탁하기|자신을 감싸 안기|손가락으로 프레임 만들기|머리를 귀 뒤로 넘기기|두 손으로 얼굴 감싸기|거수경례|카메라 가리키기|입을 가리고 하품하며 기지개|한 손 하트와 가슴 위에 다른 손|손가락 사이로 바라보기".split(
    "|",
  );
const rows = [];
function add(x, type, ko, en, extra = {}) {
  if (!ko || !en || /undefined|\p{Script=Han}/u.test(ko + en))
    throw Error(x.id + " " + ko + " " + en);
  const url = (s) => new URL(s, "https://ai-pose-gallery.anhao.app/").href;
  rows.push({
    id: x.id,
    type,
    ko,
    en,
    thumb: url(x.缩略图),
    url: url(x.原图),
    ...extra,
  });
}
for (const x of people)
  add(
    x,
    "face",
    dict[x.发长] + " · " + dict[x.发型名称],
    terms[x.发长] + " · " + terms[x.发型名称],
  );
for (const x of [...looks, ...gia, ...anime, ...history]) {
  if (
    /内衣|性感|泳装|睡衣/.test(x.分类) ||
    x.标签.some((t) => /比基尼|文胸|内裤|泳衣/.test(t))
  )
    continue;
  add(
    x,
    "look",
    [...new Set([x.分类, ...x.标签])]
      .map((t) => dict[t] ?? "undefined")
      .join(" "),
    costumes[x.id],
  );
}
for (const x of poses) {
  const [family, n] = x.id.split("_P"),
    i = Number(n.split("_")[0]) - 1;
  const label =
    family === "full_single"
      ? full[i]
      : family === "upper80v2"
        ? upper[i]
        : null;
  if (!label) continue;
  const group = x.id.slice(0, x.id.lastIndexOf("_"));
  add(
    x,
    "pose",
    dict[x.分类] + " · " + label + " · " + dict[x.角度],
    actions[group] + " · " + terms[x.角度],
    { group },
  );
}
for (const x of cards) {
  if (/纯欲|泳装|少女|学院/.test(x.分类)) continue;
  const c = characters[x.id];
  add(
    x,
    "card",
    dict[x.分类] + " · " + x.年龄 + "세 · " + x.身高 + " · " + x.id.slice(5),
    c.name + " · " + c.title,
  );
}
if (new Set(rows.map((x) => x.id)).size !== rows.length)
  throw Error("Duplicate ID");
await writeFile("public/catalog.json", JSON.stringify(rows));
console.log(
  rows.reduce(
    (counts, x) => ({ ...counts, [x.type]: (counts[x.type] || 0) + 1 }),
    {},
  ),
);
