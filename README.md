# 후추 Office — AI 비서실 현황판

상희 님 채널을 한 장에서 보는 모바일 현황판입니다. 아이폰 Safari에서 열고 **공유 → 홈 화면에 추가**를 누르면 앱처럼 실행됩니다.

```
dashboard/
├─ index.html               화면 (홈 · 일정 · 체크 3탭)
├─ status.json              ★ 데이터 — 이 파일만 갈아끼우면 화면이 따라옵니다
├─ manifest.webmanifest     홈 화면 추가용 설정
├─ assets/
│  ├─ styles.css            디자인
│  ├─ app.js                status.json fetch → 렌더링
│  ├─ huchu-office.png      히어로 배너 원본(1400×1120)
│  ├─ huchu-office.jpg      같은 그림의 경량본(약 180KB, 실제 표시용)
│  ├─ app-icon.png          앱 아이콘 원본(1024×1024)
│  ├─ apple-touch-icon.png  180×180 (iOS 홈 화면)
│  ├─ icon-192.png / icon-512.png  PWA 아이콘
└─ README.md
```

## 1. 데이터는 status.json 하나로

`index.html`은 켜질 때 `./status.json`을 읽어서 그립니다. 30초마다, 그리고 화면으로 돌아올 때 다시 읽습니다. 따라서 **다른 곳에서 status.json만 갱신해서 올려도 대시보드는 자동으로 최신이 됩니다.**

```json
{
  "updated_at": "2026-12-01T06:54:00+09:00",
  "updated_label": "12.01 06:54",     // 화면 아래 '기준 시각'
  "site":     { "office_name": "후추 Office", "owner_line": "한상희 님의 AI 비서실", "day_label": "12.01" },
  "hero":     { "image": "assets/huchu-office.jpg", "image_png": "assets/huchu-office.png",
                "speaker": "후추", "headline": "말풍선 한 줄", "sub": "말풍선 아래 작은 줄" },
  "metrics":  [ { "label": "가동 채널", "value": "7", "unit": "", "sub": "부연" } ],   // 4칸 권장
  "channels": [ { "id": "blog", "name": "네이버 블로그", "subtitle": "3곳 운영 중",
                  "icon": "📝", "tone": "sage", "badge": "어제 3편", "badge_tone": "good",
                  "summary": "카드에 보이는 2~4줄",
                  "detail": { "headline": "…", "facts": [{ "label": "…", "value": "…" }],
                              "links": [{ "label": "…", "url": "https://…" }],
                              "todos": ["…"], "updated": "2026-12-01 06:54" } } ],
  "schedule": { "date_label": "12월 1일 화요일",
                "items":    [{ "time": "10:00", "icon": "🔍", "title": "정기 점검", "who": "…", "state": "done|next|todo" }],
                "upcoming": [{ "when": "12.02 (수) 10:00", "icon": "🏥", "title": "…", "who": "…" }] },
  "checks":   [ { "title": "…", "body": "…", "hint": "…", "urgency": "오늘", "tone": "hot|mid|calm" } ]
}
```

- `tone`(카드 색): `sage` `plum` `blue` `ochre` `clay` `moss`
- `badge_tone`: `good`(초록) `warn`(주황) `hot`(빨강)
- `state`: `done`(지난 일) `next`(다음 차례, 점이 맥동) `todo`(예정)

필드를 빼도 화면이 깨지지 않습니다(없는 값은 그리지 않음). 단, `metrics`와 `channels`는 배열 그대로 유지해 주세요.

## 2. 지금 들어 있는 수치의 근거

숫자는 2026-12-01 06:54 시점의 워크스페이스 기록에서만 가져왔습니다. 지어낸 값은 없습니다.

| 항목 | 값 | 근거 |
|---|---|---|
| 가동 채널 7 | 블로그 3 + 크몽 + 스마트스토어 + LINE + 텐핑 | 각 `scheduled-actions/*/notes.md` |
| 어제 발행 3편 | 11-30 확인된 발행분 | 라파힐 아연 글 · 살림노트24 이사 글 · 제로씨 두피 글 |
| 심사·대기 7건 | 크몽 4 + LINE 3 | 크몽 notes(11-30 15:12) · LINE notes(12-01 06:40) |
| 누적 수익 0원 | 첫 결제·CPA 참여 전 | 크몽 주문 0 · 텐핑 참여 0 · 스토어 확인 불가 |
| 크몽 | 판매 5 / 승인 전 4 | 11-30 11:16 #880835 승인 |
| LINE | 판매 3 / 심사 3 | 11-30 15:05 3세트 판매 개시 · 12-01 06:40 재심사 |
| 스마트스토어 | 16종 라이브 · 세션 이월 | 11-30 14:12까지 6회 연속 로그아웃 |
| 텐핑 | 어제 4클릭 · 참여 0 | 원포인트랩, 본인 검증 추정 |
| B2B | 18곳 발송 · 반송 0 | sent_log · 12-02 후속 예정 |

## 3. 올리는 법

폴더 안의 파일을 그대로 정적 호스팅에 올리면 됩니다(GitHub Pages, Netlify, Vercel 모두 동일).

```bash
# 예: GitHub Pages (저장소 루트에 dashboard/ 를 올린 경우)
https://<아이디>.github.io/<저장소>/dashboard/
```

- `fetch('./status.json')`을 쓰므로 **file:// 로 열면 데이터가 안 뜹니다.** 폴더를 통째로 올리거나, 로컬에서는 `python3 -m http.server`로 확인하세요.
- 아이폰: Safari로 주소 열기 → 공유 → **홈 화면에 추가** → 이름 `후추 Office` → 추가. 아이콘은 `apple-touch-icon.png`가, 실행 화면은 manifest가 잡습니다.

## 4. 다음에 손볼 때

- 카드 추가/삭제: `status.json`의 `channels` 배열만 수정.
- 일정 시각이 바뀌면: `scheduled-actions/*/action.md`의 `schedule`을 고치고 `status.json`의 `schedule.items`도 같이 맞추기.
- 결정할 일이 끝나면: `checks`에서 그 항목을 빼면 '체크' 탭 건수도 자동으로 줄어듭니다.
