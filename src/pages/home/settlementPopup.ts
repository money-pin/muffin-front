const SEEN_KEY = "muffin:investResultSeenDate";
const seenInMemory = new Set<string>();

export function hasSeenSettlement(accountId: string, date: string) {
  const key = `${SEEN_KEY}:${accountId}`;
  if (seenInMemory.has(`${key}:${date}`)) return true;
  try {
    return localStorage.getItem(key) === date;
  } catch {
    return false;
  }
}

export function markSettlementSeen(accountId: string, date: string) {
  const key = `${SEEN_KEY}:${accountId}`;
  seenInMemory.add(`${key}:${date}`);
  try {
    localStorage.setItem(key, date);
  } catch {
    /* 저장소가 없어도 현재 실행 중 중복 노출은 막는다. */
  }
}

// 호출자는 최신 조회 성공·완료 결과 존재 여부를 확인한다. 시각으로 정산을 추정하지 않는다.
export function shouldShowSettlementPopup(alreadySeen: boolean) {
  return !alreadySeen;
}
