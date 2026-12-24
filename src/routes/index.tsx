import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CalendarIcon, Check, ChevronRight, Copy, Fingerprint, Github, Hash, Info, ListFilter, Search, ShieldCheck, X } from "lucide-react";
import { z } from "zod";
import { birthdayPrefix, generateIds, searchIds, type Gender } from "@/lib/nic";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const REPO_URL = "https://github.com/nyxv3il/LK-12Digit-NIC-Validation-Digit-Calc";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({ meta: [
    { title: "NIC Generator — Sri Lankan NIC algorithm" },
    { name: "description", content: "Generate and search all 10,000 Sri Lankan NIC combinations from a birthday and gender, accounting for leap years." },
    { property: "og:title", content: "NIC Generator" },
    { property: "og:description", content: "A simple, searchable workspace for your NIC algorithm." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

function Index() {
  const [birthday, setBirthday] = useState<Date>();
  const [gender, setGender] = useState<Gender>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calculatedPrefix = birthday && gender ? birthdayPrefix(birthday, gender) : "";
  const [prefix, setPrefix] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [scrollTop, setScrollTop] = useState(0);
  const outputRef = useRef<HTMLDivElement>(null);
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  useEffect(() => { setReady(true); }, []);
  const ids = useMemo(() => prefix ? generateIds(prefix) : [], [prefix]);
  const filtered = useMemo(() => searchIds(ids, q), [ids, q]);
  const start = Math.max(0, Math.floor(scrollTop / 44) - 4);
  const visible = filtered.slice(start, start + 24);

  function resetScroll() {
    setScrollTop(0);
    if (outputRef.current) outputRef.current.scrollTop = 0;
    setCopied(false);
  }
  function generate(event: FormEvent) {
    event.preventDefault();
    try {
      if (!birthday) throw new Error("Please select your birthday.");
      if (!gender) throw new Error("Please select Male or Female.");
      setPrefix(birthdayPrefix(birthday, gender));
      setError("");
      resetScroll();
      void navigate({ search: {}, replace: true, resetScroll: false });
    } catch (e) { setError(e instanceof Error ? e.message : "Please check your input."); }
  }
  function search(value: string) {
    resetScroll();
    void navigate({ search: value ? { q: value } : {}, replace: true, resetScroll: false });
  }
  async function copyResults() {
    try {
      await navigator.clipboard.writeText(filtered.join("\n"));
      setCopied(true);
      setCopyError("");
    } catch { setCopyError("Copy is unavailable in this browser. You can select and copy the results manually."); }
  }

  return <div className="app-shell">
    <header className="site-header">
      <a href="/" className="wordmark"><span className="brand-symbol"><Fingerprint size={24} /></span><span>nic<span className="wordmark-light"> / generator</span></span></a>
      <div className="header-right">
        <div className="header-tag"><span className="status-dot" /> A little tool. A lot of possibilities.</div>
        <a className="github-link" href={REPO_URL} target="_blank" rel="noreferrer noopener"><Github size={15} /><span>View on GitHub</span></a>
      </div>
    </header>
    <main>
      <div className="intro">
        <div className="eyebrow"><span /> SRI LANKAN NIC TOOLKIT</div>
        <h1>One prefix.<br className="mobile-break" /> Every possibility<span className="mint-dot">.</span></h1>
        <p>Turn your birthday and gender into 10,000 NIC combinations.<br className="desktop-break" /> Generate, explore, and find exactly what you’re looking for.</p>
      </div>
      <div className="workspace">
        <section className="input-card" aria-labelledby="input-heading">
          <div className="section-label"><span className="step">01</span> THE INPUT</div>
          <h2 id="input-heading">Start with your birthday</h2>
          <p className="section-description">Select your birthday and gender. <br />We’ll calculate the prefix for you.</p>
          <form onSubmit={generate} noValidate>
            <label htmlFor="birthday">Birthday</label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild><Button id="birthday" type="button" variant="outline" className="birthday-trigger" aria-label="Select birthday"><CalendarIcon />{birthday ? format(birthday, "d MMMM yyyy") : "Select your birthday"}</Button></PopoverTrigger>
              <PopoverContent className="w-auto p-0 pointer-events-auto" align="start">
                <Calendar mode="single" selected={birthday} defaultMonth={birthday ?? new Date(2009, 0, 1)} captionLayout="dropdown" startMonth={new Date(1900, 0, 1)} endMonth={new Date(2100, 11, 31)} onSelect={(date) => { setBirthday(date); setCalendarOpen(false); setError(""); setPrefix(""); resetScroll(); }} className="pointer-events-auto" />
              </PopoverContent>
            </Popover>
            <label htmlFor="gender" className="gender-label">Gender</label>
            <Select value={gender ?? ""} onValueChange={(value) => { if (value === "male" || value === "female") { setGender(value); setError(""); setPrefix(""); resetScroll(); } }}>
              <SelectTrigger id="gender" aria-label="Gender" className="gender-trigger"><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
            </Select>
            <div className="calculated-prefix"><span>Calculated prefix</span><output aria-label="Calculated prefix">{calculatedPrefix || "—"}</output></div>
            <p className={error ? "field-error" : "field-help"} role={error ? "alert" : undefined}>{error || "Day of year · Female adds 500 · Leap years included"}</p>
            <button type="submit" className="generate-button" disabled={!ready}>Generate combinations <ArrowRight size={18} /></button>
            <button type="button" className="example-button" onClick={() => { setBirthday(new Date(2009, 0, 10)); setGender("male"); setPrefix(""); resetScroll(); setError(""); }}>Just exploring? <span>Try an example <ChevronRight size={14} /></span></button>
          </form>
          <div className="prefix-explainer"><div className="explainer-title"><Info size={16} /> A quick look at the format</div><div className="format-digits"><span>{calculatedPrefix.slice(0, 4) || "2009"}</span><span>{calculatedPrefix.slice(4) || "010"}</span></div><div className="format-labels"><span>Birth year</span><span>Day + gender offset</span></div><p>January 10 is day 010. For Female, 010 + 500 = 510. The algorithm adds a serial and check digit.</p></div>
          <div className="privacy-note"><ShieldCheck size={17} /><span>Calculated in your browser. <br />Your input never leaves this page.</span></div>
        </section>
        <section className="results-card" aria-labelledby="results-heading">
          <div className="results-header"><div><div className="section-label"><span className="step">02</span> THE OUTPUT</div><h2 id="results-heading">Your combinations <span className="count-badge">{ids.length.toLocaleString("en-US")}</span></h2></div><button className="copy-button" onClick={copyResults} disabled={!filtered.length} aria-label="Copy results">{copied ? <Check size={15} /> : <Copy size={15} />}<span>{copied ? "Copied" : "Copy all"}</span></button></div>
          <div className="search-field"><Search size={18} /><input aria-label="Search results" placeholder="Search within your results…" value={q} onChange={(e) => search(e.target.value)} disabled={!ids.length} />{q ? <button aria-label="Clear search" onClick={() => search("")}><X size={16} /></button> : <span className="search-hint">Find a number</span>}</div>
          <div className="output-columns"><span>#</span><span>GENERATED NIC</span><span>CHECK DIGIT</span></div>
          <div className="output-scroll" ref={outputRef} role="region" aria-label="Scrollable results" tabIndex={0} onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
            {!ids.length ? <div className="empty-state"><div className="empty-art"><div className="empty-line" /><Hash size={34} strokeWidth={1.4} /><div className="empty-line" /></div><h3>A world of numbers, waiting.</h3><p>Select your birthday and gender, then generate.<br />All 10,000 combinations will appear here.</p><span className="empty-pill"><span className="status-dot" /> Ready when you are</span></div> : !filtered.length ? <div className="empty-state"><Search size={32} /><h3>No matching combinations</h3><p>Try a shorter number or clear your search.</p><button className="clear-button" onClick={() => search("")}>Clear search</button></div> : <div role="list" aria-label="Generated combinations" style={{ height: filtered.length * 44, position: "relative" }}><div style={{ position: "absolute", top: start * 44, width: "100%" }}>{visible.map((id, i) => <div className="output-row" role="listitem" key={id}><span className="row-number">{String(start + i + 1).padStart(2, "0")}</span><span className="nic-value">{q.trim() && id.includes(q.trim()) ? <>{id.slice(0, id.indexOf(q.trim()))}<mark>{q.trim()}</mark>{id.slice(id.indexOf(q.trim()) + q.trim().length)}</> : id}</span><span className="check-digit">{id.slice(-1)}</span></div>)}</div></div>}
          </div>
          <div className="results-footer"><span><span className="status-dot" />{ids.length ? `${filtered.length.toLocaleString("en-US")} ${q ? "matches" : "combinations generated"}` : "Waiting for your input"}</span><span><ListFilter size={14} /> {ids.length ? "Scroll to explore" : "0000 – 9999 serials"}</span></div>
          <div className="sr-only" role="status">{ids.length ? `${filtered.length} results available` : "No results yet"}</div>
          {copyError && <p role="alert" className="field-error copy-error">{copyError}</p>}
        </section>
      </div>
      <div className="disclaimer"><Info size={16} /><p>These are algorithm-generated combinations, not verified or officially issued NICs. For exploration and testing only.</p></div>
    </main>
    <footer className="site-footer"><span>Built around a simple algorithm.</span><div className="footer-right"><span>7 digits in <ArrowRight size={13} /> 10,000 possibilities out</span><a className="footer-repo" href={REPO_URL} target="_blank" rel="noreferrer noopener"><Github size={13} /><span className="repo-name">nyxv3il / LK-12Digit-NIC-Validation-Digit-Calc</span></a></div></footer>
  </div>;
}
