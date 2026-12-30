import { photographs } from "./photography.js";
import {
  collections,
  expressions,
  matchesCollection,
  variants,
  types,
  compose,
  styles,
  scenes,
  search,
  suggest,
} from "./core.js";
const $ = (id) => document.getElementById(id);
let ui = localStorage.ui || (navigator.language.startsWith("ko") ? "ko" : "en");
let collection = "all",
  era = "";
let artistGroup = "",
  artistName = "",
  photoYear = "",
  theme = "",
  savedOnly = false;
const saved = new Set(JSON.parse(localStorage.framepairSaved || "[]"));
let type = "face",
  limit = 24,
  chosen = {},
  shot = 0,
  prompts = [],
  busy = false;
const t = (ko, en) => (ui === "ko" ? ko : en);
const labels = () =>
  t(
    ["인물", "의상", "포즈", "캐릭터"],
    ["Portrait", "Outfit", "Pose", "Character"],
  );
const name = (k) => labels()[["face", "look", "pose", "card"].indexOf(k)];
const refs = () =>
  [chosen.face || chosen.card, chosen.look, chosen.pose].filter(Boolean);
const button = (text, fn, active = false) => {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = fn;
  b.classList.toggle("active", active);
  return b;
};
const img = (x) => {
  const el = new Image();
  el.alt = x[ui];
  el.loading = "lazy";
  el.referrerPolicy = "no-referrer";
  el.onerror = () => {
    if (el.src !== new URL(x.url, location.href).href) {
      el.src = x.url;
      return;
    }
    const notice = document.createElement("span");
    notice.className = "missingPhoto";
    notice.textContent = t(
      "이미지를 불러오지 못했습니다. 선택 후 출처를 확인하세요.",
      "Image unavailable. Select to see the source.",
    );
    el.replaceWith(notice);
  };
  el.src = x.thumb;
  return el;
};
const allRows = await fetch("./catalog.json").then((r) => r.json());
let rows = allRows.filter((x) => !x.adult);
$("adult").onchange = () => {
  if (
    $("adult").checked &&
    !confirm(
      t(
        "성인용 참고 이미지가 포함됩니다. 성인이며 열람을 원하시나요?",
        "Includes mature references. Are you an adult and wish to continue?",
      ),
    )
  )
    $("adult").checked = false;
  rows = allRows.filter((x) => $("adult").checked || !x.adult);
  for (const x of refs())
    if (x.adult && !$("adult").checked) delete chosen[x.type];
  limit = 24;
  gallery();
  studio();
};
const staticSite = document.documentElement.dataset.static === "true";
const offline =
  staticSite || allRows.every((x) => x.url.startsWith("/assets/"));

const { enabled } = staticSite
  ? { enabled: false }
  : await fetch("/status").then((r) => r.json());
$("output").value = localStorage.output || ui;
const briefs = { ko: "", en: "" };
let autoStyle = true;
function pick(x) {
  if (autoStyle && (x.type === "face" || x.type === "card"))
    $("style").value = x.idol ? 9 : 6;
  if (x.type === "face") delete chosen.card;
  if (x.type === "card") delete chosen.face;
  chosen[x.type] = x;
  shot = 0;
  gallery();
  studio();
}
function tab(k) {
  type = k;
  theme = "";
  limit = 24;
  $("query").value = "";
  gallery();
}
function gallery() {
  document
    .querySelector("nav")
    .replaceChildren(
      ...types
        .filter((k) => rows.some((r) => r.type === k))
        .map((k) => button(name(k), () => tab(k), type === k)),
    );
  const isLook = type === "look";
  const isArtists = type === "card" && theme === "artists";
  if (!isArtists) artistGroup = artistName = photoYear = "";
  $("saved").textContent =
    t("저장함", "Saved") +
    " " +
    [...rows, ...archive].filter((x) => saved.has(x.id)).length;
  $("saved").classList.toggle("active", savedOnly);
  $("saved").setAttribute("aria-pressed", savedOnly);
  const themes = new Map(
    rows.filter((r) => r.cast).map((r) => [r.cast.en, r.cast]),
  );
  $("themes").replaceChildren(
    ...(type === "card"
      ? [
          ["", t("실제 촬영", "Photography")],
          ["artists", t("K팝 실사진", "K-pop photos")],
          ["idols", t("가상 아이돌 ↗", "AI idols ↗")],
          ...Array.from(themes, ([id, val]) => [id, val[ui]]),
          ...(offline ? [] : [["legacy", t("외부 카드", "External cards")]]),
        ].map(([key, label]) =>
          button(
            label,
            () => {
              if (key === "idols") {
                tab("face");
                return;
              }
              theme = key;
              $("query").value = "";
              limit = 24;
              gallery();
            },
            theme === key,
          ),
        )
      : []),
  );
  if (type === "face") {
    const options = [
      ["", t("가상 아이돌", "AI idols")],
      ["figure", t("전신 · 반신", "Full & ¾ length")],
      ["detail", t("피부 결 시리즈", "Skin detail")],
      ["artists", t("K팝 실사진 ↗", "K-pop photos ↗")],
    ];
    if (!offline)
      options.push(["external", t("외부 인물", "External portraits")]);
    $("themes").replaceChildren(
      ...options.map(([key, label]) =>
        button(
          label,
          () => {
            if (key === "artists") type = "card";
            theme = key;
            $("query").value = "";
            limit = 24;
            gallery();
          },
          key === theme,
        ),
      ),
    );
  }
  $("collections").replaceChildren(
    ...(isLook
      ? Object.entries(collections).map(([key, labels]) =>
          button(
            t(...labels),
            () => {
              collection = key;
              era = "";
              limit = 24;
              $("query").value = "";
              gallery();
            },
            key === collection,
          ),
        )
      : []),
  );
  $("adult").parentElement.hidden = isArtists;
  $("photoFilters").hidden = $("photoInfo").hidden = !isArtists;
  if (
    isArtists ||
    (savedOnly && type === "card") ||
    [...saved].some((id) => id.startsWith("WM-"))
  )
    loadPhotos();
  if (isArtists) {
    const artists = photoRows();
    if (
      loadState === "ready" &&
      artistName &&
      !artists.some((x) => x.title.en === artistName)
    )
      artistName = "";
    const inGroup = artists.filter(
      (x) => !artistGroup || x.group.en === artistGroup,
    );
    const selected = inGroup.filter(
      (x) => !artistName || x.title.en === artistName,
    );
    optionsFor(
      "band",
      artists.map((x) => [x.group.en, x.group[ui]]),
      t("모든 그룹", "All groups"),
      artistGroup,
    );
    optionsFor(
      "singer",
      inGroup.map((x) => [x.title.en, x.title[ui]]),
      t("모든 아티스트", "All artists"),
      artistName,
    );
    optionsFor(
      "photoYear",
      selected.map((x) => [x.year, x.year]),
      t("모든 연도", "All years"),
      photoYear,
    );
    $("photoInfo").textContent =
      loadState === "loading"
        ? t("사진 목록 불러오는 중…", "Loading photo index…")
        : loadState === "failed"
          ? t(
              "추가 목록을 불러오지 못했습니다. 기본 사진만 표시합니다.",
              "Archive unavailable. Showing bundled photos only.",
            )
          : offline && !staticSite
            ? t(
                "로컬 미리보기 · 전체 목록은 공개판에서 볼 수 있습니다.",
                "Local previews · Visit the public site for the full archive.",
              )
            : t(
                "위키미디어 공용 분류 기준 · 단체 사진 포함 · 사진을 선택하면 출처와 이용 조건이 표시됩니다.",
                "Wikimedia Commons categories include group shots. Select a photo for credits and terms.",
              );
  }
  const looks = isLook
    ? rows.filter((x) => matchesCollection(x, collection, ""))
    : rows;
  if (isLook && ["all", "korea", "womenStage", "pop"].includes(collection))
    looks.sort(
      (a, b) =>
        Number(!!b.fit) - Number(!!a.fit) ||
        (a.stageRank ?? Infinity) - (b.stageRank ?? Infinity),
    );
  const eras = [
    ...new Set(
      looks
        .filter((x) => !$("fits").checked || x.fit)
        .map((x) => x.era)
        .filter(Boolean),
    ),
  ].sort();
  if (isLook && !eras.includes(era)) era = "";
  $("eraBar").replaceChildren(
    ...(isLook && collection !== "all" && eras.length > 1
      ? ["", ...eras].map((e) =>
          button(
            e
              ? e.length === 2
                ? t(e + "세기", e + "th c.")
                : t(e + "년대", e + "s")
              : t("모든 시대", "All eras"),
            () => {
              era = e;
              limit = 24;
              gallery();
            },
            e === era,
          ),
        )
      : []),
  );
  $("fitToggle").hidden = !isLook;
  const hits = search(
    isArtists
      ? photoRows().filter(
          (x) =>
            (!artistGroup || x.group.en === artistGroup) &&
            (!artistName || x.title.en === artistName) &&
            (!photoYear || x.year === photoYear),
        )
      : savedOnly && type === "card"
        ? [...rows, ...archive]
        : isLook && era
          ? looks.filter((x) => x.era === era)
          : looks,
    type,
    $("query").value,
  )
    .map((x) =>
      x.idol && x.views?.length
        ? variants(x).find(
            (v) =>
              v.id === chosen.face?.id &&
              (theme !== "figure" || v.frame === "three"),
          ) || variants(x)[1]
        : x,
    )
    .filter(
      (x) =>
        (!isLook || !$("fits").checked || x.fit) &&
        (type !== "face" ||
          (theme === "figure"
            ? ["full", "three"].includes(x.frame)
            : theme === "detail"
              ? x.skinDetail
              : theme === "external"
                ? !x.idol
                : savedOnly || !!x.idol)) &&
        (type !== "card" ||
          (theme === "artists"
            ? x.artist
            : theme === "legacy"
              ? !x.cast
              : theme
                ? x.cast?.en === theme
                : savedOnly || !!x.cast)) &&
        (!savedOnly || saved.has(x.id)),
    );
  if (isArtists && limit > 24 && limit - 24 >= hits.length) limit = 24;
  $("count").textContent =
    hits.length.toLocaleString() + t("개", " references");
  $("random").disabled = !hits.length;
  $("random").onclick = () =>
    pick(hits[Math.floor(Math.random() * hits.length)]);
  $("empty").hidden = hits.length > 0;
  $("empty").textContent = savedOnly
    ? t(
        "이 분류에 저장한 항목이 없습니다. ♡를 눌러 저장하세요.",
        "No saves in this category. Use ♡ to save a reference.",
      )
    : t("검색 조건을 바꿔 보세요.", "Try another search or filter.");
  $("grid").classList.toggle(
    "photos",
    type === "card" && hits.length > 0 && hits.every((r) => r.credit),
  );
  $("grid").classList.toggle("artists", isArtists);
  $("pager").classList.toggle("paging", isArtists);
  $("pageJump").hidden = !isArtists || hits.length <= 24;
  if (!$("pageJump").hidden) {
    const pages = Math.ceil(hits.length / 24);
    $("pageJump").setAttribute("aria-label", t("페이지 이동", "Go to page"));
    $("pageJump").replaceChildren(
      ...Array.from(
        { length: pages },
        (_, i) => new Option(i + 1 + " / " + pages, String(i + 1)),
      ),
    );
    $("pageJump").value = String(limit / 24);
  }
  $("grid").classList.toggle("idols", type === "face" && theme !== "external");
  const start = isArtists ? Math.max(0, limit - 24) : 0;
  $("previous").hidden = !isArtists || start === 0;
  $("previous").textContent = t("이전 사진", "Previous");
  $("more").textContent = isArtists
    ? t("다음 사진", "Next")
    : t("더 보기", "Load more");
  if (isArtists && hits.length)
    $("count").textContent +=
      " · " + (start + 1) + "–" + Math.min(limit, hits.length);
  $("grid").replaceChildren(
    ...hits.slice(start, limit).map((x) => {
      const b = button(
        x.title?.[ui] || x[ui],
        () => pick(x),
        (chosen[type]?.base || chosen[type]?.id) === (x.base || x.id),
      );
      b.title = x[ui] + " · " + x.id;
      const preview = img(isLook && x.fit ? { ...x, thumb: x.fit } : x);
      if (x.credit) {
        preview.width = x.width;
        preview.height = x.height;
      }
      b.prepend(preview);
      const tile = document.createElement("article");
      const heart = button(
        saved.has(x.id) ? "♥" : "♡",
        () => {
          if (saved.has(x.id)) saved.delete(x.id);
          else saved.add(x.id);
          localStorage.framepairSaved = JSON.stringify([...saved]);
          gallery();
          document.getElementById(heart.id)?.focus({ preventScroll: true });
        },
        saved.has(x.id),
      );
      heart.id = "heart-" + x.id;
      heart.className = "heart";
      heart.setAttribute(
        "aria-label",
        (saved.has(x.id) ? t("저장 취소 ", "Unsave ") : t("저장 ", "Save ")) +
          x[ui],
      );
      heart.setAttribute("aria-pressed", saved.has(x.id));
      if (x.cast || x.idol) {
        b.classList.add("portrait");
        if (["full", "three"].includes(x.frame)) b.classList.add("figure");
        const meta = document.createElement("small");
        meta.textContent = x.idol
          ? (x.base || x.id).slice(-3) +
            " · AI · " +
            (x.frame === "full"
              ? t("전신", "Full length")
              : x.frame === "three"
                ? x.wide
                  ? t("가로 스냅", "Landscape candid")
                  : t("반신", "¾ length")
                : x.scene[ui])
          : (x.group?.[ui] || x.cast[ui]) + " · " + x.year;
        b.append(meta);
      }
      if (x.idol && x.wide) tile.classList.add("widePortrait");
      if (isLook && x.fitWide) tile.classList.add("wideFit");
      tile.append(b, heart);
      if (x.idol) {
        const open = button("⤢", () =>
          inspectFace(
            x,
            hits.filter((r) => r.idol),
          ),
        );
        open.className = "inspect";
        open.title = t("원본 확대 및 비교", "Inspect and compare");
        open.setAttribute("aria-label", open.title + " " + x.id);
        tile.append(open);
      }
      return tile;
    }),
  );
  $("more").hidden = hits.length <= limit;
}
function studio() {
  const look = chosen.look;
  const sources = $("sources");
  const originals = [
    chosen.face?.idol && chosen.face,
    look?.groupName && look,
    look?.fitPrompt && {
      id: t("착장 ", "Try-on ") + look.fitIdol + " × " + look.id,
      prompt: look.fitPrompt,
    },
  ].filter((x) => x?.prompt);
  sources.hidden = !originals.length;
  sources.replaceChildren(
    ...originals.map((x) => {
      const details = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent =
        x.id + t(" · 생성 원문 (영어)", " · Original prompt (EN)");
      const field = document.createElement("textarea");
      field.readOnly = true;
      field.rows = 6;
      field.value = x.prompt;
      field.setAttribute("aria-label", title.textContent);
      details.append(
        title,
        field,
        button(t("원문 복사", "Copy original"), () => copyPrompt(field)),
      );
      return details;
    }),
  );
  $("detail").hidden = !look?.groupName;
  $("detail").textContent = look?.groupName ? look.id + " · " + look[ui] : "";
  $("compare").hidden = !look?.fit;
  $("compare").classList.toggle("wideFit", !!look?.fitWide);
  $("compare").replaceChildren();
  if (!$("compare").hidden) {
    for (const [url, caption] of [
      [
        look.fit,
        t("AI 착장 예시", "AI try-on") +
          (look.fitIdol ? " · " + look.fitIdol : ""),
      ],
      [look.url, t("참고 의상", "Outfit")],
    ]) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.append(img({ ...look, url, thumb: url }), caption);
      $("compare").append(link);
    }
  }
  if (look?.fitIdol) {
    const model = rows.find((x) => x.id === look.fitIdol && x.idol);
    if (model && (chosen.face?.base || chosen.face?.id) !== model.id) {
      $("compare").append(
        button(t("이 착장의 인물도 선택", "Use this model too"), () =>
          pick(model),
        ),
      );
    }
  }
  const photo = chosen.card?.credit;
  $("credit").hidden = !photo && !chosen.face?.idol;
  $("credit").replaceChildren();
  if (chosen.face?.idol)
    $("credit").textContent =
      chosen.face.id +
      " · " +
      t("AI로 만든 가상 성인", "AI-generated fictional adult");
  if (photo) {
    for (const [url, title] of [
      [photo.source, photo.author],
      [photo.license, photo.label],
      ...(photo.gallery
        ? [[photo.gallery, t("사진 더 보기", "More photos")]]
        : []),
    ]) {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noreferrer";
      a.textContent = title;
      $("credit").append(a, " · ");
    }
    if (photo.title) $("credit").append(photo.title + " · ");
    if (chosen.card.archive)
      $("credit").append(
        t(
          "위키미디어 공용 · 미리보기에서 크기와 형식이 달라질 수 있습니다. 원본은 사진을 눌러 확인하세요.",
          "Wikimedia Commons · Preview size and format may vary. Click the image for the original.",
        ),
      );
    else
      $("credit").append(
        t(
          "실제 촬영 · 크기 및 포맷 변환. 표정·조명·구도만 참고합니다.",
          "Photograph · Resized and converted. Expression, light and framing only.",
        ),
      );
  }
  $("slots").replaceChildren(
    ...[chosen.card ? "card" : "face", "look", "pose"].map((k) => {
      const x = chosen[k],
        box = document.createElement("div");
      if (!x) {
        box.append(
          button("+ " + name(k), () => {
            tab(k);
            $("library").scrollIntoView();
          }),
        );
        return box;
      }
      const link = document.createElement("a");
      link.href = x.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.append(img(x));
      link.title = x[ui];
      box.append(
        link,
        button("× " + name(k), () => {
          delete chosen[k];
          if (x.idol && autoStyle) $("style").value = 6;
          gallery();
          studio();
        }),
      );
      return box;
    }),
  );
  $("angles").replaceChildren(
    ...(chosen.pose
      ? rows
          .filter((r) => r.group === chosen.pose.group)
          .map((r) =>
            button(
              r[ui].split(" · ").at(-1),
              () =>
                pick(
                  chosen.pose.base
                    ? variants(r).find((v) =>
                        v.id.endsWith(":" + chosen.pose.id.split(":")[1]),
                      ) || r
                    : r,
                ),
              r.id === (chosen.pose.base || chosen.pose.id),
            ),
          )
      : []),
  );
  $("variants").replaceChildren(
    ...refs()
      .filter((x) => x.depth || x.views)
      .flatMap((x) => {
        const original = rows.find((r) => r.id === (x.base || x.id));
        return variants(original).map((v, i) =>
          button(
            i
              ? v[ui].split(" · ").at(-1)
              : x.depth
                ? x.clay
                  ? t("선화", "Line art")
                  : t("기본 포즈", "Mannequin")
                : x.idol
                  ? original.frame === "three"
                    ? t("세로 원본", "Vertical original")
                    : t("얼굴 원본", "Face original")
                  : t("기본 의상", "Default outfit"),
            () => pick(v),
            x.id === v.id,
          ),
        );
      }),
  );
  const lang = $("output").value;
  $("brief").placeholder =
    lang === "ko"
      ? "장소나 분위기 추가 · 예) 비가 갠 서울 거리"
      : "Add a scene or mood, e.g. Seoul after rain";
  $("brief").value = briefs[lang];
  prompts =
    refs().length || briefs[lang].trim()
      ? compose(
          refs(),
          lang,
          +$("style").value,
          briefs[lang],
          $("six").checked,
          $("layout").value,
          +$("expression").value,
        )
      : [];
  if (shot >= prompts.length) shot = 0;
  $("shots").replaceChildren(
    ...(prompts.length > 1
      ? prompts.map((_, i) =>
          button(
            i + 1,
            () => {
              shot = i;
              studio();
            },
            i === shot,
          ),
        )
      : []),
  );
  $("prompt").value = prompts[shot] || "";
  $("sheetInfo").textContent =
    $("layout").value === "single"
      ? ""
      : $("layout").value === "cast"
        ? t(
            "참고 사진의 분위기만 살려 새로운 얼굴 4명을 만듭니다.",
            "Use the visual mood only for four new identities.",
          )
        : t(
            "한 장에 같은 인물을 여러 구도로 담습니다. 칸이 많을수록 세부 묘사가 줄어듭니다.",
            "One sheet, same subject. More panels reduce detail per view.",
          );
  $("jump").classList.toggle("empty", refs().length === 0);
  $("jump").textContent = t("작업실", "Studio") + " · " + refs().length + " ↓";
  $("copy").disabled = $("save").disabled = !prompts.length;
  $("generate").disabled =
    !enabled || !refs().length || !prompts.length || busy;
  $("generate").hidden = staticSite || !!chosen.card?.archive;
  $("hint").textContent =
    staticSite || chosen.card?.archive
      ? t(
          "프롬프트를 복사하고 선택한 순서대로 원본 사진을 첨부하세요. 이 사이트에서는 이미지를 생성하지 않습니다.",
          "Copy the prompt and attach the original images in order. This site does not render images.",
        )
      : !refs().length
        ? t(
            "장면만으로도 프롬프트를 복사할 수 있습니다. 앱 내 유료 생성에는 참고 사진이 필요합니다.",
            "Copy a scene prompt without images. Paid rendering here requires a reference.",
          )
        : t(
            "원본은 위 썸네일을 클릭하세요. 다른 생성 도구에서는 선택한 순서대로 이미지를 첨부하세요.",
            "Click thumbnails for originals. In other generators attach the images in the order shown.",
          ) +
          (enabled
            ? ""
            : t(
                " 이미지 생성은 서버에 OPENAI_API_KEY가 필요합니다.",
                " Set OPENAI_API_KEY on the server to enable rendering.",
              ));
}
function render() {
  document.documentElement.lang = ui;
  for (const [id, ko, en] of [
    [
      "suggest",
      "스타일에 맞춰 의상·포즈 추천",
      "Suggest outfit & pose for style",
    ],
    ["fitsLabel", "착장 사진 있는 의상만", "Only looks with AI try-ons"],
    ["library", "레퍼런스 탐색", "Explore references"],
    ["layoutLabel", "출력 구성", "Layout"],
    ["language", "English", "한국어"],
    ["uploadLabel", "＋ 내 사진", "＋ My photo"],
    ["random", "무작위 선택 ↗", "Pick random ↗"],
    ["more", "더 보기", "Load more"],
    ["recipe", "프롬프트 작업실", "Prompt studio"],
    ["reset", "초기화", "Reset"],
    ["expressionLabel", "표정과 시선", "Expression and gaze"],
    ["styleLabel", "표현 스타일", "Style"],
    [
      "adultLabel",
      "성인용 포함 · 기본 목록 " + allRows.length.toLocaleString() + "개",
      "Include mature references · base catalog " + allRows.length.toLocaleString(),
    ],
    ["outputLabel", "프롬프트 언어", "Prompt language"],
    ["sixLabel", "개별 프롬프트 6개", "Six separate prompts"],
    ["copy", "프롬프트 복사", "Copy prompt"],
    ["save", "전체 저장 ↓", "Export all ↓"],
    ["generate", "선택한 한 장 생성 · 유료", "Render this shot · paid"],
  ])
    $(id).textContent = t(ko, en);
  $("query").placeholder = t(
    "한국어 또는 영어로 검색",
    "Search in English or Korean",
  );
  $("query").setAttribute("aria-label", $("query").placeholder);
  const expression = $("expression").value || "0";
  $("expression").replaceChildren(
    ...expressions.map(([k, e], i) => new Option(t(k, e), i)),
  );
  $("expression").value = expression;
  const layout = $("layout").value || "single";
  $("layout").replaceChildren(
    ...[
      ["single", "단일 컷", "Single frame"],
      ["2x2", "2 × 2  ·  같은 인물 4컷", "2 × 2  ·  Four views"],
      ["3x2", "3 × 2  ·  같은 인물 6컷", "3 × 2  ·  Six views"],
      ["3x3", "3 × 3  ·  같은 인물 9컷", "3 × 3  ·  Nine views"],
      ["cast", "2 × 2  ·  다른 인물 4명", "2 × 2  ·  Four different people"],
    ].map(([v, k, e]) => new Option(t(k, e), v)),
  );
  $("layout").value = layout;
  $("scenes").replaceChildren(
    ...scenes.map(([style, ko, en, k, e]) =>
      button(t(ko, en), () => {
        const lang = $("output").value;
        const isPreset = (l) =>
          scenes.some((x) => x[l === "ko" ? 3 : 4] === briefs[l]);
        if (
          briefs[lang].trim() &&
          !isPreset(lang) &&
          !confirm(
            t(
              "작성한 장면을 예시로 교체할까요?",
              "Replace your scene with this example?",
            ),
          )
        )
          return;
        for (const [l, value] of [
          ["ko", k],
          ["en", e],
        ])
          if (l === lang || !briefs[l].trim() || isPreset(l)) briefs[l] = value;
        autoStyle = false;
        $("style").value = style;
        shot = 0;
        studio();
      }),
    ),
  );
  const s = $("style").value || 6;
  $("style").replaceChildren(
    ...styles.map(([ko, en], i) => new Option(t(ko, en), i)),
  );
  $("style").value = s;
  $("prompt").placeholder = t(
    "장면 예시를 누르거나 사진을 선택하세요.",
    "Choose a scene or a reference.",
  );
  gallery();
  studio();
}
$("language").onclick = () => {
  ui = localStorage.ui = t("en", "ko");
  if (!localStorage.output) $("output").value = ui;
  $("status").textContent = "";
  render();
};
$("fits").onchange = () => {
  studio();
  limit = 24;
  gallery();
};
$("query").oninput = () => {
  limit = 24;
  gallery();
};
$("suggest").onclick = () => {
  Object.assign(
    chosen,
    suggest(
      rows.filter((r) => !r.adult),
      +$("style").value,
    ),
  );
  if (collection !== "all" || $("fits").checked) {
    const pool = rows.filter(
      (x) =>
        !x.adult &&
        x.type === "look" &&
        (!$("fits").checked || x.fit) &&
        matchesCollection(x, collection, era),
    );
    if (pool.length)
      chosen.look = pool[Math.floor(Math.random() * pool.length)];
  }
  shot = 0;
  $("six").checked = $("layout").value === "single";
  gallery();
  studio();
};
$("more").onclick = () => {
  limit += 24;
  gallery();
  if (theme === "artists")
    $("photoFilters").scrollIntoView({ block: "center" });
};
$("pageJump").onchange = () => {
  limit = Number($("pageJump").value) * 24;
  gallery();
  $("photoFilters").scrollIntoView({ block: "center" });
};
$("previous").onclick = () => {
  limit = Math.max(24, limit - 24);
  gallery();
  $("photoFilters").scrollIntoView({ block: "center" });
};
$("output").onchange = () => {
  localStorage.output = $("output").value;
  studio();
};
$("saved").onclick = () => {
  savedOnly = !savedOnly;
  theme = "";
  collection = "all";
  era = "";
  $("fits").checked = false;
  $("query").value = "";
  limit = 24;
  gallery();
};
$("layout").onchange = () => {
  if ($("layout").value !== "single") $("six").checked = false;
  shot = 0;
  studio();
};
$("six").onchange = () => {
  if ($("six").checked) $("layout").value = "single";
  studio();
};
$("expression").onchange = () => studio();
$("style").onchange = () => {
  autoStyle = false;
  studio();
};
$("brief").oninput = () => {
  briefs[$("output").value] = $("brief").value;
  studio();
};
$("reset").onclick = () => {
  chosen = {};
  $("expression").value = "0";
  briefs.ko = briefs.en = "";
  $("file").value = "";
  autoStyle = true;
  $("style").value = 6;
  $("layout").value = "single";
  $("six").checked = false;
  $("status").textContent = "";
  $("result").replaceChildren();
  gallery();
  studio();
};
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  if (
    file.size > 8 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    return alert(
      t(
        "8MB 이하 PNG, JPEG, WebP만 가능합니다.",
        "Use PNG, JPEG or WebP up to 8 MB.",
      ),
    );
  const reader = new FileReader();
  reader.onload = () =>
    pick({
      type: "face",
      id: "local",
      ko: "직접 첨부한 인물",
      en: "Uploaded portrait",
      url: reader.result,
      thumb: reader.result,
    });
  reader.readAsDataURL(file);
};
$("copy").onclick = () => copyPrompt($("prompt"));
async function copyPrompt(field) {
  try {
    await navigator.clipboard.writeText(field.value);
    $("status").textContent = t("복사했습니다.", "Copied.");
  } catch {
    field.select();
    $("status").textContent = t(
      "선택한 내용을 복사하세요.",
      "Copy the selected text.",
    );
  }
}
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "framepair-" + $("output").value + ".txt";
  link.href = URL.createObjectURL(
    new Blob(
      [
        [
          ...refs().map(
            (x, i) =>
              i +
              1 +
              ". " +
              (x.id === "local"
                ? t("내 사진 별도 첨부", "Attach your photo")
                : new URL(x.url, location.href).href),
          ),
          ...prompts,
        ].join("\n\n"),
      ],
      { type: "text/plain" },
    ),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("generate").onclick = async () => {
  if (
    !confirm(
      t(
        "선택한 참고 이미지와 프롬프트를 OpenAI로 보내 한 장을 유료 생성할까요?",
        "Send the references and prompt to OpenAI for one paid image?",
      ),
    )
  )
    return;
  busy = true;
  studio();
  $("status").textContent = t("생성 중…", "Rendering…");
  try {
    const res = await fetch("/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: refs().map((x) => x.id),
        photo: chosen.face?.id === "local" ? chosen.face.url : undefined,
        prompt: $("prompt").value,
      }),
    });
    if (!res.ok) throw Error(res.status);
    const image = new Image();
    image.src = URL.createObjectURL(await res.blob());
    $("result").href = image.src;
    $("result").replaceChildren(image);
    $("status").textContent = t(
      "이미지를 눌러 저장하세요.",
      "Click the image to save.",
    );
  } catch (e) {
    $("status").textContent = t("생성 실패 ", "Render failed ") + e.message;
  } finally {
    busy = false;
    studio();
  }
};
let archive = [],
  photoIndex = null,
  loadState = "idle";
function photoRows() {
  if (photoIndex) return photoIndex;
  return rows.filter((x) => x.artist);
}
async function loadPhotos() {
  if (loadState !== "idle") return;
  loadState = "loading";
  try {
    const r = await fetch("./assets/cast/archive.json");
    if (!r.ok) throw Error(r.status);
    archive = photographs(
      await r.json(),
      staticSite ? "./assets/" : "/assets/",
      offline && !staticSite,
    );
    // Keep multiple dates for each featured artist together before the online archive.
    const featured = rows.filter((x) => x.artist);
    const previewSets = new Map(
      featured.map((x) => [Number(x.id.slice(6)), [x]]),
    );
    const rest = [];
    for (const x of archive) {
      if (previewSets.has(x.person) && !x.thumb.startsWith("https:"))
        previewSets.get(x.person).push(x);
      else rest.push(x);
    }
    const priority = [100, 12, 117, 119, 104, 116, 101, 138, 14, 13, 118, 15];
    const ordered = [...new Set([...priority, ...previewSets.keys()])];
    photoIndex = [...ordered.flatMap((i) => previewSets.get(i) || []), ...rest];
    loadState = "ready";
  } catch (e) {
    loadState = "failed";
    console.error(e);
  }
  gallery();
}
function optionsFor(id, entries, label, selected) {
  const values = [...new Map(entries)].sort((a, b) =>
    id === "photoYear"
      ? b[0].localeCompare(a[0])
      : a[1].localeCompare(b[1], ui),
  );
  $(id).setAttribute("aria-label", label);
  $(id).replaceChildren(
    new Option(label, ""),
    ...values.map(([key, text]) => new Option(text, key)),
  );
  $(id).value = selected;
}
for (const id of ["band", "singer", "photoYear"])
  $(id).onchange = () => {
    if (id === "band") {
      artistGroup = $(id).value;
      artistName = photoYear = "";
    }
    if (id === "singer") {
      artistName = $(id).value;
      photoYear = "";
    }
    if (id === "photoYear") photoYear = $(id).value;
    limit = 24;
    $("query").value = "";
    gallery();
  };
function openCollection() {
  if (location.hash === "#kpop" || location.hash.startsWith("#kpop/")) {
    type = "card";
    theme = "artists";
    photoYear = artistGroup = $("query").value = "";
    artistName = new URLSearchParams("artist=" + location.hash.slice(6)).get(
      "artist",
    );
    savedOnly = false;
    limit = 24;
    gallery();
    return;
  }
  if (location.hash !== "#stage") return;
  type = "look";
  collection = "womenStage";
  theme = era = $("query").value = "";
  savedOnly = false;
  limit = 24;
  $("fits").checked = true;
  gallery();
}
render();
openCollection();
window.addEventListener("hashchange", openCollection);

new IntersectionObserver(([entry]) => {
  $("jump").hidden = entry.isIntersecting;
}).observe($("studio"));

function inspectFace(start, faces) {
  const dialog = $("proof");
  let current = start,
    pin = null,
    zoom = 0;
  const close = () => dialog.close();
  $("proofClose").onclick = close;
  $("proofClose").ariaLabel = t("닫기", "Close");
  $("proofTitle").textContent = t("얼굴 비교", "Compare portraits");
  function move(step) {
    const pool = faces.filter((x) => x !== pin);
    current = pool[(pool.indexOf(current) + step + pool.length) % pool.length];
    render();
  }
  function render() {
    const slider = document.createElement("select");
    slider.ariaLabel = t("다른 인물 보기", "Browse portraits");
    for (const x of faces)
      if (x !== pin)
        slider.add(
          new Option(
            (x.base || x.id).slice(-3) + " · " + x.title[ui],
            x.id,
            false,
            x === current,
          ),
        );
    slider.onchange = () => {
      current = faces.find((x) => x.id === slider.value);
      render();
    };
    const toggle = button(
      pin ? t("비교 종료", "End comparison") : t("비교하기", "Compare"),
      () => {
        if (pin) {
          pin = null;
          render();
        } else {
          pin = current;
          move(1);
        }
      },
      !!pin,
    );
    toggle.disabled = faces.length < 2;
    $("proofTools").replaceChildren(
      slider,
      toggle,
      ...[t("전체", "Fit"), t("피부 결", "Skin"), "100%"].map((label, i) =>
        button(
          label,
          () => {
            zoom = i;
            render();
          },
          i === zoom,
        ),
      ),
    );
    const wrap = $("proofImages");
    wrap.replaceChildren(
      ...[pin, current].filter(Boolean).map((x) => {
        const pane = document.createElement("section"),
          viewport = document.createElement("div"),
          pic = new Image();
        pic.alt = x[ui];

        const caption = document.createElement("a");
        caption.href = x.url;
        caption.target = "_blank";
        caption.rel = "noopener";
        caption.textContent = x.id + " · " + x.scene[ui] + " ↗";
        viewport.className = "faceView z" + zoom;
        pic.onload = () => {
          if (zoom) {
            viewport.scrollLeft =
              (viewport.scrollWidth - viewport.clientWidth) / 2;
            viewport.scrollTop =
              viewport.scrollHeight *
                (x.frame === "full"
                  ? 0.13
                  : x.frame === "three"
                    ? 0.19
                    : 0.48) -
              viewport.clientHeight / 2;
          }
        };
        pic.src = x.url;
        viewport.tabIndex = 0;
        viewport.setAttribute("aria-label", x.title[ui]);
        viewport.append(pic);
        pane.append(viewport, caption);
        return pane;
      }),
    );
    const prev = button(t("← 이전", "← Prev"), () => move(-1)),
      next = button(t("다음 →", "Next →"), () => move(1));
    prev.disabled = next.disabled = faces.length - (pin ? 1 : 0) < 2;
    $("proofActions").replaceChildren(
      prev,
      button(
        (current.base || current.id).slice(-3) + t(" 선택", " · Select"),
        () => {
          close();
          pick(current);
        },
        true,
      ),
      next,
    );
  }
  dialog.onkeydown = (e) => {
    if (
      e.target.tagName !== "SELECT" &&
      ["ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  dialog.showModal();
  render();
  $("proofClose").focus();
}
