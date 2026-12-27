import { legalDocuments, type LegalDocumentKind } from "./legalDocuments";

import type { LegalBodyNode } from "./legalDocumentTypes";

function Body({ nodes }: { nodes: LegalBodyNode[] }) {
  return nodes.map((node, index) => {
    if (node.type === "paragraph")
      return (
        <p key={index} className="whitespace-pre-line">
          {node.text}
        </p>
      );
    const Tag = node.ordered ? "ol" : "ul";
    return (
      <Tag
        key={index}
        className={`${node.ordered ? "list-decimal" : "list-disc"} pl-[21px]`}
      >
        {node.items.map((item, itemIndex) => (
          <li key={itemIndex} value={node.ordered ? item.number : undefined}>
            {item.text}
            <Body nodes={item.children} />
          </li>
        ))}
      </Tag>
    );
  });
}

export default function LegalDocumentContent({
  kind,
}: {
  kind: LegalDocumentKind;
}) {
  const document = legalDocuments[kind];

  return (
    <article className="text-body-14-rg text-neutral-1000 [overflow-wrap:anywhere] break-words">
      <h1 className="sr-only">{document.title}</h1>
      <header className="flex flex-col gap-1">
        <p className="text-body-16-md">안내드립니다.</p>
        <Body nodes={document.intro} />
      </header>
      <div className="mt-8 flex flex-col gap-6">
        {document.chapters.map((chapter, chapterIndex) => (
          <div key={chapterIndex} className="flex flex-col gap-2">
            {chapter.title && (
              <h2 className="text-body-16-md">{chapter.title}</h2>
            )}
            <div className="flex flex-col">
              {chapter.sections.map((section, sectionIndex) => {
                const Heading =
                  chapter.title || section.subheading ? "h3" : "h2";
                return (
                  <section
                    key={sectionIndex}
                    className={`flex flex-col gap-2 ${sectionIndex === 0 ? "" : section.subheading ? "mt-2" : "mt-6"}`}
                  >
                    <Heading
                      className={
                        kind === "terms"
                          ? "text-body-14-md"
                          : section.subheading
                            ? "text-body-14-bd"
                            : "text-body-16-bd-tighter leading-[1.6] tracking-normal"
                      }
                    >
                      {section.title}
                    </Heading>
                    <Body nodes={section.body} />
                  </section>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
