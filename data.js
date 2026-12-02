/* Shared sample data for all three Metrics Hub wireframe options.
   Headline figures come from the current POC screens; extra rows are illustrative. */
window.MH = {
  built: "02 Dec 2026, 09:14",
  kpis: [
    { k: "models", label: "Models", value: 284, note: "+25 Power BI" },
    { k: "datasets", label: "Datasets", value: 5948, note: "BigQuery, EDH, STB" },
    { k: "fields", label: "Fields", value: 412572, note: "across 5,948 datasets" },
    { k: "metrics", label: "Metrics", value: 2492, note: "Reviewed 0 of 2,492" },
    { k: "edges", label: "Lineage edges", value: 2561, note: "physical + symbolic" },
    { k: "overlaps", label: "Overlaps ≥ 0.92", value: 6834, note: "1 cross-tool" }
  ],
  sources: [
    { name: "LookML", count: 1060, unit: "metrics", share: 0.42, color: "#19e28a" },
    { name: "Terraform BigQuery", count: 153, unit: "models", share: 0.26, color: "#0fb874" },
    { name: "EDH / ODCS", count: 105, unit: "datasets", share: 0.18, color: "#0a8f5c" },
    { name: "Power BI", count: 25, unit: "models", share: 0.09, color: "#7ef0b8" },
    { name: "STB pipelines", count: 81, unit: "files", share: 0.05, color: "#3d6b58" }
  ],
  states: [
    { s: "Unreviewed", n: 2492 },
    { s: "Verified", n: 0 },
    { s: "Needs fix", n: 0 },
    { s: "Not a metric", n: 0 }
  ],
  metrics: [
    { id: "count", name: "count", ds: "byod_audit_rectifications", dsShort: "audit_rectifications", src: "LookML", domain: "Consumer data lab", state: "Unreviewed", overlap: null, model: "looker/consumer-data-lab", expr: "COUNT(*) FROM audit_rectifications WHERE rectified = TRUE", file: "models/cdl/audit_rectifications.view.lkml", owner: "Consumer data lab", trend: [4,5,5,6,7,7,8,9,9,10,11,12] },
    { id: "total_amount_gbp", name: "Total Amount GBP", ds: "fct_payments", dsShort: "fct_payments", src: "Power BI", domain: "Payments", state: "Verified", overlap: 0.96, model: "powerbi/connect-the-dots", expr: "SUM(fct_payments[amount_gbp]) -- DAX measure, excludes refunds", file: "connect-the-dots.pbix › Payments", owner: "Payments", trend: [12,11,13,14,13,15,16,15,17,18,18,19] },
    { id: "total_amount", name: "total_amount", ds: "orders_daily", dsShort: "orders_daily", src: "LookML", domain: "Sales", state: "Needs fix", overlap: 0.96, model: "looker/sales-model", expr: "SUM(order_value_gbp) WHERE status <> 'CANCELLED'", file: "models/sales/orders_daily.view.lkml", owner: "Sales Analytics", trend: [9,10,10,11,12,12,13,14,13,15,16,17] },
    { id: "active_customers", name: "Active customers", ds: "dim_customer", dsShort: "dim_customer", src: "STB", domain: "Customer", state: "Re-review", overlap: null, model: "stb/customer-core", expr: "COUNT(DISTINCT customer_id) WHERE last_txn_date >= CURRENT_DATE - 90", file: "pipelines/customer/active_customers.yaml", owner: "Customer", trend: [20,20,21,21,22,22,22,23,23,24,24,25] },
    { id: "nim", name: "Net interest margin", ds: "nim_monthly", dsShort: "nim_monthly", src: "Terraform", domain: "Treasury", state: "Not a metric", overlap: null, model: "bq/treasury", expr: "SAFE_DIVIDE(net_interest_income, avg_earning_assets)", file: "terraform/treasury/nim_monthly.tf", owner: "Treasury", trend: [3,3,3,3.1,3.1,3.2,3.2,3.1,3.2,3.3,3.3,3.3] },
    { id: "order_count", name: "order_count", ds: "orders_daily", dsShort: "orders_daily", src: "LookML", domain: "Sales", state: "Unreviewed", overlap: 0.93, model: "looker/sales-model", expr: "COUNT(DISTINCT order_id)", file: "models/sales/orders_daily.view.lkml", owner: "Sales Analytics", trend: [30,31,33,32,34,35,36,35,37,38,39,41] },
    { id: "avg_basket", name: "Average basket value", ds: "orders_daily", dsShort: "orders_daily", src: "Power BI", domain: "Sales", state: "Unreviewed", overlap: 0.94, model: "powerbi/sales-pack", expr: "DIVIDE([Total Sales], [Order Count])", file: "sales-pack.pbix › Orders", owner: "Sales Analytics", trend: [41,40,42,43,42,44,45,44,46,45,47,48] },
    { id: "churn_rate", name: "churn_rate_90d", ds: "dim_customer", dsShort: "dim_customer", src: "LookML", domain: "Customer", state: "Unreviewed", overlap: null, model: "looker/customer-360", expr: "1 - (retained_customers / opening_customers)", file: "models/customer/churn.view.lkml", owner: "Customer", trend: [8,8,7.8,7.9,7.6,7.5,7.4,7.5,7.2,7.1,7.0,6.9] },
    { id: "payment_fail", name: "Payment failure rate", ds: "fct_payments", dsShort: "fct_payments", src: "STB", domain: "Payments", state: "Unreviewed", overlap: null, model: "stb/payments", expr: "COUNTIF(status = 'FAILED') / COUNT(*)", file: "pipelines/payments/failure_rate.yaml", owner: "Payments", trend: [2.1,2.0,2.2,1.9,1.8,1.9,1.7,1.7,1.6,1.6,1.5,1.4] },
    { id: "loan_book", name: "Loan book balance", ds: "fct_loans", dsShort: "fct_loans", src: "Terraform", domain: "Treasury", state: "Unreviewed", overlap: null, model: "bq/treasury", expr: "SUM(outstanding_principal_gbp)", file: "terraform/treasury/fct_loans.tf", owner: "Treasury", trend: [50,51,52,52,53,54,55,55,56,57,58,59] }
  ],
  datasets: [
    { id: "orders_daily", name: "orders_daily", path: "prj-sales.analytics.orders_daily", src: "Terraform", owner: "Sales Analytics", kind: "View", fields: 24, metrics: 12,
      cols: [["order_id","STRING"],["order_value_gbp","NUMERIC"],["status","STRING"],["order_date","DATE"],["customer_id","STRING"],["channel","STRING"]], usedBy: ["total_amount","order_count","avg_basket"] },
    { id: "raw_orders", name: "raw_orders", path: "prj-raw.edh.raw_orders", src: "EDH / ODCS", owner: "Data Platform", kind: "Table", fields: 41, metrics: 0,
      cols: [["order_id","STRING"],["order_value","NUMERIC"],["currency","STRING"],["status_code","INT64"],["ingested_at","TIMESTAMP"]], usedBy: [] },
    { id: "dim_customer", name: "dim_customer", path: "prj-cust.core.dim_customer", src: "Terraform", owner: "Customer", kind: "Table", fields: 18, metrics: 7,
      cols: [["customer_id","STRING"],["segment","STRING"],["last_txn_date","DATE"],["region","STRING"],["opened_at","DATE"]], usedBy: ["active_customers","churn_rate"] },
    { id: "fct_payments", name: "fct_payments", path: "connect-the-dots.payments", src: "Power BI", owner: "Payments", kind: "Table", fields: 12, metrics: 4,
      cols: [["payment_id","STRING"],["amount_gbp","NUMERIC"],["status","STRING"],["scheme","STRING"],["settled_at","TIMESTAMP"]], usedBy: ["total_amount_gbp","payment_fail"] },
    { id: "nim_monthly", name: "nim_monthly", path: "prj-treasury.finance.nim_monthly", src: "Terraform", owner: "Treasury", kind: "View", fields: 9, metrics: 1,
      cols: [["month","DATE"],["net_interest_income","NUMERIC"],["avg_earning_assets","NUMERIC"]], usedBy: ["nim"] },
    { id: "orders_stage", name: "stb.orders_stage", path: "stb/pipelines/orders_stage", src: "STB", owner: "Data Platform", kind: "View", fields: 22, metrics: 0,
      cols: [["order_id","STRING"],["order_value_gbp","NUMERIC"],["status","STRING"]], usedBy: [] }
  ],
  /* lineage graph around orders_daily; layer: 0 raw, 1 staging, 2 semantic, 3 metric, 4 consumer */
  nodes: [
    { id: "raw.orders", label: "raw.orders", sub: "EDH · physical", layer: 0, kind: "physical" },
    { id: "raw.payments", label: "raw.payments", sub: "EDH · physical", layer: 0, kind: "physical" },
    { id: "stb.orders_stage", label: "stb.orders_stage", sub: "STB · symbolic", layer: 1, kind: "symbolic" },
    { id: "orders_daily", label: "orders_daily", sub: "LookML view", layer: 2, kind: "physical" },
    { id: "fct_payments", label: "fct_payments", sub: "Power BI table", layer: 2, kind: "physical" },
    { id: "total_amount", label: "total_amount", sub: "metric · LookML", layer: 3, kind: "metric" },
    { id: "order_count", label: "order_count", sub: "metric · LookML", layer: 3, kind: "metric" },
    { id: "total_amount_gbp", label: "Total Amount GBP", sub: "metric · Power BI", layer: 3, kind: "metric" },
    { id: "dash.sales", label: "Sales Daily", sub: "Looker dashboard", layer: 4, kind: "consumer" },
    { id: "dash.payments", label: "Payments Pack", sub: "Power BI report", layer: 4, kind: "consumer" }
  ],
  edges: [
    ["raw.orders","orders_daily","physical"],
    ["raw.orders","stb.orders_stage","physical"],
    ["stb.orders_stage","orders_daily","symbolic"],
    ["raw.payments","fct_payments","physical"],
    ["orders_daily","total_amount","physical"],
    ["orders_daily","order_count","physical"],
    ["fct_payments","total_amount_gbp","physical"],
    ["total_amount","dash.sales","physical"],
    ["order_count","dash.sales","physical"],
    ["total_amount_gbp","dash.payments","physical"],
    ["total_amount","total_amount_gbp","overlap"]
  ],
  overlaps: [
    { a: "total_amount", b: "total_amount_gbp", score: 0.957, scope: "Cross-tool", nameSim: 0.91, exprSim: 0.98, grainSim: 0.96,
      diff: ["Looker filters status <> 'CANCELLED'; Power BI excludes refunds instead", "Both sum a GBP value column", "Same daily grain, different source tables"] },
    { a: "avg_basket", b: "order_count", score: 0.94, scope: "Same-tool", nameSim: 0.62, exprSim: 0.97, grainSim: 1.0, diff: ["Average basket divides by order_count"] },
    { a: "order_count", b: "total_amount", score: 0.93, scope: "Same-tool", nameSim: 0.55, exprSim: 0.92, grainSim: 1.0, diff: ["Same view, different aggregate"] }
  ],
  history: {
    total_amount: [
      { who: "Sales Analytics bot", when: "02 Dec 09:14", what: "Expression changed: added status filter" },
      { who: "Catalog build", when: "01 Dec 22:03", what: "Overlap found with Total Amount GBP (0.957)" }
    ]
  }
};
window.MH.metric = id => window.MH.metrics.find(m => m.id === id);
window.MH.fmt = n => n.toLocaleString("en-GB");
window.MH.esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Lineage helper: nodes reachable from sel within hops ("all" = Infinity), dir up|down|both */
window.MH.subgraph = function (sel, dir, hops) {
  const max = hops === "all" ? 99 : +hops, E = this.edges.filter(e => e[2] !== "overlap");
  const seen = new Map([[sel, 0]]);
  const walk = (fwd) => { let front = [sel];
    for (let h = 1; h <= max && front.length; h++) { const nx = [];
      front.forEach(n => E.forEach(([a, b]) => { const t = fwd ? (a === n && b) : (b === n && a); if (t && !seen.has(t)) { seen.set(t, h); nx.push(t); } }));
      front = nx; } };
  if (dir !== "down") walk(false);
  if (dir !== "up") walk(true);
  const ids = new Set(seen.keys());
  return { nodes: this.nodes.filter(n => ids.has(n.id)), edges: this.edges.filter(e => ids.has(e[0]) && ids.has(e[1])), dist: seen };
};
/* search across metrics, datasets and lineage nodes */
window.MH.search = function (q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const r = [];
  this.metrics.forEach(m => (m.name + " " + m.ds + " " + m.expr).toLowerCase().includes(q) && r.push({ type: "Metric", id: m.id, label: m.name, sub: m.src + " · " + m.ds }));
  this.datasets.forEach(d => (d.name + " " + d.path).toLowerCase().includes(q) && r.push({ type: "Dataset", id: d.id, label: d.name, sub: d.path }));
  this.nodes.forEach(n => n.id.toLowerCase().includes(q) && r.push({ type: "Node", id: n.id, label: n.id, sub: n.sub }));
  return r.slice(0, 8);
};
/* Theme: light by default, remembered across the three options */
window.MH.getTheme = () => { try { return localStorage.getItem("mh-theme") || "light"; } catch (e) { return "light"; } };
window.MH.setTheme = t => {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("mh-theme", t); } catch (e) {}
  document.querySelectorAll("#theme button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
  window.dispatchEvent(new CustomEvent("mhtheme", { detail: t }));
};
window.MH.initTheme = () => {
  const t = window.MH.getTheme(); window.MH.setTheme(t);
  document.querySelectorAll("#theme button").forEach(b => b.onclick = () => window.MH.setTheme(b.dataset.t));
};
