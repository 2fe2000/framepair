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
  [
    "휴대폰 일상 스냅",
    "Everyday phone photo",
    "친구가 자기 자리에서 대화 도중 휴대폰 기본 1배 카메라로 바로 찍은 생활 사진. 촬영자가 앉거나 선 실제 높이와 거리에서 눈앞의 장면을 담는다. 얼굴에만 빛을 더하지 않고 그 자리에 있는 조명 그대로, 밝은 쪽은 조금 날아가도 좋다. 배경의 생활 물건과 공간 구조가 알아보일 정도로 초점이 깊다. 움직인 부분에만 약한 흔들림이 남고 얼굴의 좌우 차이와 피부의 색 변화가 보인다. 인물 모드, 미용 보정, 영화식 색보정은 끈다.",
    "A friend takes a quick picture mid-conversation on the phone’s standard 1× camera. Shoot from where the friend is actually sitting or standing. Use available light without filling the face separately, allowing slight clipping on the bright side. Keep ordinary objects and the layout of the space legible in deep focus. Only moving parts may blur slightly. Retain facial asymmetry and local skin tone variation. Turn off portrait mode, beauty filters and cinematic grading.",
  ],
  [
    "야간 거리 스냅",
    "Street at night",
    "일행이 걷다가 바로 옆에서 휴대폰 1배 카메라로 급히 찍은 야간 사진. 화면 가장자리에 주변 물건이 일부 걸리고 수평은 살짝 기운다. 흰 형광등과 가로등의 다른 색온도가 섞이고 어두운 부분에 휴대폰 특유의 뭉개짐이 조금 남는다. 주변 가게나 가로등이 비추는 부분만 밝아지고 빛이 닿지 않는 쪽은 어둡게 남는다. 인물 뒤로 보도와 건물의 거리가 읽히며 움직인 옷자락 끝에만 작은 잔상이 남는다. 피부를 밝히는 조명이나 빛 번짐 효과는 더하지 않는다.",
    "Quick handheld 1× phone snapshot at night from right beside the subject. An everyday object intrudes at the edge, the horizon is slightly off. White fluorescent light mixes with streetlight, leaving a little phone noise reduction in dark patches. Let shop windows or street lamps illuminate only nearby surfaces. Keep the far side in shadow. Preserve the receding pavement and buildings behind the subject, with slight motion only at a moving hem. No extra face light or added glow.",
  ],
  [
    "실내 직광 플래시",
    "Indoor direct flash",
    "작은 카메라의 내장 플래시로 가까이에서 찍은 실내 사진. 카메라 가까이 있는 물체가 가장 밝고 뒤로 갈수록 빛이 빠르게 줄어든다. 가까운 벽이 있다면 한쪽에 윤곽 그림자가 맺힌다. 피부의 부분적인 반사와 실내등 색을 살리고 얼굴을 매끈하게 보정하지 않는다.",
    "A close indoor snapshot with a compact camera’s direct on-camera flash. Objects nearest the lens catch the strongest light, falling off quickly with distance. A nearby wall, if present, catches an offset shadow. Keep local skin reflections and the room light’s color, without smoothing the face.",
  ],
  [
    "아이돌 현장 사진",
    "Idol press photo",
    "공연 현장에서 85mm 렌즈로 촬영한 보정 전 사진. 얼굴 옆을 스치는 빛과 약한 반사광을 사용하고 머리카락에 닿는 역광은 현장 광원의 색을 따른다. 메이크업 아래 코와 안쪽 볼의 불규칙한 모공, 한결 매끈한 바깥 볼, 턱선의 솜털, 눈 밑 잔주름과 입술 결을 촬영 거리에서 보이는 만큼만 남긴다. 얼굴 전체에 같은 입자나 광택을 입히지 않는다. 피부 보정, 눈 확대, 과도한 선명화는 제외한다.",
    "Unretouched 85 mm music press photograph. Use grazing side light, soft bounce and a hair light motivated by the venue. At the visible scale, retain irregular pores around the nose and inner cheeks beneath makeup, smoother outer cheeks, fine vellus hairs on the jaw, lower lid creases and lip lines. Avoid uniform grain, blanket shine, skin smoothing, enlarged eyes and oversharpening.",
  ],
];
export const scenes = [
  [
    6,
    "분식집",
    "Lunch",
    "서울 동네 분식집에서 늦은 점심을 먹는 34세 한국인 여성. 감색 면 셔츠에 짧은 층진 머리. 맞은편 친구가 한 말에 웃음이 터져 김밥을 집으려던 젓가락이 잠깐 멎는다. 스테인리스 물컵과 반쯤 남은 단무지 접시가 놓여 있다.",
    "A 34-year-old Korean woman with short layered hair and a navy cotton shirt is having a late lunch at a neighborhood snack bar in Seoul. Something her friend across the table says makes her laugh, chopsticks pausing over the gimbap. A stainless steel cup and a half-finished dish of pickled radish sit on the table.",
  ],
  [
    7,
    "막차",
    "Last bus",
    "밤 11시 서울 시내버스 정류장. 플라스틱 벤치와 노선도, 뒤편 편의점 불빛이 보인다. 퇴근하는 40대 남성이 접은 우산을 기둥에 기대고 버스가 오는 쪽으로 몸을 내민다. 젖은 바닥에 버스 전조등이 짧게 비친다.",
    "11 pm at a Seoul city bus stop with a plastic bench, route map and a convenience store lit behind it. A commuter in his forties rests a folded umbrella against the post and leans out to check for the bus. Its headlights leave short reflections on wet pavement.",
  ],
  [
    8,
    "생일",
    "Birthday",
    "작은 서울 원룸에서 서른 번째 생일을 맞은 여성이 손끝에 묻은 케이크 크림을 보고 웃는다. 식탁 끝에 구겨진 포장지와 접시가 걸쳐 보인다.",
    "In a small Seoul studio apartment, a woman celebrating her thirtieth birthday laughs at a dab of frosting on her fingertip. Crumpled wrapping paper and plates are partly visible at the edge of the table.",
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
export const expressions = [
  ["참고 사진 그대로", "As pictured", "", ""],
  [
    "옆을 보며 살짝 미소",
    "Side glance",
    "고개를 살짝 숙이고 옆을 보며 한쪽 입꼬리만 가볍게 올린다.",
    "Lower the chin a little, glance to the side and lift one corner of the mouth slightly.",
  ],
  [
    "눈웃음",
    "Smiling eyes",
    "눈꼬리에 잔주름이 살짝 잡히고 볼이 올라가도록 자연스럽게 웃는다.",
    "Smile with gently lifted cheeks and faint creases at the outer corners of the eyes.",
  ],
  [
    "입을 다문 미소",
    "Closed-lip smile",
    "입술에 힘을 빼고 다문 채 은은하게 미소 짓는다.",
    "Relax the lips into a subtle closed-lip smile.",
  ],
  [
    "웃음이 터진 순간",
    "Candid laugh",
    "웃음이 막 터진 순간처럼 눈이 살짝 접히고 윗니가 보이게 한다.",
    "Capture the start of a spontaneous laugh with the upper teeth visible and eyes slightly narrowed.",
  ],
  [
    "차분한 정면",
    "Calm gaze",
    "턱과 입가에 힘을 빼고 정면을 차분하게 응시한다.",
    "Relax the jaw and mouth and look calmly into the lens.",
  ],
  [
    "생각에 잠긴 표정",
    "Thoughtful",
    "시선을 조금 아래로 내리고 눈썹과 입가의 힘을 풀어 생각에 잠긴 느낌을 준다.",
    "Gaze slightly down with relaxed brows and lips, lost in thought.",
  ],
  [
    "자신감 있는 눈빛",
    "Confident",
    "턱을 살짝 들고 눈을 또렷하게 뜬 채 카메라를 응시한다.",
    "Raise the chin slightly and hold clear, confident eye contact.",
  ],
  [
    "놀란 순간",
    "Surprised",
    "눈썹이 살짝 올라가고 입술이 벌어지는 짧은 놀람을 담는다.",
    "Catch a moment of surprise with slightly raised brows and parted lips.",
  ],
];
export function compose(
  refs,
  lang,
  style = 6,
  brief = "",
  six = false,
  layout = "single",
  expression = 0,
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
    (!refs.length && !brief.trim()) ||
    new Set(refs.map((r) => r.type)).size !== refs.length ||
    refs.some((r) => !types.includes(r.type)) ||
    (refs.some((r) => r.type === "face") && refs.some((r) => r.type === "card"))
  )
    throw Error("Invalid recipe");
  if (!Number.isInteger(expression) || !expressions[expression])
    throw Error("Invalid expression");
  const direction = [
    styles[style][n + 2],
    expression
      ? (ko
          ? "표정과 시선은 다음 지시를 우선한다. "
          : "For expression and gaze, prioritize this direction. ") +
        expressions[expression][n + 2]
      : "",
  ]
    .filter(Boolean)
    .join("\n");
  const castingSource = refs.length
    ? ko
      ? "참고 이미지는 배색과 분위기에만 사용한다."
      : "Use references for color and mood only."
    : "";
  if (layout === "cast")
    return [
      [
        ko
          ? "한 장의 사진을 같은 크기의 2열 2행으로 나눈다. 각 칸에 서로 다른 가상의 성인 한 명씩, 총 네 명을 담는다. 네 얼굴의 나이, 윤곽, 머리 모양을 뚜렷하게 구별한다. 각 칸 중앙에 머리 전체와 어깨가 보이도록 하고 글자와 여백은 제외한다."
          : "One contact sheet with 2 columns and 2 rows. Exactly four different fictional adults, one per equal cell. Vary ages, bone structure and hairstyles. Center a complete head and shoulders in each cell, edge to edge, no lettering.",
        castingSource,
        brief.trim(),
        direction,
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
  if (refs.some((r) => r.idol))
    roles.face = ko
      ? "가상 인물의 눈매와 눈 간격, 얼굴 윤곽, 헤어스타일과 자연스러운 피부 결을 유지한다. 배경과 옷은 새 장면과 의상 지시를 따른다"
      : "Keep the fictional subject’s eye shape and spacing, facial contours, hair and natural skin texture. Follow the new scene and outfit directions for surroundings and clothing";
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
  if (style >= 6 && refs.some((r) => r.credit))
    roles.card = ko
      ? "사진에서 표정과 몸의 방향만 참고한다. 신원을 복제하지 않고 가상의 성인으로 구성한다. 빛과 배경은 새 장면을 따른다." +
        (change ? " 옷은 별도 의상으로 교체한다" : "")
      : "Use only expression and body orientation. Create a fictional adult without copying the person's likeness. Relight for the new setting." +
        (change ? " Replace clothes with the separate outfit" : "");
  const figure = refs.find(
    (r) => r.idol && ["full", "three"].includes(r.frame),
  );
  if (figure)
    roles.face += ko
      ? ". 어깨와 허리의 비율과 자연스러운 체형을 유지한다. 별도 포즈나 구도 지시가 없으면 얼굴과 " +
        (figure.frame === "full" ? "발끝까지 전신" : "허벅지까지의 실루엣") +
        "이 함께 보이게 한다"
      : ". Preserve natural body proportions and shoulder to waist ratio. Unless a pose or framing is specified, show the face and " +
        (figure.frame === "full"
          ? "the entire figure down to the shoes"
          : "the silhouette through mid-thigh");
  const pair = refs.some((r) => r.pair);
  const base = [
    !refs.length
      ? ko
        ? "등장인물은 가상의 성인이다."
        : "All subjects are fictional adults."
      : grid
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
    refs.some((r) => r.idol) && style !== 3 && style !== 9
      ? ko
        ? "가까운 거리에서만 코 주변의 미세한 모공, 볼의 자연스러운 색 변화와 눈 밑 잔주름이 보이게 한다. 피부를 매끈하게 덮거나 균일한 입자를 덧씌우지 않는다."
        : "Only at close range, resolve fine pores near the nose, uneven cheek tones and lower lid folds. Avoid skin smoothing and artificial uniform grain."
      : "",
    brief.trim(),
    direction,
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
  womenStage: ["여성 무대 의상", "Women’s stagewear"],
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
        : collection === "womenStage"
          ? !!row.womenStage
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
