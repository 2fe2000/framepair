# 촬영 참고 자료와 격자 프롬프트 · Photography and grids

[사진, 원출처와 이용 조건](cast/README.md)

## 검수 결과

처음 만든 가상 캐릭터 시트는 정면 시선과 비슷한 심도, 반복되는 조명 때문에 인물별 차이가 약했습니다. 이 시안은 제외했습니다. 현재 캐릭터 기본 화면의 각 사진에는 원작자, 출처, 라이선스와 촬영 연도를 연결했습니다. 행사 사진에는 보정이 있을 수 있습니다. 사진을 다른 용도로 쓸 때에는 원문과 초상 이용 조건을 확인하세요.

한국어 2×2 시안에서는 네 구도가 순서대로 나왔지만 얼굴 세부 비율이 달라졌습니다. 영문 시안에서는 서로 다른 네 배역 중 아래 두 칸의 위치가 바뀌는 경우가 있었습니다. 칸별 위치가 중요하면 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 순으로 역할을 지정하고 검수하세요. 3×2와 3×3은 한영 지시문의 칸 수와 순서를 테스트했습니다. 개별 컷의 디테일이 중요하면 단일 컷을 권합니다.

The default character gallery contains sourced photographs. Synthetic casting drafts are excluded. Layout tests cover both languages. Grid instructions do not guarantee the exact number of panels or identity consistency. Use a single frame for fine detail.

## 참고한 제작 방식

- [OpenAI 이미지 프롬프트 가이드](https://developers.openai.com/api/docs/guides/image-prompting)와 [FLUX 다중 참조 가이드](https://github.com/black-forest-labs/skills/blob/master/skills/flux-image-best-practices/rules/multi-reference-editing.md)를 참고해 인물·의상·포즈의 역할을 따로 적고 구도별 카메라 지시와 공통 조건을 분리했습니다. 현장 스냅에서는 눈의 반사광과 턱 그림자, 영화 스틸에서는 공간 안의 광원과 피부 명암을 지정합니다.
- [InstantID](https://github.com/InstantX-Research/InstantID), [PhotoMaker](https://github.com/TencentARC/PhotoMaker), [InfiniteYou](https://github.com/bytedance/InfiniteYou)는 얼굴 정체성을 다루는 방식을 비교하는 데 활용했습니다. 한 인물의 특징을 반복하려면 잘 보이는 단독 정면 사진을 선택하고 배경과 의상은 별도로 지정하세요.
- [Qwen Image Edit](https://github.com/QwenLM/Qwen-Image)와 [DreamOmni2](https://github.com/JIA-Lab-research/DreamOmni2)는 여러 인물의 일관성과 소재·머리 모양·자세를 분리하는 사례로 참고했습니다. 위 모델들의 가중치나 추론 코드는 앱에 포함하지 않았습니다.
- [Pinterest 보드](https://help.pinterest.com/en/business/article/create-a-board)의 수집 흐름과 [미리캔버스 편집 도구](https://help.miricanvas.com/hc/ko/articles/360021768372)의 탐색·편집 분리를 반영했습니다. 하트로 브라우저에 카드 ID를 저장하고, 선택한 이미지와 출력 설정은 작업실에 유지합니다. 성인용 표시 여부는 저장함과 별도로 세션마다 확인합니다.

These are design references. The app composes text and reference order locally. It does not run the research models or enforce biometric identity. No images from the example projects or design services are bundled.

## 생활 사진 프롬프트 · Everyday photography

[X의 휴대폰 셀카 사례 모음](https://x.com/i/trending/2050156762754654367)에서는 흔들림과 어색한 각도를 강조해도 비슷한 얼굴이 반복됐습니다. [Aqsa의 여행 사진](https://x.com/Aqsahere_/status/2097693634569396706)과 [TSUBAKI의 실내 사진](https://x.com/AI__TSUBAKI/status/2097448516322988041)은 [공개 아카이브](https://github.com/opensource-works/awesome-gpt-image-prompts)에서 프롬프트와 예시 이미지를 대조했습니다. 여행 사진의 난간에 기댄 동작, 실내 사진의 휴대폰과 유리벽 사이 거리처럼 촬영 위치와 물체의 관계를 먼저 정했습니다.

| 장면 | 촬영 지시 | 확인할 부분 |
|---|---|---|
| 분식집 · Lunch | 친구가 맞은편 자리에서 휴대폰 1배로 찍습니다. | 얼굴뿐 아니라 물컵과 뒤편 주방까지 같은 공간의 빛을 받는지 봅니다. |
| 막차 · Last bus | 옆에서 버스가 오는 쪽으로 몸을 내미는 순간을 담습니다. | 형광등과 가로등이 섞인 곳에서 어두운 면이 남는지 봅니다. |
| 생일 · Birthday | 가까운 거리에서 내장 플래시를 씁니다. | 가까운 포장지와 먼 벽의 밝기가 다르고 그림자 방향이 맞는지 봅니다. |

분식집은 같은 한국어 장면에 기존 자연광 지시와 휴대폰 지시를 각각 적용했습니다. 후자에서 주변 공간이 더 잘 보였고 조명이 덜 연출된 느낌이었습니다. 동일 시드를 고정하지 않은 소수의 시각 비교입니다. 생일 예시는 한영 문장과 출력 형식만 확인했습니다.

The scene buttons set both the brief and the shooting style. Use a specific interrupted action, where the photographer stands and what lights the room. Keep personal edits in each language separate. The comparison is qualitative and does not establish a success rate.

영문 막차 예시는 첫 시안의 강한 명암을 보고 플라스틱 벤치, 노선도, 편의점 형광등을 구체적으로 적었습니다. 두 번째 시안에서 정류장의 구조와 주변광이 더 분명하게 보였습니다. 장면과 촬영 지시가 함께 달라져 개별 문구의 효과를 분리할 수는 없습니다.
