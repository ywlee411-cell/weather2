# 주간 날씨 📺

기상청 단기+중기 예보 API를 연동한 **방송형 주간 날씨 웹앱**입니다.  
[Remotion](https://www.remotion.dev)으로 고품질 MP4 영상 제작을 지원합니다.

---

![주간 날씨 미리보기](public/preview.gif)

---

## 주요 기능

| 기능 | 설명 |
|---|---|
| **7일 날씨 카드** | 기상청 단기예보(~D+3) + 중기예보(D+4~7) 자동 병합 |
| **KBS 방송 스타일 UI** | 하늘 그라데이션 배경, 커스텀 SVG 날씨 아이콘, 글래스모피즘 카드 |
| **등장 애니메이션** | 카드 스태거 + 기온 바 채우기 — 다시 재생 버튼 제공 |
| **Remotion 미리보기** | `@remotion/player`로 브라우저 실시간 영상 프리뷰 |
| **MP4 내보내기** | Remotion 서버사이드 렌더링 (HD 1280×720 / FHD 1920×1080) |
| **위치 변경** | 위도·경도 직접 입력 또는 서울·부산·제주·강릉 빠른 선택 |

---

## 기술 스택

- **Next.js 16** (App Router, Turbopack)
- **TypeScript + Tailwind CSS**
- **기상청 API** — `getVilageFcst` (단기) + `getMidTa` / `getMidLandFcst` (중기)
- **Remotion v4** — 브라우저 플레이어 + 서버사이드 렌더링

---

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일에 기상청 API 키를 입력합니다.

```env
WEATHER_API_KEY=여기에_기상청_API_인증키_입력
```

> [공공데이터포털](https://www.data.go.kr)에서 **기상청_단기예보 조회서비스** 신청 후 인증키를 발급받으세요.

### 3. Remotion 브라우저 설치 (첫 실행 시)

```bash
npx remotion browser ensure
```

### 4. 개발 서버 실행

```bash
npm run dev
```

`http://localhost:3000` 에서 확인하세요.

---

## MP4 영상 제작

### 방법 A — 웹 UI에서 렌더

브라우저에서 **"Remotion 렌더"** 버튼 클릭 → 서버에서 자동 렌더 후 MP4 다운로드

### 방법 B — CLI로 렌더

```bash
# HD (1280×720)
npx remotion render remotion/index.tsx WeatherVideoHD out/weather-hd.mp4

# FHD (1920×1080)
npx remotion render remotion/index.tsx WeatherVideoFHD out/weather-fhd.mp4

# GIF (640×360, 5초)
npx remotion render remotion/index.tsx WeatherVideoHD public/preview.gif \
  --codec gif --scale=0.5 --frames=0-149 --every-nth-frame=2
```

---

## 날씨 아이콘

| 아이콘 | 조건 |
|---|---|
| ☀️ 맑음 | SKY=1, PTY=0 |
| ⛅ 구름많음 | SKY=3, PTY=0 |
| ☁️ 흐림 | SKY=4, PTY=0 |
| 🌧 비 | PTY=1 |
| 🌨 비/눈 | PTY=2 |
| ❄️ 눈 | PTY=3 |
| 🌦 소나기 | PTY=4 |

---

## 프로젝트 구조

```
app/
├── app/
│   ├── api/
│   │   ├── weather/route.ts    # 기상청 API 프록시 (단기+중기 병합)
│   │   └── render/route.ts     # Remotion 서버사이드 렌더링 엔드포인트
│   └── page.tsx                # 메인 페이지
├── components/
│   ├── WeatherCard.tsx          # 날씨 카드 (glassmorphism)
│   ├── WeatherIcon.tsx          # 커스텀 SVG 날씨 아이콘
│   └── RemotionPlayerPanel.tsx  # Remotion Player 래퍼
├── lib/
│   └── weatherUtils.ts          # KMA 격자 변환, 예보 파싱, 병합 로직
└── remotion/
    ├── index.tsx                # registerRoot 엔트리포인트
    ├── Root.tsx                 # Composition 등록 (HD / FHD)
    └── WeatherScene.tsx         # 비디오 컴포지션 (spring 애니메이션)
```

---

## 라이선스

MIT
