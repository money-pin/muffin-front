# Capacitor iOS 셋업 가이드 (#264)

## 알림 목적지·로그인 복귀 (#321)

- 허용된 알림 목적지만 연결하고 로그인·온보딩이 필요한 경우 완료 후 해당 목적지로 복귀합니다. 실제 iOS 권한·APNs 등록·수신 연동은 별도 #322 범위입니다.
- 정산 팝업 확인 상태는 머핀 access token의 `sub`(사용자 ID)를 사용해 `muffin:investResultSeenDate:{sub}`에 정산일을 저장합니다. 같은 기기에서 계정을 구분하고 재로그인·토큰 갱신 후에도 같은 계정의 기록을 유지합니다.
- 계정을 식별할 수 없는 토큰에서는 정산 자동 팝업·확인 기록 저장을 하지 않습니다. 계정을 알 수 없는 기존 공통 기록은 이전하지 않으므로 결과가 한 번 다시 표시될 수 있습니다. 기기 간 동기화는 하지 않으며 저장소 삭제·앱 재설치 시 기록이 사라질 수 있습니다.
- 정산 결과 캐시는 계정·로그인 세션별로 구분하고 이전 세션의 늦은 응답은 무시합니다. 공통 인증 처리에서도 토큰 갱신과 새 로그인을 구분하며, 로그아웃 후 늦은 응답으로 세션을 되살리지 않도록 보호합니다.
- 수동 검증: 알림 직접 진입, 로그인·온보딩 후 복귀, 허용하지 않은 URL, 삭제된 콘텐츠의 대체 이동, A 계정 확인 → B 계정 별도 노출 → A 재로그인 시 미노출, 응답 대기 중 계정 전환을 확인합니다. 자동 테스트·웹 빌드는 실기기 검증을 대신하지 않습니다.

muffin-front를 Capacitor 기반 하이브리드 iOS 앱으로 출시하기 위한 문서입니다.
팀에 Mac이 없어서 **클라우드 빌드(Codemagic) → TestFlight → 아이폰 설치** 흐름으로 테스트합니다.

## 현재 상태

| 항목                  | 값 / 상태                                                               |
| --------------------- | ----------------------------------------------------------------------- |
| Bundle ID             | `kr.ai.muffin` (App Store 등록 후 변경 불가)                            |
| 앱 표시 이름          | 머핀                                                                    |
| iOS 네이티브 프로젝트 | `ios/` 생성 완료 (SPM 방식)                                             |
| 지원 기기 / 방향      | 아이폰 전용 / 세로 고정                                                 |
| 최소 iOS 버전         | 15.0                                                                    |
| 클라우드 빌드 설정    | `codemagic.yaml`                                                        |
| 앱 아이콘·스플래시    | Figma 브랜딩 App Icon(흰 바탕 주황 M), 흰 바탕 워드마크 스플래시 (#341) |

- 아이폰 전용으로 설정해 App Store 심사 때 아이패드 스크린샷이 필요하지 않습니다.
- `ITSAppUsesNonExemptEncryption = false`: HTTPS만 사용하므로 수출 규정(암호화) 신고가 면제되어 TestFlight 업로드마다 질문이 뜨지 않습니다.

## 코드 수정 후 iOS에 반영

```bash
pnpm cap:sync   # = pnpm build && cap sync ios (웹 빌드 결과를 ios/에 복사)
```

`ios/App/App/public`, `capacitor.config.json` 등 생성 파일은 `ios/.gitignore`로 제외됩니다.
클라우드 빌드는 매번 이 과정을 자동으로 실행하므로, 웹 코드만 바꿨다면 별도 커밋이 필요 없습니다.

## Mac에서 직접 실행 (시뮬레이터·내 아이폰)

1. `ios` 브랜치에서 `.env.local`에 `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_KAKAO_NATIVE_APP_KEY`, `VITE_GOOGLE_IOS_CLIENT_ID` 입력 (`.env.example` 참고)
2. `pnpm install` → `pnpm build` → `npx cap sync ios` → `npx cap open ios`
3. Xcode에서 기기(시뮬레이터 또는 연결한 아이폰)를 고르고 ▶ 실행
   - 카카오·구글 로그인 복귀 주소는 프로젝트 빌드 설정에 들어 있어 따로 입력하지 않아도 됩니다.

내 아이폰에 무료 Apple ID로 설치할 때 (아래 변경은 **커밋하지 않기**)

- Signing & Capabilities → Team에 내 Apple ID 선택, **Sign in with Apple 항목 삭제** (유료 계정 전용)
- 번들 ID를 쓸 수 없다는 오류가 나면 `kr.ai.muffin.dev`처럼 잠깐 바꿔서 실행
- 아이폰 설정 → 개인정보 보호 및 보안 → 개발자 모드 켜기, 첫 실행 후 일반 → VPN 및 기기 관리에서 신뢰
- 무료 Apple ID로 설치한 앱은 7일 뒤 다시 실행(▶)해야 하고, 애플 로그인은 테스트할 수 없습니다.

카카오 로그인 플러그인은 Capacitor 버전 충돌을 막기 위해 `patches/`에서 의존성 버전을 고정합니다(`pnpm install` 시 자동 적용).

## 클라우드 빌드 (Mac 없이 TestFlight로 테스트)

> **Apple Developer Program(유료, 연 $99) 가입이 먼저 필요합니다.** TestFlight는 유료 계정에서만 쓸 수 있습니다.

Apple 개발자 팀은 계정 소유자가 가입해 두었고, 팀원은 App Store Connect **사용자 및 액세스** 초대로 들어옵니다.
초대 메일은 **각자 Apple 계정 이메일**로 받아야 수락됩니다(3일 안에 수락). 개발자 사이트의 개인 계정 화면에 뜨는 "오늘 등록"(결제)은 누르지 않습니다.

### 1. Apple 쪽 준비 (1회)

개발자 사이트(Certificates, Identifiers & Profiles·Keys)는 개인 개발자 계정이라 **계정 소유자만** 들어갈 수 있습니다. App Store Connect 작업은 관리자 팀원도 할 수 있습니다.

1. **개발자 사이트 → Certificates, Identifiers & Profiles → Identifiers → +** → App IDs → App
   - Bundle ID: Explicit `kr.ai.muffin`
   - Capabilities: **Sign In with Apple**(primary App ID), **Push Notifications**
2. **App Store Connect → 앱 → + 신규 앱** (iOS, 이름 머핀, 기본 언어 한국어, 번들 ID `kr.ai.muffin`, SKU `muffin-ios`)
   - 생성 후 **앱 정보 > 일반 정보 > Apple ID**(숫자)를 `codemagic.yaml`의 `APP_STORE_APPLE_ID`에 넣기
3. **App Store Connect → 사용자 및 액세스 → 통합 → App Store Connect API**
   - 처음 한 번은 **계정 소유자가 "액세스 요청"** 을 눌러야 키를 만들 수 있음
   - 팀 키 생성: 이름 `Codemagic`, 액세스 **앱 관리자**(서명 오류가 나면 관리자)
   - `.p8` 파일·Issuer ID·Key ID 보관 (`.p8`은 한 번만 다운로드됨, 단톡방·저장소에 올리지 않기)

### 2. Codemagic 쪽 준비 (1회)

1. [Codemagic](https://codemagic.io) 가입 후 GitHub 저장소 `money-pin/muffin-front` 연결
2. **팀 설정 → Integrations → Developer Portal(App Store Connect) → Manage keys**에 1-3의 API 키 등록, 이름은 **`muffin-asc`** (codemagic.yaml이 이 이름을 찾음)
3. **팀 설정 → codemagic.yaml settings → Code signing identities**
   - **iOS certificates → Generate certificate**: `muffin-asc`로 **Apple Distribution** 인증서 생성
   - 개발자 사이트 **Profiles → +**(개인 개발자 계정이라 **계정 소유자만** 가능) → App Store Connect → App ID `kr.ai.muffin` → 위 인증서 선택 → 이름 `Muffin AppStore`
   - 다시 Codemagic **iOS provisioning profiles → Fetch profiles**에서 `Muffin AppStore` 추가
   - 빌드 때 `xcode-project use-profiles`가 이 인증서·프로파일로 서명함 (자동 생성은 되지 않으므로 위 과정을 한 번 해야 함)
4. **환경 변수 그룹 `muffin_env`** 생성 후 웹 빌드에 필요한 값 등록
   - `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`

### 푸시 알림 키 (APNs, 백엔드용)

1. **개발자 사이트 → Keys → +** → Apple Push Notifications service (APNs) 체크 → `.p8` 다운로드(한 번만 가능)
2. 백엔드 담당에게 **1:1로만** 전달해 서버 환경 변수에 넣음 (전달 후 메신저에서 삭제)
   - `APNS_PRIVATE_KEY`: `.p8` 파일 전체를 base64 한 줄로 (`base64 -i AuthKey_XXXX.p8 | tr -d '\n'`)
   - `APNS_KEY_ID`: 키 ID, `APPLE_TEAM_ID`: 팀 ID, `APPLE_BUNDLE_ID`: `kr.ai.muffin`
3. 키가 여러 사람에게 퍼졌으면 출시 전에 Revoke 후 새로 발급

### 3. 빌드하고 아이폰에 설치

1. Codemagic에서 `iOS TestFlight` 워크플로를 `ios` 브랜치로 **Start build** ([브랜치 전략](branch-strategy.md))
2. 빌드가 끝나면 App Store Connect의 TestFlight에 자동 업로드됩니다(처리까지 수 분~수십 분).
3. 아이폰에 **TestFlight** 앱 설치 → 테스터로 초대받은 계정으로 로그인 → 머핀 설치
   - 팀원은 App Store Connect **TestFlight → 내부 테스트** 그룹에 추가

빌드 번호는 TestFlight 최신 번호 + 1로 자동 증가합니다. 앱 버전(1.0)은 출시 시 Xcode 프로젝트의 `MARKETING_VERSION`에서 올립니다.

## 앱 소셜 로그인 설정 (#266)

앱에서는 카카오·애플·구글 모두 각 SDK로 로그인하고, 받은 ID 토큰을 `POST /auth/{kakao|apple|google}`로 보냅니다.
웹은 구글만 지원합니다(카카오·애플은 백엔드가 앱에서 발급된 토큰만 받음).

| 항목   | 할 일                                                                                                   | 넣을 곳                                         |
| ------ | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 카카오 | 카카오 디벨로퍼스 > 플랫폼 > iOS에 번들 ID `kr.ai.muffin` 등록, 카카오 로그인·**OpenID Connect** 활성화 | 네이티브 앱 키 → `VITE_KAKAO_NATIVE_APP_KEY`    |
| 구글   | Google Cloud Console > 사용자 인증 정보 > OAuth 클라이언트 ID > **iOS** (번들 ID `kr.ai.muffin`) 생성   | iOS 클라이언트 ID → `VITE_GOOGLE_IOS_CLIENT_ID` |
| 애플   | Apple Developer > Identifiers > `kr.ai.muffin`에 **Sign in with Apple** 체크                            | 코드 설정 완료 (`App/App.entitlements`)         |
| 백엔드 | 구글 토큰 검증에 iOS 클라이언트 ID도 허용 (앱 로그인 토큰의 aud가 iOS 클라이언트 ID)                    | 백엔드 환경 변수                                |

- 두 값은 `codemagic.yaml`의 `vars`에 들어 있습니다(앱에 그대로 들어가는 공개 값). 웹 빌드 값과 함께 앱 코드에 들어가고, `codemagic.yaml`이 Info.plist의 로그인 복귀 주소(URL scheme)에도 넣어 줍니다.
- 애플 계정 회원 탈퇴 시 앱이 애플 로그인을 한 번 더 띄워 받은 `authorizationCode`를 탈퇴 API에 보냅니다.

## iOS 의존성 관리: SPM

Capacitor 8 기본값인 **Swift Package Manager(SPM)** 를 사용합니다. CocoaPods는 필요 없습니다.
네이티브 플러그인(소셜 로그인, 푸시 등)을 추가할 때는 SPM 지원 여부를 먼저 확인하세요.

## Safe Area 방침

- `ios.contentInset: "never"`: WebView가 상태바·홈 인디케이터 영역까지 화면 전체를 씁니다.
- Safe Area는 CSS로 처리합니다(`viewport-fit=cover` + `env(safe-area-inset-*)`) → **#271**
- #271 적용 전에 실행하면 상단이 상태바에 겹치는 것이 정상입니다.

## 후속 작업 (별도 이슈)

- 앱 아이콘(1024×1024)·스플래시 디자인 에셋 반영
- Safe Area CSS 대응: #271
- 네이티브 소셜 로그인(구글 #266, 애플, 카카오)
- 푸시 알림(APNs)
