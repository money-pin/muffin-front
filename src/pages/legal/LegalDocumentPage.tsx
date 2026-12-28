import { useNavigate } from "react-router-dom";
import TopBar from "@/components/common/TopBar";
import LegalDocumentContent from "./LegalDocumentContent";
import { legalDocuments, type LegalDocumentKind } from "./legalDocuments";

export default function LegalDocumentPage({
  kind,
}: {
  kind: LegalDocumentKind;
}) {
  const navigate = useNavigate();
  const goBack = () => {
    if (
      typeof window.history.state?.idx === "number" &&
      window.history.state.idx > 0
    ) {
      void navigate(-1);
    } else {
      void navigate("/login", { replace: true });
    }
  };
  return (
    <>
      <div className="sticky top-[var(--safe-top)] z-30 bg-white">
        <TopBar title={legalDocuments[kind].title} showBack onBack={goBack} />
      </div>
      <main className="mx-auto w-full max-w-[393px] px-5 pt-7 pb-[calc(3rem+env(safe-area-inset-bottom))]">
        <LegalDocumentContent kind={kind} />
      </main>
    </>
  );
}
