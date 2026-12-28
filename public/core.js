export const types = ["face", "look", "pose", "card"];
export const styles = [
  [
    "자연광 인물 사진",
    "Daylight portrait",
    "부드러운 측면 창빛과 반사광, 자연스러운 피부 결, 50mm 렌즈의 사실적인 원근감.",
    "Soft side light from a window, gentle bounce fill, natural skin texture and realistic 50 mm perspective.",
  ],
  [
    "패션 화보",
    "Fashion editorial",
    "정돈된 배경, 넓은 소프트박스 조명, 또렷한 직물과 절제된 색감의 패션 화보.",
    "Fashion editorial with a clean backdrop, large softbox, crisp fabric detail and restrained colors.",
  ],
  [
    "필름 사진",
    "Analog film",
    "따뜻한 역광, 부드러운 하이라이트와 섬세한 필름 입자, 35mm 필름 사진.",
    "Warm backlight, soft highlight roll-off and delicate grain on 35 mm film.",
  ],
  [
    "일러스트",
    "Illustration",
    "정교한 선과 두 단계의 셀 음영, 일관된 색상으로 그린 일러스트.",
    "A precise ink illustration with two-tone cel shading and a consistent palette.",
  ],
];
const frames = [
  [
    "인물을 중앙에 두고 포즈 전체가 보이게 구성한다.",
    "Center the subject and include the entire pose.",
  ],
  [
    "인물을 왼쪽 3분할선에 배치하고 오른쪽에 여백을 둔다.",
    "Place the subject on the left third with space on the right.",
  ],
  [
    "오른쪽 3분할선에 인물을 배치하고 흐린 전경으로 깊이를 준다.",
    "Place the subject on the right third with a softly blurred foreground.",
  ],
  [
    "표정과 눈빛이 중심이 되는 얼굴 클로즈업.",
    "Tight facial close-up emphasizing expression and eyes.",
  ],
  [
    "상반신과 옷의 질감이 드러나는 미디엄 숏.",
    "Medium shot showing the upper body and fabric texture.",
  ],
  [
    "주변 공간과 인물의 관계가 보이도록 넓게 잡는다.",
    "Wide environmental composition showing the subject in context.",
  ],
];
export function compose(refs, lang, style = 0, brief = "", six = false) {
  const ko = lang === "ko",
    n = ko ? 0 : 1;
  if (
    !["ko", "en"].includes(lang) ||
    !styles[style] ||
    !refs.length ||
    new Set(refs.map((r) => r.type)).size !== refs.length ||
    refs.some((r) => !types.includes(r.type)) ||
    (refs.some((r) => r.type === "face") && refs.some((r) => r.type === "card"))
  )
    throw Error("Invalid recipe");
  const change = refs.some((r) => r.type === "look");
  const roles = ko
    ? {
        face: "얼굴 비율과 이목구비, 헤어스타일만 유지한다",
        look: "의상의 색과 소재, 재단, 액세서리만 적용한다",
        pose: "관절 위치와 시선, 카메라 각도만 따른다. 마네킹의 재질은 무시한다",
        card:
          "한 인물의 얼굴과 머리, 체형을 유지하고 " +
          (change ? "옷은 별도 의상으로 교체한다" : "기존 의상을 유지한다"),
      }
    : {
        face: "Preserve only facial proportions, features and hairstyle",
        look: "Use only the garment colors, fabrics, cut and accessories",
        pose: "Match only joint positions, gaze and camera angle. Ignore the mannequin material",
        card:
          "Keep one character’s face, hair and build. " +
          (change
            ? "Replace clothing with the separate outfit"
            : "Retain the original outfit"),
      };
  const base = [
    ko
      ? "성인 한 명을 한 장면에 담는다. 각 참고 이미지에서 지정된 요소만 반영한다."
      : "Depict one adult in a single scene. Use each reference only for its assigned role.",
    ...refs.map(
      (r, i) =>
        (ko ? "참고 이미지 " : "Reference ") +
        (i + 1) +
        " (" +
        r[lang] +
        ") — " +
        roles[r.type] +
        ".",
    ),
    styles[style][n + 2],
    brief.trim(),
    ko
      ? "자연스러운 손과 관절, 일관된 광원과 그림자를 유지한다. 분할 화면, 설정표, 글자, 워터마크는 제외한다."
      : "Keep hands and joints anatomically plausible and shadows consistent. Exclude grids, turnaround sheets, text and watermarks.",
  ]
    .filter(Boolean)
    .join("\n");
  return (six ? frames : [["", ""]]).map((f) =>
    [base, f[n]].filter(Boolean).join("\n"),
  );
}
const synonyms = [
  ["검정", "검은색", "검은", "블랙"],
  ["흰색", "흰", "화이트"],
  ["치마", "스커트"],
  ["재킷", "자켓"],
  ["측면", "옆모습"],
  ["단발", "보브"],
  ["금발", "블론드"],
  ["원피스", "드레스"],
  ["서있는", "서기"],
  ["앉은", "앉기"],
];
export function search(rows, type, q) {
  const tokens = q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((t) => synonyms.find((s) => s.includes(t)) || [t]);
  return rows.filter((x) => {
    if (x.type !== type) return false;
    const hay = [x.id, x.en, x.ko].join(" ").toLowerCase();
    return tokens.every((options) => options.some((t) => hay.includes(t)));
  });
}

// Match by stable IDs so switching languages never changes the recipe.
export function suggest(rows, style, random = Math.random) {
  const pools = [
    [/^SPR-|^SUM-/, /^full_single_P0(15|16|17|29)_/],
    [/^AUT-|^WIN-/, /^full_single_P0(18|20|25|77)_/],
    [/^AUT-|^SPR-/, /^full_single_P0(01|05|12|45)_/],
    [/^gia-anime-SPR-/, /^upper80v2_P0(01|02|03|04|19)_/],
  ][style];
  const choose = (re) => {
    const a = rows.filter((x) => re.test(x.id) && !/_low$/.test(x.id));
    if (!a.length) throw Error("Missing references");
    return a[Math.floor(random() * a.length)];
  };
  return { look: choose(pools[0]), pose: choose(pools[1]) };
}
