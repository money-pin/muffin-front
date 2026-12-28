import { termsDocument } from "./content/terms";
import { privacyDocument } from "./content/privacy";

// 공개 페이지와 앱 내 링크에서 같은 기획 전달 문구를 사용한다.
export const legalDocuments = {
  terms: termsDocument,
  privacy: privacyDocument,
} as const;

export type LegalDocumentKind = keyof typeof legalDocuments;
