import type { LegalDocument } from "../legalDocumentTypes";

export const termsDocument: LegalDocument = {
  title: "이용약관",
  intro: [
    {
      type: "paragraph",
      text: '머핀(이하 "회사")이 제공하는 서비스를 이용해 주셔서 감사합니다. 서비스 이용 전 아래 약관을 확인해 주세요.',
    },
  ],
  chapters: [
    {
      title: "제1장 총칙",
      sections: [
        {
          title: "제1조 (목적)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: '이 약관은 머핀(이하 "회사")이 제공하는 금융교육 서비스 "머핀(Muffin)"(이하 "서비스")의 이용과 관련하여 회사와 회원 사이의 권리·의무 및 책임사항, 그 밖에 필요한 사항을 정하는 것을 목적으로 합니다.',
            },
          ],
        },
        {
          title: "제2조 (용어의 정의)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: '"서비스"란 회사가 모바일 애플리케이션을 통해 제공하는 금융 뉴스 열람, 퀴즈, 모의투자, 통계·랭킹, 캐릭터 및 이에 부수하는 일체의 기능을 말합니다.',
                  number: 1,
                  children: [],
                },
                {
                  text: '"회원"이란 이 약관에 동의하고 소셜 로그인으로 가입하여 서비스를 이용하는 사람을 말합니다.',
                  number: 2,
                  children: [],
                },
                {
                  text: '"모의투자"란 실제 자금이나 금융상품의 거래 없이, 서비스 안에서 회사가 부여한 가상의 투자금으로 투자를 체험하는 기능을 말합니다.',
                  number: 3,
                  children: [],
                },
                {
                  text: '"모의투자 자산"이란 모의투자에 사용되는 서비스 내 가상의 수치로서 현금, 포인트, 그 밖의 재산적 가치로 교환되지 않는 것을 말합니다.',
                  number: 4,
                  children: [],
                },
                {
                  text: '"콘텐츠"란 서비스 안에서 제공되는 뉴스 정보, 용어 해설, 퀴즈, 해설카드, 통계 등 글·이미지·데이터 일체를 말합니다.',
                  number: 5,
                  children: [],
                },
                {
                  text: '"랭킹"이란 회원의 모의투자 성과 등을 기준으로 서비스 안에서 순위를 보여 주는 기능을 말합니다.',
                  number: 6,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제3조 (약관의 게시와 개정)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: '회사는 이 약관의 내용을 회원이 쉽게 확인할 수 있도록 앱 안의 "이용약관" 화면에 게시합니다.',
                  number: 1,
                  children: [],
                },
                {
                  text: "회사는 관련 법령을 위반하지 않는 범위에서 이 약관을 개정할 수 있습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "약관을 개정하는 경우 적용일자와 개정 사유를 밝혀 적용일 7일 전부터 앱 공지로 알립니다. 다만 회원에게 불리하거나 중요한 내용을 바꾸는 경우에는 30일 전부터 알리고, 앱 안 알림 등으로 개별 안내합니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: '회사가 개정 약관을 알리면서 "적용일까지 거부 의사를 밝히지 않으면 동의한 것으로 본다"는 내용을 함께 안내했는데도 회원이 적용일까지 거부 의사를 밝히지 않으면 개정 약관에 동의한 것으로 봅니다.',
                  number: 4,
                  children: [],
                },
                {
                  text: "회원이 개정 약관에 동의하지 않으면 서비스 이용을 중단하고 탈퇴할 수 있습니다.",
                  number: 5,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제4조 (약관 외 준칙)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "이 약관에서 정하지 않은 사항은 「약관의 규제에 관한 법률」, 「전자상거래 등에서의 소비자보호에 관한 법률」, 「개인정보 보호법」 등 관련 법령과 상관례에 따릅니다.",
            },
          ],
        },
        {
          title: "제5조 (서비스의 성격과 투자 관련 유의사항)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "서비스는 금융 지식을 쉽게 익히도록 돕는 교육·체험 목적의 서비스입니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "서비스에서 제공하는 콘텐츠와 모의투자 결과는 특정 금융상품의 매수·매도를 권유하거나 투자 자문·일임을 하는 것이 아니며, 회사는 「자본시장과 금융투자업에 관한 법률」상 투자자문업·투자일임업·유사투자자문업을 영위하지 않습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "모의투자의 수익률과 순위는 실제 투자 성과를 보장하거나 예측하지 않습니다. 실제 시장에는 거래 비용, 세금, 유동성, 체결 가격 차이 등이 있어 서비스의 결과와 다를 수 있습니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: "회원은 서비스의 정보를 참고하여 실제 투자를 하더라도 그 판단과 결과에 대한 책임이 회원 본인에게 있음을 확인합니다.",
                  number: 4,
                  children: [],
                },
                {
                  text: "모의투자 자산은 어떠한 경우에도 현금이나 재산적 가치로 환전·양도·상속할 수 없습니다.",
                  number: 5,
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "제2장 이용계약",
      sections: [
        {
          title: "제6조 (이용계약의 체결)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "이용계약은 가입하려는 사람이 이 약관과 개인정보처리방침의 내용에 동의하고, 카카오·애플·구글 계정 중 하나로 소셜 로그인을 통해 가입 신청을 한 뒤 회사가 이를 승낙하면 체결됩니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "서비스는 만 14세 이상만 가입할 수 있습니다. 만 14세 미만의 아동은 가입할 수 없으며, 가입 사실이 확인되면 회사는 이용계약을 해지하고 정보를 삭제할 수 있습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 다음 각 호에 해당하는 신청에 대해서는 승낙하지 않거나 사후에 이용계약을 해지할 수 있습니다.",
                  number: 3,
                  children: [
                    {
                      type: "list",
                      ordered: false,
                      items: [
                        {
                          text: "타인의 계정이나 정보를 도용한 경우",
                          children: [],
                        },
                        {
                          text: "허위 정보를 입력하거나 필수 항목을 입력하지 않은 경우",
                          children: [],
                        },
                        {
                          text: "이전에 이 약관 위반으로 이용이 제한되거나 영구 제한된 사람이 다시 신청한 경우",
                          children: [],
                        },
                        {
                          text: "그 밖에 관련 법령이나 이 약관을 위반하거나 서비스 운영에 중대한 지장을 줄 우려가 있는 경우",
                          children: [],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "소셜 로그인 제공자(카카오, 애플, 구글)의 계정 상태나 인증 정책 변경, 장애로 로그인이 제한되는 경우 그 제공자의 약관과 정책이 함께 적용됩니다.",
                  number: 4,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제7조 (회원 정보의 관리와 변경)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원은 앱의 마이페이지에서 닉네임 등 변경 가능한 정보를 수정할 수 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회원은 자신의 소셜 계정과 단말기를 직접 관리해야 하며, 이를 제3자가 사용하게 하여 생긴 손해에 대하여 회사에 책임을 물을 수 없습니다. 다만 회사의 고의 또는 과실이 있는 경우는 그렇지 않습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회원은 계정이 도용되거나 제3자가 무단으로 사용하는 것을 알게 되면 즉시 회사에 알려야 하고, 회사는 확인 후 필요한 조치를 합니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "제3장 서비스의 이용",
      sections: [
        {
          title: "제8조 (서비스의 내용과 변경)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 회원에게 다음의 서비스를 제공합니다.",
                  number: 1,
                  children: [
                    {
                      type: "list",
                      ordered: false,
                      items: [
                        {
                          text: "금융·경제 뉴스 열람과 용어 해설",
                          children: [],
                        },
                        {
                          text: "뉴스 기반 퀴즈와 해설",
                          children: [],
                        },
                        {
                          text: "모의투자와 투자 성향 분류",
                          children: [],
                        },
                        {
                          text: "수익 통계와 랭킹",
                          children: [],
                        },
                        {
                          text: "캐릭터 및 이용 습관(연속 이용 등) 관련 기능",
                          children: [],
                        },
                        {
                          text: "투자 마감 안내 등 푸시 알림",
                          children: [],
                        },
                        {
                          text: "그 밖에 회사가 추가하거나 제휴를 통해 제공하는 서비스",
                          children: [],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "서비스는 별도 요금 없이 무료로 제공됩니다. 회사가 유료 서비스를 도입하려는 경우에는 도입 전에 가격과 결제 조건을 앱 공지로 알리고 별도의 약관 또는 개정 약관에 대한 동의를 받습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 운영상·기술상 필요에 따라 서비스의 전부 또는 일부를 변경할 수 있으며, 회원에게 불리한 중요한 변경은 사전에 공지합니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제9조 (서비스 제공의 중단)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 시스템 점검·교체, 장애, 통신 두절, 천재지변, 외부 서비스(클라우드, 뉴스 제공처, 소셜 로그인 제공자 등)의 장애로 서비스 제공이 어려운 경우 서비스를 일시 중단할 수 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "예정된 점검 등으로 서비스를 중단하는 경우 사전에 앱 공지로 알립니다. 부득이하게 사전 공지가 어려운 경우에는 사후에 지체 없이 알립니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사가 서비스를 완전히 종료하려는 경우에는 종료일 30일 전까지 앱 공지로 알리고, 회원의 정보 처리 방법을 함께 안내합니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제10조 (모의투자 이용 규칙)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "모의투자는 회사가 정한 방식과 시간 안에서만 이용할 수 있으며, 투자 마감 시각 이후에는 해당 회차의 투자를 변경할 수 없습니다. 구체적인 마감 시각, 투자 단위, 투자 가능 종목·분류 등은 서비스 화면에 안내한 바에 따릅니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "모의투자의 수익 계산과 정산은 회사가 정한 기준과 시점에 따라 이루어지며, 시세 지연, 데이터 제공처 오류, 시스템 장애 등이 있으면 정산 결과가 지연되거나 정정될 수 있습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 오류가 확인되면 모의투자 결과, 자산 수치, 랭킹을 바로잡을 수 있으며, 이 경우 사유를 앱 공지 또는 알림으로 알립니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: "투자 성향 분류 결과는 서비스 안에서의 투자 기록을 바탕으로 한 참고용 정보이며, 회원의 실제 투자 성향이나 적합성을 판단하는 것이 아닙니다.",
                  number: 4,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제11조 (랭킹과 닉네임의 공개)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "랭킹에는 회원이 설정한 닉네임, 순위, 모의투자 성과 등이 다른 회원에게 공개됩니다. 회원은 닉네임에 실명, 연락처 등 개인을 알아볼 수 있는 정보를 넣지 않도록 유의해야 합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회사는 랭킹 산정 기준과 집계 주기를 서비스 화면에 안내하며, 부정 이용이 확인된 회원은 랭킹에서 제외할 수 있습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "랭킹에 따른 금전적 보상은 없습니다. 회사가 별도로 이벤트를 진행하는 경우 그 조건은 이벤트 안내에 따릅니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제12조 (콘텐츠의 제공과 정확성)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "용어 해설, 해설카드 등 일부 콘텐츠는 인공지능(AI) 기술로 자동 생성되거나 요약될 수 있습니다. 이러한 콘텐츠는 서비스 화면에 AI가 생성했다는 사실을 표시합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "자동 생성된 콘텐츠와 요약은 원문과 다르거나 오류가 있을 수 있으므로 회원은 중요한 판단을 하기 전에 원문과 공식 자료를 확인해야 합니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 콘텐츠의 정확성·완전성·최신성을 위해 노력하나, 위 사정 때문에 발생하는 오류까지 보증하지는 않습니다. 다만 회사에 고의 또는 중대한 과실이 있는 경우는 그렇지 않습니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: "회원은 오류를 발견하면 고객센터 또는 앱의 문의 기능으로 알릴 수 있고, 회사는 확인 후 수정합니다.",
                  number: 4,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제13조 (푸시 알림과 정보 전송)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 투자 마감 안내, 퀴즈·뉴스 안내, 공지, 서비스 변경 등 서비스 운영에 필요한 알림을 앱 푸시로 보낼 수 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회원은 기기 설정 또는 앱의 알림 설정에서 알림 수신을 언제든 끄거나 동의를 철회할 수 있습니다. 다만 약관 변경, 보안, 서비스 중단 등 회원의 권리에 관한 중요한 공지는 알림 설정과 관계없이 앱 안에서 확인할 수 있게 합니다.",
                  number: 2,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제14조 (저작권 및 이용 허락)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "서비스와 콘텐츠에 대한 저작권과 지식재산권은 회사 또는 정당한 권리자에게 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회원은 서비스를 개인적·비상업적 목적으로만 이용할 수 있으며, 회사의 사전 동의 없이 서비스와 콘텐츠를 복제, 전송, 배포, 가공, 판매하거나 크롤링·스크래핑 등 자동화된 방법으로 수집해서는 안 됩니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 서비스 개선과 통계 작성을 위해 회원의 서비스 이용 기록을 개인을 알아볼 수 없는 형태로 가공하여 이용할 수 있습니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "제4장 회원과 회사의 의무",
      sections: [
        {
          title: "제15조 (회사의 의무)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 관련 법령과 이 약관이 금지하거나 공서양속에 반하는 행위를 하지 않으며, 안정적으로 서비스를 제공하기 위해 노력합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회사는 회원의 개인정보를 보호하기 위해 보안 체계를 갖추고, 개인정보처리방침을 공개하고 지킵니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 회원의 의견이나 불만이 정당하다고 인정되면 지체 없이 처리합니다. 처리가 어려운 경우에는 그 사유와 일정을 알립니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제16조 (회원의 의무와 금지행위)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: "회원은 다음 행위를 해서는 안 됩니다.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "타인의 계정·정보 도용, 허위 정보 입력",
                  number: 1,
                  children: [],
                },
                {
                  text: "복수의 계정을 만들어 랭킹·성과를 조작하는 행위, 매크로·자동화 프로그램 등으로 퀴즈·모의투자를 처리하는 행위",
                  number: 2,
                  children: [],
                },
                {
                  text: "서비스의 오류나 허점을 고의로 악용하여 모의투자 자산이나 순위를 부당하게 얻는 행위",
                  number: 3,
                  children: [],
                },
                {
                  text: "서비스의 소스코드·데이터를 역설계, 디컴파일, 해킹하거나 서버·네트워크에 과도한 부하를 주는 행위",
                  number: 4,
                  children: [],
                },
                {
                  text: "다른 회원이나 제3자의 명예를 훼손하거나 불쾌감을 주는 닉네임을 사용하는 행위",
                  number: 5,
                  children: [],
                },
                {
                  text: "서비스를 이용하여 특정 금융상품을 홍보하거나 투자를 권유하는 행위, 유사수신 또는 투자 사기 등 불법 행위",
                  number: 6,
                  children: [],
                },
                {
                  text: "서비스와 콘텐츠를 회사의 동의 없이 상업적으로 이용하는 행위",
                  number: 7,
                  children: [],
                },
                {
                  text: "그 밖에 관련 법령, 이 약관, 서비스 안내에 위반하는 행위",
                  number: 8,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제17조 (이용 제한)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원이 제16조를 위반하면 회사는 경고, 랭킹 제외, 기능 이용 일시 제한, 이용계약 해지의 순서로 조치할 수 있습니다. 다만 위반의 정도가 중대하거나 고의적이면 단계를 건너뛸 수 있습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회사는 조치 전에 그 사유와 기간을 회원에게 알립니다. 긴급한 사유가 있는 경우에는 먼저 조치하고 사후에 알립니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회원은 조치에 이의가 있으면 알림을 받은 날부터 14일 안에 고객센터에 이의를 제기할 수 있고, 회사는 확인 후 결과를 알립니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "제5장 계약 해지와 책임",
      sections: [
        {
          title: "제18조 (회원 탈퇴와 정보의 처리)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원은 앱의 마이페이지에서 언제든지 탈퇴할 수 있으며, 회사는 지체 없이 처리합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "탈퇴하면 모의투자 기록, 퀴즈·뉴스 기록, 캐릭터, 랭킹 이력 등 회원의 서비스 이용 정보는 삭제되고 복구할 수 없습니다. 탈퇴 전에 이 내용이 안내됩니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회원 정보는 개인정보처리방침에서 정한 기간과 방법에 따라 처리합니다. 법령에 따라 보관해야 하는 정보와 부정 이용 방지에 필요한 최소한의 정보는 정해진 기간 동안 분리하여 보관한 뒤 파기합니다.",
                  number: 3,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제19조 (책임의 제한)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회사는 천재지변, 전쟁, 통신망·클라우드 등 외부 서비스의 장애, 제3자의 불법 행위 등 회사가 합리적으로 통제할 수 없는 사유로 서비스를 제공하지 못한 경우에는 책임을 지지 않습니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회사는 회원의 귀책 사유로 생긴 서비스 이용 장애에 대해 책임을 지지 않습니다.",
                  number: 2,
                  children: [],
                },
                {
                  text: "회사는 회원이 서비스의 정보를 믿고 한 실제 투자 등의 결과에 대하여 책임을 지지 않습니다. 이는 제5조에 따른 것입니다.",
                  number: 3,
                  children: [],
                },
                {
                  text: "회사는 무료로 제공하는 서비스와 관련하여 관련 법령에서 달리 정하지 않는 한 책임을 지지 않습니다. 다만 회사의 고의 또는 중대한 과실로 회원에게 손해가 생긴 경우에는 그렇지 않습니다.",
                  number: 4,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제20조 (개인정보의 보호)",
          subheading: false,
          body: [
            {
              type: "paragraph",
              text: '회사는 회원의 개인정보를 보호하기 위해 관련 법령을 지키며, 개인정보의 수집·이용·보관·파기에 관한 사항은 별도의 "개인정보처리방침"에 따릅니다.',
            },
          ],
        },
        {
          title: "제21조 (고객 문의와 피해 구제)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "회원은 서비스 이용 중 불편이나 의견이 있으면 앱의 문의 기능 또는 아래 연락처로 문의할 수 있습니다.",
                  number: 1,
                  children: [
                    {
                      type: "list",
                      ordered: false,
                      items: [
                        {
                          text: "고객센터 이메일: moneypin.team@gmail.com",
                          children: [],
                        },
                        {
                          text: "운영 시간: 평일 10:00~18:00 (토요일, 일요일 및 공휴일 제외)",
                          children: [],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "회사는 접수한 문의를 원칙적으로 영업일 기준 3일 이내에 답변합니다. 다만, 문의 내용의 확인이나 처리를 위해 추가 시간이 필요한 경우 회원에게 그 사유와 예상 처리 일정을 안내합니다.",
                  number: 2,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          title: "제22조 (준거법과 관할)",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: true,
              items: [
                {
                  text: "이 약관과 서비스 이용에 관한 분쟁에는 대한민국 법을 적용합니다.",
                  number: 1,
                  children: [],
                },
                {
                  text: "회사와 회원 사이에 소송이 필요한 경우 「민사소송법」에서 정한 관할법원에서 진행합니다.",
                  number: 2,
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
              type: "paragraph",
              text: "이 약관은 2026.12.30부터 시행합니다.",
            },
          ],
        },
        {
          title: "서비스 운영 정보",
          subheading: false,
          body: [
            {
              type: "list",
              ordered: false,
              items: [
                {
                  text: "서비스명: 머핀(Muffin)",
                  children: [],
                },
                {
                  text: "운영자: 서예은",
                  children: [],
                },
                {
                  text: "이메일: moneypin.team@gmail.com",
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
