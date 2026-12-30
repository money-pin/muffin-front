// 연령 확인 (온보딩 닉네임 설정 전). 머핀은 만 14세 이상만 이용할 수 있다.
// 생년월일은 화면에서 나이 판단에만 쓰고 서버에 보내거나 저장하지 않는다.
export const MIN_AGE = 14;

// 숫자만 남겨 YYYY.MM.DD 모양으로 점을 넣는다 (최대 8자리)
export function formatBirthDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}.${digits.slice(4)}`;
  return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
}

export type BirthDate = { year: number; month: number; day: number };

// 완성된 YYYY.MM.DD를 실제 있는 날짜로 읽는다. 미래 날짜·1900년 이전은 거른다
export function parseBirthDate(
  value: string,
  today: Date = new Date(),
): BirthDate | null {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return null;
  if (year < 1900) return null;
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  if (date > startOfToday) return null;
  return { year, month, day };
}

// 만 나이: 올해 생일이 아직 안 지났으면 한 살 뺀다
export function getInternationalAge(
  birth: BirthDate,
  today: Date = new Date(),
): number {
  const month = today.getMonth() + 1;
  const day = today.getDate();
  const hadBirthday =
    month > birth.month || (month === birth.month && day >= birth.day);
  return today.getFullYear() - birth.year - (hadBirthday ? 0 : 1);
}

export function isOldEnough(birth: BirthDate, today: Date = new Date()) {
  return getInternationalAge(birth, today) >= MIN_AGE;
}
