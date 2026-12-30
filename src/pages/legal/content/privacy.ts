import type { LegalDocument } from "../legalDocumentTypes";

export const privacyDocument: LegalDocument = {
  title: "개인정보처리방침",
  intro: [
    {
      type: "paragraph",
      text: '머핀(이하 "회사")은 "머핀(Muffin)" 서비스를 제공하면서 「개인정보 보호법」 등 관련 법령에 따라 회원의 개인정보를 보호하고, 이와 관련한 고충을 신속하게 처리하기 위해 다음과 같이 개인정보처리방침을 정합니다.',
    },
  ],
  chapters: [
    {
      sections: [
        {
          title: "제1조 (개인정보의 처리 목적)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 다음의 목적을 위해 개인정보를 처리합니다. 처리한 개인정보는 아래 목적 외의 용도로는 이용하지 않으며, 목적이 바뀌는 경우에는 법에 따라 별도의 동의를 받는 등 필요한 조치를 합니다.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원 가입 및 관리: 소셜 로그인을 통한 본인 식별, 회원 자격 유지·관리, 부정 이용 방지, 만 14세 미만 가입 방지, 탈퇴 처리",
                  number: 1,
                  children: [],
                },
                {
                  text: "서비스 제공: 뉴스·퀴즈·모의투자·통계·랭킹·캐릭터 등 기능 제공, 투자 성향 분류, 이용 기록 저장과 이어보기",
                  number: 2,
                  children: [],
                },
                {
                  text: "랭킹 운영: 닉네임과 모의투자 성과를 바탕으로 한 순위 산정과 표시",
                  number: 3,
                  children: [],
                },
                {
                  text: "알림 발송: 투자 마감 안내, 서비스 공지 등 푸시 알림 발송",
                  number: 4,
                  children: [],
                },
                {
                  text: "고객 문의 처리: 문의 확인, 답변, 불만 처리",
                  number: 5,
                  children: [],
                },
                {
                  text: "서비스 개선과 안정성 확보: 오류 분석, 이용 통계 작성, 기능 개선",
                  number: 6,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제2조 (처리하는 개인정보의 항목과 수집 방법)",
          subheading: false,
          body: [],
        },
        {
          title: "가. 회원 가입 시 (필수)",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "소셜 계정 고유 식별값, 로그인 제공자(카카오·애플·구글) 구분",
                  children: [],
                },
                {
                  text: "이메일 주소 (소셜 로그인 제공자가 전달하는 경우)",
                  children: [],
                },
                {
                  text: "닉네임 (회원이 직접 설정)",
                  children: [],
                },
                {
                  text: "만 14세 이상 확인 여부",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "나. 서비스 이용 과정에서 생성되는 정보 (필수)",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "캐릭터 유형, 투자 성향 분류 결과",
                  children: [],
                },
                {
                  text: "뉴스 열람 기록, 퀴즈 풀이·정답 기록",
                  children: [],
                },
                {
                  text: "모의투자 내역(투자 선택, 정산 결과), 모의투자 자산, 수익률, 랭킹 순위",
                  children: [],
                },
                {
                  text: "연속 이용 기록 등 서비스 내 활동 이력",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "다. 알림 수신 시 (선택 동의 기준)",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "푸시 알림 발송용 기기 토큰",
                  children: [],
                },
                {
                  text: "알림 수신 여부 설정값",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "라. 서비스 이용 과정에서 자동으로 수집되는 정보",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "기기 정보(기기 모델, 운영체제 종류·버전), 앱 버전, 언어 설정",
                  children: [],
                },
                {
                  text: "접속 일시, IP 주소, 서비스 이용 기록, 오류·충돌 기록",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "마. 고객 문의 시",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "문의 내용, 회신용 이메일 주소, 첨부 파일(회원이 직접 첨부한 경우)",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "바. 수집 방법",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "소셜 로그인 연동, 회원의 직접 입력, 서비스 이용 과정에서의 자동 생성·수집",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "사. 수집하지 않는 정보",
          subheading: true,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "회사는 실명, 휴대전화번호, 주민등록번호, 금융 계좌·카드 번호, 위치 정보를 수집하지 않습니다. 모의투자는 실제 금융 거래와 연결되어 있지 않습니다.",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제3조 (개인정보의 처리 및 보유 기간)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 법령에 따른 보유 기간 또는 회원으로부터 개인정보를 수집할 때 안내한 보유 기간 안에서 개인정보를 처리·보유하며, 보유 목적이 달성되면 지체 없이 파기합니다.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원 정보와 서비스 이용 기록(제2조 가·나): 회원 탈퇴 시까지, 탈퇴 즉시 파기(아래 2호 제외)",
                  number: 1,
                  children: [],
                },
                {
                  text: "재가입 제한 확인용 이메일: 탈퇴 후 30일 동안 분리 보관한 뒤 파기",
                  number: 2,
                  children: [],
                },
                {
                  text: "푸시 기기 토큰: 알림 수신 해제, 회원 탈퇴 또는 토큰 만료 시까지",
                  number: 3,
                  children: [],
                },
                {
                  text: "고객 문의 기록: 문의 처리 완료 후 30일",
                  number: 4,
                  children: [],
                },
                {
                  text: "접속 기록(로그인 기록, IP 주소 등): 「통신비밀보호법」에 따라 3개월",
                  number: 5,
                  children: [],
                },
                {
                  text: "개인정보처리시스템 접속기록: 「개인정보의 안전성 확보조치 기준」에 따라 1년 이상 (처리하는 정보주체 수 등 요건에 해당하면 2년 이상)",
                  number: 6,
                  children: [],
                },
                {
                  text: "그 밖에 다른 법령에서 보관을 정한 경우에는 해당 법령이 정한 기간",
                  number: 7,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제4조 (만 14세 미만 아동의 개인정보 처리)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "서비스는 만 14세 이상만 가입할 수 있으며, 회사는 만 14세 미만 아동의 개인정보를 수집하지 않습니다. 만 14세 미만 아동이 가입한 사실을 알게 되면 해당 계정과 개인정보를 지체 없이 삭제합니다.",
            },
          ],
        },
        {
          title: "제5조 (개인정보의 제3자 제공)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 회원의 개인정보를 제1조에서 정한 목적 범위 안에서만 처리하며, 회원의 동의, 법률의 특별한 규정 등 「개인정보 보호법」 제17조에 해당하는 경우에만 개인정보를 제3자에게 제공합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "현재 회사는 회원의 개인정보를 제3자에게 제공하지 않습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "랭킹 기능에서 회원의 닉네임, 순위, 모의투자 성과가 다른 회원에게 보이는 것은 제3자 제공이 아니라 서비스 화면에서의 공개입니다. 회원은 닉네임에 개인을 알아볼 수 있는 정보를 넣지 않도록 유의해야 합니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제6조 (개인정보 처리의 위탁)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 원활한 서비스 제공을 위해 다음과 같이 개인정보 처리 업무를 위탁합니다. 위탁 계약 시 개인정보가 안전하게 처리되도록 필요한 사항을 정하고 수탁자를 관리·감독합니다.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "서버·데이터베이스 운영(클라우드): 남윤성  / 위탁 업무: 서비스 데이터 저장·운영",
                  children: [],
                },
                {
                  text: "푸시 알림 발송: 한서경 / 위탁 업무: 알림 메시지 발송",
                  children: [],
                },
                {
                  text: "이용 통계·오류 분석: 황윤재 / 위탁 업무: 이용 통계 수집, 오류 분석",
                  children: [],
                },
                {
                  text: "수탁자와 위탁 업무가 바뀌면 이 방침을 개정하여 알립니다.",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제6조의2 (개인정보의 국외 이전)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 이용 통계 분석을 위해 다음과 같이 개인정보를 국외로 이전합니다.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "이전받는 자: Google LLC (Google Analytics) / 연락처: googlekrsupport@google.com",
                  children: [],
                },
                {
                  text: "이전되는 국가: 미국 등 Google이 데이터센터를 운영하는 국가",
                  children: [],
                },
                {
                  text: "이전 일시와 방법: 서비스를 이용할 때마다 네트워크를 통해 전송",
                  children: [],
                },
                {
                  text: "이전 항목: 앱에서 만든 무작위 이용자 식별값, 화면 조회·기능 이용 기록(퀴즈·모의투자·뉴스 이용 등), 로그인 방식, 머핀 캐릭터 유형, 기기·운영체제 정보, 접속 지역(IP 주소에서 추정, IP 주소 자체는 기록·저장하지 않음). 닉네임 등 회원을 직접 알아볼 수 있는 정보는 보내지 않습니다.",
                  children: [],
                },
                {
                  text: "이전 목적: 이용 통계 작성과 서비스 개선",
                  children: [],
                },
                {
                  text: "보유·이용 기간: Google Analytics 데이터 보관 설정에 따라 수집일로부터 2개월 후 삭제",
                  children: [],
                },
                {
                  text: "거부 방법과 효과: 국외 이전을 원하지 않으면 개인정보 보호책임자에게 요청하거나 회원 탈퇴를 할 수 있습니다. 이용 통계 전송은 서비스 이용에 필수적이지 않으므로, 요청 시 회사는 지체 없이 조치합니다.",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제7조 (개인정보의 파기 절차와 방법)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 보유 기간이 끝나거나 처리 목적이 달성되는 등 개인정보가 불필요하게 되면 지체 없이 파기합니다. 법령에 따라 보관해야 하는 경우에는 다른 개인정보와 분리하여 보관합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "전자적 파일은 복구·재생할 수 없는 방법으로 영구 삭제하고, 출력물 등은 분쇄 또는 소각합니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회원이 탈퇴하면 해당 회원의 서비스 이용 기록은 복구할 수 없도록 삭제됩니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제8조 (정보주체의 권리·의무와 행사 방법)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원은 회사에 대해 언제든지 다음의 권리를 행사할 수 있습니다.",
                  number: 1,
                  children: [
                    {
                      type: "list",
                      ordered: false,
                      items: [
                        {
                          text: "개인정보 열람 요구",
                          children: [],
                        },
                        {
                          text: "오류 등이 있는 경우 정정 요구",
                          children: [],
                        },
                        {
                          text: "삭제 요구",
                          children: [],
                        },
                        {
                          text: "처리 정지 요구",
                          children: [],
                        },
                        {
                          text: "개인정보 처리에 대한 동의 철회",
                          children: [],
                        },
                        {
                          text: "자동화된 결정에 대한 거부 또는 설명 요구 (투자 성향 분류, 랭킹 산정 등 자동으로 처리되는 결과에 대한 기준 설명 포함)",
                          children: [],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "권리 행사는 앱의 마이페이지 설정, 회사 이메일(moneypin.team@gmail.com) 등으로 할 수 있으며 회사는 지체 없이 조치합니다. 법정대리인이나 위임받은 사람을 통해서도 할 수 있으며, 이 경우 위임장 등 증빙을 제출해야 합니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "법령에서 정한 경우(다른 법령에서 수집 대상으로 명시된 개인정보 등)에는 정정·삭제 요구가 제한될 수 있습니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: "회원의 요구가 있으면 회사는 처리 결과를 10일 이내에 알립니다. 열람·정정·삭제·처리 정지 요구를 받아들이지 못하는 경우에는 그 사유를 알립니다.",
                  number: 4,
                  children: [],
                },
                {
                  text: "회원은 자신과 타인의 개인정보를 침해하지 않도록 주의할 의무가 있습니다.",
                  number: 5,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title:
            "제9조 (개인정보를 자동으로 수집하는 장치의 설치·운영 및 거부)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "서비스는 모바일 앱이므로 웹 쿠키 대신 기기 식별값, 앱 SDK, 로그 수집 기능을 사용하여 이용 기록과 오류 정보를 수집할 수 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회원은 기기 설정에서 알림 사용을 제한할 수 있습니다. 다만 기능을 제한하면 일부 서비스 이용이 어려울 수 있습니다.",
                  number: 2,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제10조 (행태정보의 수집·이용 및 거부)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 맞춤형 광고를 위해 온라인 행태정보를 수집하거나 제3자에게 제공하지 않습니다. 향후 이를 시작하는 경우에는 사전에 이 방침을 개정하고 필요한 동의 절차를 거칩니다.",
            },
          ],
        },
        {
          title: "제11조 (개인정보의 안전성 확보 조치)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 합니다.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "관리적 조치: 개인정보 취급자의 최소화와 정기 교육, 내부 관리계획 수립·시행",
                  number: 1,
                  children: [],
                },
                {
                  text: "기술적 조치: 개인정보처리시스템 접근 권한 관리와 접근 통제, 접속기록 보관·점검, 전송 구간 암호화(HTTPS), 중요 정보의 암호화 저장, 보안 업데이트",
                  number: 2,
                  children: [],
                },
                {
                  text: "물리적 조치: 서버 등 보관 장소의 접근 통제 (클라우드 사업자의 물리적 보안 체계 활용)",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제12조 (개인정보 보호책임자)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회사는 개인정보 처리에 관한 업무를 총괄하고 회원의 불만 처리와 피해 구제를 위해 아래와 같이 개인정보 보호책임자를 지정합니다.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "개인정보 보호책임자: 서예은",
                  children: [],
                },
                {
                  text: "연락처: moneypin.team@gmail.com",
                  children: [],
                },
                {
                  text: "회원은 서비스 이용 중 발생한 모든 개인정보 보호 관련 문의, 불만 처리, 피해 구제 등을 위 연락처로 문의할 수 있으며, 회사는 지체 없이 답변하고 처리합니다.",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제13조 (권익침해 구제 방법)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회원은 개인정보 침해로 인한 구제를 받기 위해 아래 기관에 분쟁 해결이나 상담을 신청할 수 있습니다.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)",
                  children: [],
                },
                {
                  text: "개인정보침해신고센터: 국번 없이 118 (privacy.kisa.or.kr)",
                  children: [],
                },
                {
                  text: "대검찰청 사이버수사과: 국번 없이 1301 (www.spo.go.kr)",
                  children: [],
                },
                {
                  text: "경찰청 사이버범죄 신고시스템: 국번 없이 182 (ecrm.police.go.kr)",
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제14조 (개인정보처리방침의 변경)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "이 방침은 법령·정책 또는 서비스의 변경에 따라 개정될 수 있으며, 개정 시 시행일 7일 전부터 앱 공지로 알립니다. 수집 항목, 이용 목적, 보유 기간, 제3자 제공·위탁·국외 이전 등 회원의 권리에 중요한 영향을 미치는 변경은 시행일 30일 전부터 알립니다.",
                  number: 1,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "부칙",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "이 방침은 2026.12.30부터 시행합니다.",
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
