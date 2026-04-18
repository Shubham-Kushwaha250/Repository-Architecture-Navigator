import { ResultsDashboard } from "@/components/ResultsDashboard";
import { UploadPage } from "@/components/UploadPage";

export default function Home() {
  return (
    <main className="container py-5">
      <header className="mb-5 text-center">
        <h1 className="display-6 fw-semibold">
          Interview Rejection Analysis
        </h1>
        <p className="text-muted mb-0">
          Upload audio for analysis. Files are encrypted on the server before
          storage.
        </p>
      </header>
      <UploadPage />
      <ResultsDashboard />
    </main>
  );
}
