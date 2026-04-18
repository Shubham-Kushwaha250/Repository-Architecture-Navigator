export function ResultsDashboard() {
  return (
    <section>
      <h2 className="h4 mb-3">Results dashboard</h2>
      <p className="text-muted small mb-4">
        Placeholder sections for future analysis output.
      </p>
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h3 className="h5 card-title text-success">Strengths</h3>
              <p className="card-text text-muted small mb-0">
                Analysis strengths will appear here after processing.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h3 className="h5 card-title text-warning">Weaknesses</h3>
              <p className="card-text text-muted small mb-0">
                Areas to improve will be summarized here.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h3 className="h5 card-title text-primary">Improvement Plan</h3>
              <p className="card-text text-muted small mb-0">
                Actionable next steps will be listed here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
