// A skeleton of the real layout: search box, bar, table rows.
export default function Loading() {
  return (
    <div className="eh-index" aria-busy="true">
      <div className="eh-skel" style={{ blockSize: "1.4rem", inlineSize: "10rem" }} />
      <div className="eh-skel" style={{ blockSize: "7rem" }} />
      <div className="eh-skel" style={{ blockSize: "1.75rem", inlineSize: "60%" }} />
      <div className="eh-box">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ display: "flex", gap: "0.6rem", padding: "0.4rem 0.6rem", borderBlockEnd: "1px solid var(--eh-line)" }}>
            <div className="eh-skel" style={{ inlineSize: "3.5rem", blockSize: "5.25rem", flex: "none" }} />
            <div style={{ flex: 1, display: "grid", gap: "0.4rem", alignContent: "start" }}>
              <div className="eh-skel" style={{ blockSize: "1rem", inlineSize: "70%" }} />
              <div className="eh-skel" style={{ blockSize: "0.8rem", inlineSize: "45%" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
