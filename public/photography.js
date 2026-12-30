// The source file page, not a guessed artist identity, is the attribution record.
// Commons categories may include other performers in the same frame.
export function photographs(
  { people, photos },
  prefix = "/assets/",
  localOnly = false,
) {
  const rows = [];
  for (const [
    id,
    person,
    year,
    path,
    width,
    height,
    author,
    label,
    cached,
  ] of photos) {
    if (localOnly && !cached) continue;
    const [category, ko, en, groupEn, groupKo] = people[person];
    const filename = path.split("/").at(-1);
    const license = label.split(" ");
    const title = decodeURIComponent(filename).replaceAll("_", " ");
    const thumb =
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/" +
      path +
      "/500px-" +
      filename;
    const portrait = height > width;
    const event =
      /concert|on stage|music festival|live performance|kcon|콘서트|공연/i.test(
        title,
      )
        ? ["무대", "Stage"]
        : /airport|공항/i.test(title)
          ? ["공항", "Airport"]
          : ["현장", "Documentary"];
    rows.push({
      id: "WM-" + id,
      type: "card",
      artist: true,
      archive: true,
      person,
      group: { ko: groupKo, en: groupEn },
      title: { ko, en },
      year: String(year),
      width,
      height,
      cast: { ko: event[0], en: event[1] },
      ko:
        year +
        "년 " +
        event[0] +
        " 사진 · " +
        (portrait ? "세로" : "가로") +
        " 구도의 시선과 빛 방향",
      en:
        year +
        " " +
        event[1] +
        " photo · Gaze and lighting in " +
        (portrait ? "portrait" : "landscape") +
        " orientation",
      tags: [
        ko,
        en,
        groupKo,
        groupEn,
        category,
        title,
        "K-pop 아이돌 idol 실사 real photo",
      ].join(" "),
      thumb: cached ? prefix + "cast/previews/" + id + ".webp" : thumb,
      url: "https://upload.wikimedia.org/wikipedia/commons/" + path,
      credit: {
        author,
        label,
        license:
          "https://creativecommons.org/licenses/" +
          license[1].toLowerCase() +
          "/" +
          license[2] +
          (license[3] === "kr" ? "/kr/" : "/"),
        source: "https://commons.wikimedia.org/wiki/File:" + filename,
        gallery:
          "https://commons.wikimedia.org/wiki/Category:" +
          encodeURIComponent(category.replaceAll(" ", "_")),
        title,
      },
    });
  }
  return rows;
}
