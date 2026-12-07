// Demo numbers for the HiddifyManager dashboard shots of the homepage (used with shot.mjs --transform on the
// dashboard/ answer): the test servers have no traffic, the homepage needs a dashboard that looks in use.
// Body of a function of d (the DashboardSnapshot); returns the changed d. Deterministic (fixed seed).
let s = 20261207; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const MB = 1024 * 1024, GB = 1024 * MB;
const days = d.range_days || 30;
const names = ['Main server', 'Node 1', 'Node 2'];
const ids = (d.nodes && d.nodes.length ? d.nodes.map((n) => n.id) : [1, 2, 3]).slice(0, 3);
while (ids.length < 3) ids.push(Math.max(0, ...ids) + 1);
d.nodes = ids.map((id, i) => ({ id, name: names[i], mode: i ? 'child' : 'parent' }));
const share = [0.58, 0.26, 0.16];
const today = new Date();
d.series = [];
for (let k = days - 1; k >= 0; k--) {
  const t = new Date(today.getTime() - k * 864e5);
  const i = days - 1 - k;
  let usage = (430 + 560 * rnd() + 190 * Math.sin(i * 0.9) + i * 9) * MB;
  if (i === Math.round(days * 0.6)) usage = 1.9 * GB;
  if (k === 0) usage = 310 * MB;
  const online = Math.round(Math.min(22, Math.max(4, 6 + usage / (110 * MB) + 3 * rnd())));
  const by = {};
  ids.forEach((id, n) => { by[String(id)] = { usage: Math.round(usage * share[n]), online: Math.max(1, Math.round(online * share[n] + rnd())) }; });
  d.series.push({ date: t.toISOString().slice(0, 10), usage: Math.round(usage), online, by_child: by });
}
const sum = (a) => a.reduce((x, p) => x + p.usage, 0);
const last = (n) => d.series.slice(-n);
const month = sum(d.series), week = sum(last(7));
const peak = d.series.reduce((a, p) => (p.usage > a.usage ? p : a), d.series[0]);
d.usage = {
  totals: { today: last(1)[0].usage, yesterday: d.series[d.series.length - 2].usage, week, month, total: month * 7.4 },
  averages: { daily_week: week / 7, daily_month: month / days },
  previous: { week: week * 1.06, month: month * 0.89 },
  trends: { day: -12.4, week: -5.7, month: 12.4 },
  peak: { date: peak.date, usage: peak.usage },
};
d.users = { total: 31, enabled: 29, active: 27, online: { m5: 8, h24: 22, today: 11, yesterday: 14, week: 23, month: 27 }, averages: { daily_week: 13.1, daily_month: 12.6 } };
// the server's own numbers (CPU, memory, disk, network) when the answer has none: plausible values for a small VPS
const node = (i) => ({
  cpu: { percent: [23, 11, 8][i], per_core: [27, 19], cores: 2, load_avg: [0.41, 0.36, 0.33], load_percent: [20, 18, 16] },
  memory: { used_gb: [1.4, 0.8, 0.6][i], total_gb: 4, available_gb: 2.6, cached_gb: 0.9, percent: [34, 19, 12][i], swap_used_gb: 0, swap_total_gb: 1, swap_percent: 0 },
  disk: { used_gb: 9.8, total_gb: 40, free_gb: 30.2, percent: 24, hiddify_gb: 1.2 },
  network: { bytes_sent: 13.1 * GB, bytes_recv: 18.5 * GB, sent_gb: 13.1, recv_gb: 18.5, total_gb: 31.6, sampled_at: Date.now() / 1000, connections: [112, 41, 27][i], unique_ips: [8, 4, 2][i] },
  host: { hostname: names[i], boot_time: Date.now() / 1000 - 21 * 86400, uptime_s: 21 * 86400 + 4 * 3600 },
});
if (!d.system || !d.system.cpu) d.system = node(0);
if (!d.processes || !d.processes.cpu) d.processes = { count: 96, cpu: [{ name: 'xray', percent: 9.1 }, { name: 'sing-box', percent: 4.2 }, { name: 'hiddifypanel', percent: 2.7 }], memory: [{ name: 'hiddifypanel', percent: 6.4, memory_gb: 0.26 }, { name: 'xray', percent: 3.1, memory_gb: 0.12 }, { name: 'redis', percent: 1.2, memory_gb: 0.05 }] };
d.node_stats = ids.map((id, i) => ({ id, name: names[i], mode: i ? 'child' : 'parent', country: '', ok: true, ...node(i), processes: d.processes }));
d.generated_at = new Date().toISOString();
return d;
