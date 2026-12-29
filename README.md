# Null & Zenith · Demo v0.1.0

[게임 시작하기](https://haepul.github.io/null-zenith/)

블랙 클로버 비공식 팬게임입니다. 데스크톱 브라우저에서 숲의 멧돼지를 사냥하고 안개에 갇힌 소시 마을 주민들을 지켜 주세요.

**이야기와 인물**  M → 원작 연표에서 소시 마을까지의 사건을 읽고, 인물 이름을 선택해 소속과 행적을 확인할 수 있습니다. 인물 관계와 이후 사건에는 후반부 스포일러가 있습니다. 연표를 읽어도 전투 보상이나 조작 가능한 단원이 바뀌지 않습니다.

플레이 범위는 첫 임무와 소시 마을 방어까지입니다. 멧돼지 수, 얼음 기둥 수, 강화 방식은 게임 규칙입니다. 단행본의 사건 순서는 [집영사 1권](https://www.shueisha.co.jp/books/items/contents.html?jdcn=08880416880416315501)과 [2권](https://www.shueisha.co.jp/books/items/contents.html?jdcn=08880452880416315501)을 기준으로 삼았습니다. [인물 소개](https://bclover.jp/character/), [소시 마을 전투](https://bclover.jp/season1/story/detail.php?id=1000327), [첫 급료](https://bclover.jp/season1/story/detail.php?id=1000328)도 참고했습니다.

**첫 출동**  Enter로 아지트에 들어가 M으로 게시판을 열고 첫 임무를 선택하세요. 도입은 Enter로 넘기거나 Esc로 건너뛸 수 있습니다.

| 키 | 동작 |
|---|---|
| WASD / 방향키 | 이동 · 가까운 적 자동 공격 |
| Space | 회피 |
| J | 궁극기 |
| K / Q | 동료 지원 / 지원 교대 |
| E | 상호작용 |
| 1 · 2 · 3 | 강화 선택 |
| Esc | 일시정지 · 설정 |

도감과 완료 기록은 현재 브라우저에 저장됩니다. 로컬에서 실행하려면 이 폴더에서 `python -m http.server 8140 --bind 127.0.0.1`을 실행하고 http://127.0.0.1:8140/ 에 접속하세요.
