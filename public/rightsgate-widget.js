/* AssetRights RightsGate web component. Read-only; no purchase or signature flow. */
(() => {
  const scriptOrigin = new URL(document.currentScript.src).origin;
  const mintPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  const css = `
    :host{display:block;color:var(--rightsgate-ink,#101d29);font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;max-width:640px}
    *{box-sizing:border-box}.panel{border:1px solid #c9d2cf;border-radius:14px;background:var(--rightsgate-surface,#f5f3ee);padding:22px;box-shadow:0 10px 28px #101d2912}
    .eyebrow{font-size:11px;font-weight:750;letter-spacing:.14em;color:var(--rightsgate-accent,#087f70)}.top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
    h2{font:600 clamp(22px,4vw,30px)/1.15 Georgia,serif;margin:10px 0 5px}.sub{color:#455662;margin:0 0 18px}.mint{font:11px/1.4 ui-monospace,SFMono-Regular,monospace;overflow-wrap:anywhere;color:#455662}
    .badge{display:inline-block;border:1px solid #a8c8c0;color:#075b50;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:700;white-space:nowrap}
    .status{background:#e8ede8;border-left:3px solid var(--rightsgate-accent,#087f70);padding:12px 14px;margin:18px 0}.status strong{display:block}
    dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0}dl div{border-top:1px solid #ccd4d1;padding-top:9px}
    dt{font-size:12px;color:#4f6069}dd{margin:3px 0 0;font-weight:650}p{margin:10px 0}details{border-top:1px solid #ccd4d1;margin-top:17px;padding-top:11px}
    summary{cursor:pointer;font-weight:700;color:var(--rightsgate-accent,#075b50)}summary:focus-visible,a:focus-visible{outline:3px solid #c28b40;outline-offset:3px}
    ul{padding-left:18px;margin:12px 0}li{margin:9px 0}a{color:var(--rightsgate-accent,#075b50)}small{display:block;color:#53636d;margin-top:4px}
    .foot{font-size:12px;color:#53636d;border-top:1px solid #ccd4d1;padding-top:11px;margin-top:18px}
    .error{border-left-color:#c28b40}.error strong{color:#6b470e}
    @media(max-width:480px){.panel{padding:17px}dl{grid-template-columns:1fr}.top{display:block}.badge{margin-top:10px}}
    @media(prefers-reduced-motion:no-preference){details[open] ul{animation:appear .18s ease-out}@keyframes appear{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}}
  `;
  const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = String(content);
    return node;
  };
  const safeUrl = value => {
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
    catch { return null; }
  };

  class AssetRightsGate extends HTMLElement {
    static get observedAttributes() { return ["mint"]; }
    constructor() { super(); this.attachShadow({ mode: "open" }); this.controller = null; }
    connectedCallback() { this.load(); }
    disconnectedCallback() { this.controller?.abort(); }
    attributeChangedCallback() { if (this.isConnected) this.load(); }
    frame() {
      this.shadowRoot.replaceChildren();
      this.shadowRoot.append(el("style", "", css));
      const panel = el("section", "panel");
      panel.setAttribute("aria-label", "RightsGate asset disclosure");
      this.shadowRoot.append(panel);
      return panel;
    }
    message(title, body, error = false) {
      const panel = this.frame();
      const box = el("div", error ? "status error" : "status");
      box.setAttribute("role", error ? "alert" : "status");
      box.append(el("strong", "", title), el("span", "", body));
      panel.append(box);
    }
    async load() {
      this.controller?.abort();
      const mint = this.getAttribute("mint")?.trim() || "";
      if (!mintPattern.test(mint)) return this.message("Enter an exact Solana mint", "A token symbol cannot establish investor rights.", true);
      const controller = new AbortController();
      this.controller = controller;
      this.message("Checking the exact asset", "Retrieving reviewed rights and source evidence.");
      try {
        const response = await fetch(`${scriptOrigin}/api/v1/assets/${encodeURIComponent(mint)}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]), credentials: "omit" });
        if (controller.signal.aborted) return;
        if (!response.ok) {
          if (response.status === 404) return this.message("Rights assessment unavailable", "This exact mint is not currently supported by AssetRights.", true);
          if (response.status === 429) return this.message("Request limit reached", "Please retry after the stated interval.", true);
          throw new Error(`Assessment request returned ${response.status}`);
        }
        const disclosure = await response.json();
        if (controller.signal.aborted) return;
        if (disclosure.asset?.mint !== mint || !disclosure.assessment || !Array.isArray(disclosure.evidence)) throw new Error("Assessment response could not be verified");
        this.render(disclosure);
      } catch (error) {
        if (!controller.signal.aborted) this.message("Disclosure temporarily unavailable", "The assessment could not be retrieved. Check the mint and try again.", true);
      }
    }
    render({ asset, assessment, evidence, assessmentVersion, generatedAt, blockchain, market, verification }) {
      const panel = this.frame();
      panel.append(el("div", "eyebrow", "RightsGate by AssetRights"));
      const top = el("div", "top");
      const heading = el("div");
      heading.append(el("h2", "", asset.name), el("p", "sub", `${asset.issuer} · ${asset.underlying}`), el("div", "mint", `Solana mint ${asset.mint}`));
      top.append(heading, el("span", "badge", asset.identity === "verified" ? "Issuer mint confirmed" : "Issuer mint pending"));
      panel.append(top);
      const freshness = el("p", "caption", `Current Solana observation: ${blockchain?.status === "observed" ? `observed${blockchain.slot != null ? ` at slot ${blockchain.slot}` : ""}` : blockchain?.status === "account_not_found" ? "mint account not found" : "unavailable"}. ${market?.status === "available" ? `CoinGecko retrieved ${market.originalRetrievedAt || "time unavailable"}; underlying market timestamp ${market.underlyingTimestampStatus === "not_provided_by_provider" ? "not provided" : market.underlyingMarketTimestamp || "unavailable"}.` : "Current CoinGecko market information unavailable."} Assessment ${verification?.assessmentSource || "unavailable"}${verification?.assessmentVersion ? ` · ${verification.assessmentVersion}` : ""}; reviewer timestamp ${verification?.assessmentReviewedAt || "unavailable"}.`);
      freshness.setAttribute("role", "status");
      panel.append(freshness);
      if (asset.legalIssuer) panel.append(el("p", "", `Legal issuer: ${asset.legalIssuer}`));
      panel.append(el("p", "", `Instrument: ${asset.instrument}`));
      const fields = [["Ownership of the underlying asset", asset.directOwnership], ["Voting rights", asset.voting], ["Dividends or other distributions", asset.distributions], ["Selling or redeeming the token", asset.redemption]];
      const list = el("dl");
      for (const [name, value] of fields) { const row = el("div"); row.append(el("dt", "", name), el("dd", "", value ?? "Unknown")); list.append(row); }
      panel.append(list);
      panel.append(el("p", "", `Restrictions: ${asset.restrictions}`));
      const status = el("div", "status");
      status.append(el("strong", "", assessment.headline), el("span", "", assessment.deadline ? `Verified deadline: ${assessment.deadline}` : "No verified deadline."));
      if (assessment.action) status.append(el("p", "", assessment.action));
      panel.append(status);
      const details = el("details");
      details.append(el("summary", "", `Inspect ${evidence.length} sources and assessment metadata`));
      const sources = el("ul");
      for (const source of evidence) {
        const item = el("li");
        const url = safeUrl(source.url);
        const label = `${source.organization}: ${source.title}`;
        if (url) { const link = el("a", "", label); link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer"; item.append(link); }
        else item.append(el("span", "", label));
        item.append(el("small", "", `${source.section || "Section unspecified"} · accessed ${source.accessed || "date unavailable"}`));
        sources.append(item);
      }
      details.append(sources, el("small", "", `Rights profile: ${asset.rightsProfileVersion || "Asset-specific"} · assessment version: ${assessmentVersion || "Unversioned"} · retrieved ${generatedAt || "time unavailable"}`));
      panel.append(details, el("div", "foot", "Source-linked information only. Review issuer terms and eligibility before acting. AssetRights does not execute purchases or redemptions."));
    }
  }
  if (!customElements.get("asset-rights-gate")) customElements.define("asset-rights-gate", AssetRightsGate);
})();
