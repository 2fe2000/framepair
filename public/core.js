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
  [
    "현장 스냅",
    "Documentary",
    "현장에서 찍은 자연스러운 사진. 주변광의 방향을 따라 눈에 작은 반사광과 턱 아래 그림자를 만들고, 잔머리와 미세한 피부 결, 옷의 눌린 자국을 살린다. 피부 보정과 과도한 선명화는 피한다.",
    "Candid location photograph. Match small catchlights and chin shadows to available light. Retain flyaway hairs, subtle pores and fabric compression. Avoid beauty filters and oversharpening.",
  ],
  [
    "영화 스틸",
    "Cinema still",
    "실제 공간의 창이나 조명에서 오는 주광, 부드럽게 어두워지는 피부의 명암과 은은한 반사광. 눈에 초점을 맞추고 배경의 깊이와 광원의 색 차이를 유지한다.",
    "Live-action film still, key light motivated by a visible window or practical lamp, gentle skin shadow falloff and bounced fill. Focus on eyes, preserving environmental depth and differences in light color.",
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
  ["어깨 너머로 바라보는 구도.", "Over-the-shoulder framing."],
  ["낮은 시점에서 올려다본 전신.", "Low-angle full-length view."],
  ["높은 시점에서 내려다본 반신.", "High-angle waist-up portrait."],
];
export function compose(
  refs,
  lang,
  style = 0,
  brief = "",
  six = false,
  layout = "single",
) {
  const grid = layout !== "single";
  if (
    !["single", "2x2", "3x2", "3x3", "cast"].includes(layout) ||
    (grid && six)
  )
    throw Error("Invalid layout");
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
  if (layout === "cast")
    return [
      [
        ko
          ? "한 장의 사진을 같은 크기의 2열 2행으로 나눈다. 각 칸에 서로 다른 가상의 성인 한 명씩, 총 네 명을 담는다. 네 얼굴의 나이, 윤곽, 머리 모양을 뚜렷하게 구별한다. 참고 이미지는 배색과 분위기에만 사용한다. 각 칸 중앙에 머리 전체와 어깨가 보이도록 하고 글자와 여백은 제외한다."
          : "One contact sheet with 2 columns and 2 rows. Exactly four different fictional adults, one per equal cell. Vary ages, bone structure and hairstyles. Use references for color and mood only. Center a complete head and shoulders in each cell, edge to edge, no lettering.",
        styles[style][n + 2],
        brief.trim(),
      ]
        .filter(Boolean)
        .join("\n"),
    ];
  const change = refs.some((r) => r.type === "look");
  const roles = ko
    ? {
        face: "얼굴 비율과 이목구비, 헤어스타일만 유지한다",
        look: "의상의 색과 소재, 재단, 액세서리만 적용한다",
        pose: "관절 위치와 시선, 카메라 각도만 따른다. 마네킹의 재질은 무시한다",
        card:
          "한 인물의 얼굴과 머리, 체형을 유지하고 " +
          (change
            ? "옷은 별도 의상으로 교체한다"
            : "장면 지시에 의상 변경이 없으면 기존 의상을 유지한다"),
      }
    : {
        face: "Preserve only facial proportions, features and hairstyle",
        look: "Use only the garment colors, fabrics, cut and accessories",
        pose: "Match only joint positions, gaze and camera angle. Ignore the mannequin material",
        card:
          "Keep one character’s face, hair and build. " +
          (change
            ? "Replace clothing with the separate outfit"
            : "Keep the original outfit unless the scene specifies a wardrobe change"),
      };
  if (grid)
    roles.pose = ko
      ? "관절 위치와 시선만 참고하고 카메라 위치는 칸별 지시를 따른다. 마네킹 재질은 제외한다"
      : "Use joint positions and gaze only. Follow each panel’s camera direction. Ignore mannequin material";
  if (refs.some((r) => r.credit))
    roles.card = ko
      ? "실제 사진의 빛 방향, 표정과 구도만 참고한다. 얼굴과 신원은 재현하지 않고 새로운 가상 성인을 만든다. " +
        (change ? "의상은 별도 의상으로 교체한다" : "장면에 맞는 의상을 입힌다")
      : "Use only the photograph’s lighting, expression and framing. Invent a new fictional adult without copying the person’s likeness. " +
        (change
          ? "Replace the clothing with the outfit reference"
          : "Choose clothing for the scene");
  const pair = refs.some((r) => r.pair);
  const base = [
    grid
      ? ko
        ? "각 칸에 성인 " +
          (pair
            ? "두 명을 같은 상대 위치로 배치하고 첫 번째 인물에게만 얼굴과 의상을 적용한다."
            : "한 명을 배치한다.")
        : "In each cell depict " +
          (pair
            ? "two adults in the same relative positions. Apply identity and outfit only to the first."
            : "one adult.")
      : pair
        ? ko
          ? "성인 두 명을 한 장면에 담고 얼굴과 의상 참고는 첫 번째 인물에게만 적용한다. 두 사람의 자세와 상대 위치를 유지한다."
          : "Depict two adults in one scene. Apply identity and outfit references only to the first subject. Preserve both poses and relative positions."
        : ko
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
    refs.some((r) => r.id.endsWith(":depth"))
      ? ko
        ? "깊이 지도의 명암은 거리 정보로만 해석하고 자연스러운 색상으로 표현한다."
        : "Interpret depth values as distance only and render in natural colors."
      : "",
    refs.some((r) => r.groupName)
      ? ko
        ? "참고 의상의 겹침 순서와 자락 길이, 단추와 장식의 수와 위치를 유지한다. 별도 요청이 없으면 참고 사진에 없는 가방, 모자, 장신구를 추가하지 않는다."
        : "Match the layer order, hem lengths, button count and trim placement. Unless requested, add no bags, hats or jewelry absent from the outfit reference."
      : "",
    styles[style][n + 2],
    brief.trim(),
    grid
      ? ko
        ? "모든 칸에서 같은 인물의 눈 간격, 턱선, 나이, 가르마, 옷과 광원 방향을 유지한다. 구도별로 카메라 위치만 바꾸고 글자, 테두리, 워터마크를 넣지 않는다."
        : "Keep the same identities, eye spacing, jawline, age, hair part, clothes and light direction in every cell. Vary only the camera framing. No captions, borders or watermarks."
      : ko
        ? "자연스러운 손과 관절, 일관된 광원과 그림자를 유지한다. 분할 화면, 설정표, 글자, 워터마크는 제외한다."
        : "Keep hands and joints anatomically plausible and shadows consistent. Exclude grids, turnaround sheets, text and watermarks.",
  ]
    .filter(Boolean)
    .join("\n");
  if (grid) {
    const [cols, rows] = layout.split("x").map(Number);
    const header = ko
      ? `한 장의 이미지에 동일한 크기로 ${cols}열 ${rows}행, 정확히 ${cols * rows}컷을 빈틈없이 배치한다. 왼쪽 위부터 행 순서로 촬영한다.`
      : `One contact sheet, exactly ${cols} columns and ${rows} rows, ${cols * rows} equal edge-to-edge panels. Read left to right, top to bottom.`;
    return [
      [
        header,
        base,
        ...frames.slice(0, cols * rows).map((f, i) => `${i + 1}. ${f[n]}`),
      ].join("\n"),
    ];
  }
  return (six ? frames.slice(0, 6) : [["", ""]]).map((f) =>
    [base, f[n]].filter(Boolean).join("\n"),
  );
}
export const collections = {
  all: ["전체", "All"],
  korea: ["한국 컬렉션", "Korea"],
  drama: ["K드라마", "K-drama"],
  pop: ["K팝", "K-pop"],
  hanbok: ["한복", "Hanbok"],
  street: ["서울 패션", "Seoul style"],
  work: ["직업복", "Workwear"],
};
export function matchesCollection(row, collection, era) {
  return (
    (collection === "all" ||
      (collection === "korea"
        ? !!row.groupName
        : row.groupName === collection)) &&
    (!era || row.era === era)
  );
}
const synonyms = [
  ["케이팝", "kpop", "k-pop", "k팝"],
  ["kdrama", "드라마", "k-drama", "k드라마"],
  ["직업", "직업복", "workwear"],
  ["한복", "hanbok"],
  ["서울", "seoul"],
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
    const hay = [
      x.id,
      x.en,
      x.ko,
      ...(collections[x.groupName] || []),
      x.era,
      x.tags,
    ]
      .join(" ")
      .toLowerCase();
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
  ][style >= 4 ? 0 : style];
  const choose = (re) => {
    let a = rows.filter((x) => re.test(x.id) && !/_low$/.test(x.id));
    if (!a.length)
      a = rows.filter((x) =>
        re === pools[0]
          ? x.id.startsWith("FP-")
          : x.id.startsWith("shisei-P") && !x.adult,
      );
    if (!a.length) throw Error("Missing references");
    return a[Math.floor(random() * a.length)];
  };
  return { look: choose(pools[0]), pose: choose(pools[1]) };
}

export function variants(row) {
  return [
    row,
    ...[
      ...(row.views || []),
      ...(row.clay ? [{ ...row.clay, ko: "입체 모형", en: "Clay" }] : []),
      ...(row.depth
        ? [{ ...row.depth, ko: "깊이 지도", en: "Depth map" }]
        : []),
    ].map((v) => ({
      ...row,
      ...v,
      ko: row.ko + " · " + v.ko,
      en: row.en + " · " + v.en,
      base: row.id,
    })),
  ];
}
export function resolveRef(rows, id) {
  const row = rows.find((r) => r.id === id.split(":")[0]);
  return row && variants(row).find((x) => x.id === id);
}
