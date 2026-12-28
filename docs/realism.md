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
