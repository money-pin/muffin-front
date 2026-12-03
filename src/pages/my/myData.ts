// 화면 구현 확인용 임시 값 — 실제 데이터는 추후 API 연동 시 반영
// 캐릭터는 온보딩에서 정해진 값(@/lib/character)을 사용하므로 여기 두지 않음
export const MY_USER = {
  nickname: "예은",
  streakDays: 5,
};

// 일~토 순서, true = 학습 완료한 요일 (오늘은 목요일 가정)
export const MY_WEEK_CHECKS = [true, true, true, true, true, false, false];
export const MY_TODAY_INDEX = 4;

// 닉네임 중복 검사 목데이터 — API 연동 전 임시
export const TAKEN_NICKNAMES = ["투자 초보", "머핀"];

export const APP_VERSION = "1.0.0";

// 설정 > 고객 문의 (구글폼 응답 링크)
export const CUSTOMER_INQUIRY_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdXWwE6oQerfLSx93T4mOcIFOJePU_Yof6CDsp_O6DXdVGoiA/viewform";
