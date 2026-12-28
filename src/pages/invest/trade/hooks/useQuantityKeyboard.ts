import { useEffect, useState } from "react";
import type { RefObject } from "react";

const KEYBOARD_OPEN_THRESHOLD = 120;
const KEYBOARD_CLOSE_THRESHOLD = 80;
const KEYBOARD_CLOSE_SETTLE_MS = 250;

// VisualViewport는 키보드가 화면을 덮는 브라우저와 화면을 줄이는 브라우저를
// 모두 지원한다. 핀치 줌은 키보드 높이로 취급하지 않는다.
export function useQuantityKeyboard(
  isEditing: boolean,
  inputRef: RefObject<HTMLInputElement | null>,
) {
  const [keyboard, setKeyboard] = useState({ inset: 0, isOpen: false });

  useEffect(() => {
    if (!isEditing) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const initialHeight = window.innerHeight;
    let frame = 0;
    let closeTimer = 0;
    let hasOpenedKeyboard = false;
    let lastInset = -1;
    let lastIsOpen = false;
    const publish = (inset: number, isOpen: boolean) => {
      if (lastInset === inset && lastIsOpen === isOpen) return;
      lastInset = inset;
      lastIsOpen = isOpen;
      setKeyboard((previous) =>
        previous.inset === inset && previous.isOpen === isOpen
          ? previous
          : { inset, isOpen },
      );
    };
    const clearCloseTimer = () => {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
    };
    const update = () => {
      clearCloseTimer();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (viewport.scale !== 1) return;
        const inset = Math.max(
          0,
          window.innerHeight - viewport.height - viewport.offsetTop,
        );
        // iOS는 입력창을 보이게 하려고 visual viewport를 위아래로 이동한다.
        // offsetTop은 위치 보정에만 쓰고, 키보드 열림 여부에서는 빼지 않는다.
        const keyboardHeight = initialHeight - viewport.height;
        // 작은 주소창 높이 변화는 키보드로 취급하지 않는다.
        const isOpen =
          keyboardHeight >
          (lastIsOpen ? KEYBOARD_CLOSE_THRESHOLD : KEYBOARD_OPEN_THRESHOLD);
        if (isOpen) {
          hasOpenedKeyboard = true;
          publish(inset, true);
        } else if (hasOpenedKeyboard) {
          // 키보드 애니메이션 중의 일시적인 높이 변화로 포커스를 끊지 않는다.
          closeTimer = window.setTimeout(() => {
            closeTimer = 0;
            if (
              viewport.scale !== 1 ||
              initialHeight - viewport.height > KEYBOARD_CLOSE_THRESHOLD
            )
              return;
            hasOpenedKeyboard = false;
            publish(0, false);
            if (document.activeElement === inputRef.current)
              inputRef.current?.blur();
          }, KEYBOARD_CLOSE_SETTLE_MS);
        } else {
          publish(0, false);
        }
      });
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      clearCloseTimer();
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isEditing, inputRef]);

  return {
    keyboardInset: isEditing ? keyboard.inset : 0,
    isKeyboardOpen: isEditing && keyboard.isOpen,
  };
}
