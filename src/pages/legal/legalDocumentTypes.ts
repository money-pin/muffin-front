export type LegalBodyNode =
  | { type: "paragraph"; text: string }
  | {
      type: "list";
      ordered: boolean;
      items: { text: string; number?: number; children: LegalBodyNode[] }[];
    };

export interface LegalDocument {
  title: string;
  intro: LegalBodyNode[];
  chapters: {
    title?: string;
    sections: { title: string; subheading: boolean; body: LegalBodyNode[] }[];
  }[];
}
