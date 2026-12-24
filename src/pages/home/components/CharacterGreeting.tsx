import { useState } from "react";

import characterShadow from "@/assets/character-shadow.svg";
import CharacterAvatar from "@/components/common/CharacterAvatar";
import type { CharacterVariant } from "@/lib/character";
import type { HomeGreetingMessageGroups } from "@/pages/home/homeData";

interface CharacterGreetingProps {
  message: string;
  messageGroups: HomeGreetingMessageGroups;
  variant: CharacterVariant;
}

type MessageGroupKey = keyof HomeGreetingMessageGroups;

const MESSAGE_GROUP_KEYS: MessageGroupKey[] = [
  "news",
  "quiz",
  "investment",
  "stats",
  "character",
  "habit",
];

const INITIAL_MESSAGE_INDICES: Record<MessageGroupKey, number> = {
  news: 0,
  quiz: 0,
  investment: 0,
  stats: 0,
  character: 0,
  habit: 0,
};

function getNextMessageIndex(currentIndex: number, length: number) {
  if (length <= 1) return 0;

  return (currentIndex + 1 + Math.floor(Math.random() * (length - 1))) % length;
}

// Figma Character Info: 말풍선(높이 40, 회색 테두리) + 꼬리 + 머핀 캐릭터(large) + 발밑 그림자 (#375)
// 캐릭터는 서버(mypage/home) 값을 사용해 홈·마이가 항상 일치하도록 한다.
export default function CharacterGreeting({
  message,
  messageGroups,
  variant,
}: CharacterGreetingProps) {
  const [interactionCount, setInteractionCount] = useState(0);
  const [messageIndices, setMessageIndices] = useState(INITIAL_MESSAGE_INDICES);
  const getGroupMessage = (key: MessageGroupKey) =>
    messageGroups[key][messageIndices[key]] ?? messageGroups[key][0] ?? message;
  const messages = [
    message,
    getGroupMessage("news"),
    getGroupMessage("quiz"),
    getGroupMessage("investment"),
    message,
    getGroupMessage("stats"),
    getGroupMessage("character"),
    getGroupMessage("habit"),
  ];
  const currentMessage = messages[interactionCount];

  const showNextMessage = () => {
    if (interactionCount < messages.length - 1) {
      setInteractionCount((count) => count + 1);
      return;
    }

    setMessageIndices((currentIndices) =>
      MESSAGE_GROUP_KEYS.reduce(
        (nextIndices, key) => ({
          ...nextIndices,
          [key]: getNextMessageIndex(
            currentIndices[key],
            messageGroups[key].length,
          ),
        }),
        { ...currentIndices },
      ),
    );
    setInteractionCount(0);
  };

  return (
    <div className="flex flex-col items-center">
      <div
        key={`message-${interactionCount}`}
        className="home-greeting-pop relative"
      >
        <div className="flex h-10 items-center justify-center rounded-[12px] border-[0.8px] border-neutral-100 bg-white px-4">
          <p className="text-body-14-md-tighter text-neutral-1000 whitespace-nowrap">
            {currentMessage}
          </p>
        </div>
        {/* 말풍선 꼬리: Figma Union 꼬리 부분. 본문 아래 테두리를 덮어 한 덩어리로 보이게 한다 */}
        <svg
          aria-hidden="true"
          width="19.126"
          height="15"
          viewBox="-0.4 0 19.126 15"
          className="absolute top-[calc(100%-0.8px)] left-[66%] -translate-x-1/2"
        >
          <path
            d="M0 0L5.527 12.07C6.953 15.18 11.373 15.18 12.799 12.07L18.326 0"
            fill="white"
            stroke="#E2E2E2"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      <button
        type="button"
        onClick={showNextMessage}
        aria-label="머핀의 다른 메시지 보기"
        className="focus-visible:outline-primary relative mt-[13px] rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {/* 발밑 그림자: Figma Ellipse 30 (84×20, 블러 포함 94.4×30.4). 캐릭터가 튀어도 그림자는 제자리 */}
        <img
          src={characterShadow}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[8.2px] left-1/2 h-[30.4px] w-[94.4px] max-w-none -translate-x-1/2"
          draggable={false}
        />
        <div
          key={`character-${interactionCount}`}
          className="home-character-bounce relative"
        >
          <CharacterAvatar size="large" variant={variant} />
        </div>
      </button>
    </div>
  );
}
