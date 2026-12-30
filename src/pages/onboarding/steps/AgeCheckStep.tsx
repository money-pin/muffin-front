import { useState } from "react";

import Button from "@/components/common/Button";
import TextField from "@/components/common/TextField";
import {
  formatBirthDateInput,
  isOldEnough,
  parseBirthDate,
} from "@/lib/ageCheck";

interface AgeCheckStepProps {
  onPass: () => void;
  onUnderage: () => void;
}

const HINT_TEXT = "입력한 생년월일은 연령 확인에만 사용해요.";
const INVALID_TEXT = "생년월일을 다시 확인해 주세요.";

// Figma 런칭 전 수정 > 연령 확인 (닉네임 설정 전)
export default function AgeCheckStep({
  onPass,
  onUnderage,
}: AgeCheckStepProps) {
  const [value, setValue] = useState("");
  const isComplete = value.length === 10;
  const birth = isComplete ? parseBirthDate(value) : null;
  const error = isComplete && !birth ? INVALID_TEXT : undefined;

  const submit = () => {
    if (!birth) return;
    if (isOldEnough(birth)) onPass();
    else onUnderage();
  };

  return (
    <div className="flex flex-1 flex-col px-5 pt-5 pb-[max(32px,var(--safe-bottom))]">
      <p className="text-heading-20-bd text-neutral-1000 break-keep">
        생년월일을 입력해 주세요.
      </p>

      <div className="mt-9">
        <TextField
          type="tel"
          placeholder="YYYY.MM.DD"
          hint={HINT_TEXT}
          error={error}
          maxLength={10}
          value={value}
          onChange={(v) => setValue(formatBirthDateInput(v))}
        />
      </div>

      <div className="mt-auto">
        <Button onClick={submit} disabled={!birth}>
          완료
        </Button>
      </div>
    </div>
  );
}
