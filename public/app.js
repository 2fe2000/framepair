import {
  collections,
  matchesCollection,
  variants,
  types,
  compose,
  styles,
  search,
  suggest,
} from "./core.js";
const $ = (id) => document.getElementById(id);
let ui = localStorage.ui || (navigator.language.startsWith("ko") ? "ko" : "en");
let collection = "all",
  era = "";
let type = "look",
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
  el.src = x.thumb;
  el.onerror = () => {
    if (el.src !== new URL(x.url, location.href).href) el.src = x.url;
  };
  return el;
};
const allRows = await fetch("/catalog.json").then((r) => r.json());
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
const offline = allRows.every((x) => x.url.startsWith("/assets/"));

const { enabled } = await fetch("/status").then((r) => r.json());
$("output").value = localStorage.output || ui;
const briefs = { ko: "", en: "" };
function pick(x) {
  if (x.type === "face") delete chosen.card;
  if (x.type === "card") delete chosen.face;
  chosen[x.type] = x;
  shot = 0;
  gallery();
  studio();
}
function tab(k) {
  type = k;
  limit = 24;
  $("query").value = "";
  gallery();
}
function gallery() {
  document
    .querySelector("nav")
    .replaceChildren(
      ...types
        .filter((k) => !offline || ["look", "pose"].includes(k))
        .map((k) => button(name(k), () => tab(k), type === k)),
    );
  const isLook = type === "look";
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
  const looks = isLook
    ? rows.filter((x) => matchesCollection(x, collection, ""))
    : rows;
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
    isLook && era ? looks.filter((x) => x.era === era) : looks,
    type,
    $("query").value,
  ).filter((x) => !isLook || !$("fits").checked || x.fit);
  $("count").textContent =
    hits.length.toLocaleString() + t("개", " references");
  $("random").disabled = !hits.length;
  $("random").onclick = () =>
    pick(hits[Math.floor(Math.random() * hits.length)]);
  $("grid").replaceChildren(
    ...hits.slice(0, limit).map((x) => {
      const b = button(
        x.title?.[ui] || x[ui],
        () => pick(x),
        (chosen[type]?.base || chosen[type]?.id) === x.id,
      );
      b.title = x[ui] + " · " + x.id;
      b.prepend(
        img(isLook && $("fits").checked && x.fit ? { ...x, thumb: x.fit } : x),
      );
      return b;
    }),
  );
  $("more").hidden = hits.length <= limit;
}
function studio() {
  const look = chosen.look;
  $("detail").hidden = !look?.groupName;
  $("detail").textContent = look?.groupName ? look.id + " · " + look[ui] : "";
  $("compare").hidden = !look?.fit;
  $("compare").replaceChildren();
  if (look?.fit) {
    for (const [url, caption] of [
      [look.url, t("참고 의상", "Outfit")],
      [look.fit, t("AI 착장 예시", "AI try-on")],
    ]) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.append(img({ ...look, url, thumb: url }), caption);
      $("compare").append(link);
    }
  }
  $("slots").replaceChildren(
    ...[chosen.card ? "card" : "face", "look", "pose"].map((k) => {
      const x = chosen[k],
        box = document.createElement("div");
      if (!x) {
        box.append(
          button("+ " + name(k), () => {
            if (offline && k === "face") return $("file").click();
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
  prompts = refs().length
    ? compose(refs(), lang, +$("style").value, briefs[lang], $("six").checked)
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
  $("copy").disabled = $("save").disabled = !prompts.length;
  $("generate").disabled = !enabled || !prompts.length || busy;
  $("hint").textContent =
    t(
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
    ["fitsLabel", "착장 예시가 있는 의상만", "Only looks with AI try-ons"],
    ["library", "레퍼런스", "References"],
    ["language", "English", "한국어"],
    ["uploadLabel", "＋ 내 사진", "＋ My photo"],
    ["random", "무작위 선택 ↗", "Pick random ↗"],
    ["more", "더 보기", "Load more"],
    ["recipe", "프롬프트 작업실", "Prompt studio"],
    ["reset", "초기화", "Reset"],
    ["styleLabel", "표현 스타일", "Style"],
    [
      "adultLabel",
      "성인용 포함 · 전체 " + allRows.length.toLocaleString() + "개",
      "Include mature references · all " + allRows.length.toLocaleString(),
    ],
    ["outputLabel", "프롬프트 언어", "Prompt language"],
    ["sixLabel", "구도 6가지 만들기", "Create six compositions"],
    ["copy", "프롬프트 복사", "Copy prompt"],
    ["save", "전체 저장 ↓", "Export all ↓"],
    ["generate", "선택한 한 장 생성 · 유료", "Render this shot · paid"],
  ])
    $(id).textContent = t(ko, en);
  $("query").placeholder = t(
    "한국어 또는 영어로 검색",
    "Search in English or Korean",
  );
  const s = $("style").value || 0;
  $("style").replaceChildren(
    ...styles.map(([ko, en], i) => new Option(t(ko, en), i)),
  );
  $("style").value = s;
  $("prompt").placeholder = t(
    "왼쪽에서 참고 이미지를 선택하세요.",
    "Choose a reference to start.",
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
  $("six").checked = true;
  gallery();
  studio();
};
$("more").onclick = () => {
  limit += 24;
  gallery();
};
$("output").onchange = () => {
  localStorage.output = $("output").value;
  studio();
};
$("style").onchange = $("six").onchange = studio;
$("brief").oninput = () => {
  briefs[$("output").value] = $("brief").value;
  studio();
};
$("reset").onclick = () => {
  chosen = {};
  briefs.ko = briefs.en = "";
  $("file").value = "";
  $("style").value = 0;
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
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("prompt").value);
    $("status").textContent = t("복사했습니다.", "Copied.");
  } catch {
    $("prompt").select();
    $("status").textContent = t(
      "선택한 내용을 복사하세요.",
      "Copy the selected text.",
    );
  }
};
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
render();
