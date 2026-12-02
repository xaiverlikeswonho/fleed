import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  ExternalLink,
  Eye,
  GripVertical,
  Home as HomeIcon,
  Instagram,
  Link2,
  Linkedin,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Settings,
  Share2,
  Sparkles,
  Trash2,
  Twitter,
  Users,
  X,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";

type Tab = "Overview" | "Links" | "Appearance";
type ThemeKey = "paper" | "night" | "lime";

type LinkItem = {
  id: number;
  title: string;
  url: string;
  icon: "youtube" | "instagram" | "link" | "linkedin";
  clicks: string;
  active: boolean;
};

const initialLinks: LinkItem[] = [
  { id: 1, title: "My latest YouTube video", url: "youtube.com/@sarahchen", icon: "youtube", clicks: "12.8k", active: true },
  { id: 2, title: "The Creator Edit — newsletter", url: "sarahchen.com/newsletter", icon: "link", clicks: "8.4k", active: true },
  { id: 3, title: "Behind the scenes on Instagram", url: "instagram.com/sarahchen", icon: "instagram", clicks: "6.1k", active: true },
  { id: 4, title: "Work with me", url: "sarahchen.com/contact", icon: "linkedin", clicks: "2.9k", active: false },
];

const themeData: Record<ThemeKey, { name: string; bg: string; card: string; text: string; accent: string; label: string }> = {
  paper: { name: "Paper", bg: "#f4f2ec", card: "#ffffff", text: "#171817", accent: "#c7f36b", label: "Warm & editorial" },
  night: { name: "Night Shift", bg: "#161918", card: "#252a28", text: "#f4f7ec", accent: "#c7f36b", label: "Dark & focused" },
  lime: { name: "Limeade", bg: "#dff89b", card: "#f7ffde", text: "#1d2b17", accent: "#24341c", label: "Bright & playful" },
};

const iconMap = { youtube: Youtube, instagram: Instagram, link: Link2, linkedin: Linkedin };

function Metric({ label, value, change, icon: Icon }: { label: string; value: string; change: string; icon: typeof Users }) {
  return (
    <div className="metric-card">
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={15} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-change"><ArrowUpRight size={13} /> {change} <span>vs last week</span></div>
    </div>
  );
}

function Home() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [links, setLinks] = useState(initialLinks);
  const [theme, setTheme] = useState<ThemeKey>("paper");
  const [profileLive, setProfileLive] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bio, setBio] = useState("I make the internet a little more useful (and a lot more fun).");

  const selectedTheme = themeData[theme];
  const visibleLinks = useMemo(() => links.filter((link) => link.active), [links]);

  const toggleLink = (id: number) => setLinks((items) => items.map((item) => item.id === id ? { ...item, active: !item.active } : item));
  const removeLink = (id: number) => setLinks((items) => items.filter((item) => item.id !== id));
  const addLink = () => {
    const next = { id: Date.now(), title: "New link — click to edit", url: "yourlink.com", icon: "link" as const, clicks: "0", active: true };
    setLinks((items) => [...items, next]);
    setTab("Links");
    toast.success("New link added", { description: "Your profile preview is updated." });
  };
  const copyProfile = () => {
    setCopied(true);
    navigator.clipboard?.writeText("linknest.bio/sarahchen");
    toast.success("Profile link copied");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><span /><span /></div><span>linknest</span></div>
        <div className="workspace-switch"><div className="workspace-avatar">SC</div><div><strong>Sarah Chen</strong><small>@sarahchen</small></div><ChevronDown size={15} /></div>
        <div className="side-label">Workspace</div>
        <nav className="side-nav">
          <button className={tab === "Overview" ? "active" : ""} onClick={() => setTab("Overview")}><HomeIcon size={18} /> Overview</button>
          <button className={tab === "Links" ? "active" : ""} onClick={() => setTab("Links")}><Link2 size={18} /> Links <span className="nav-count">4</span></button>
          <button className={tab === "Appearance" ? "active" : ""} onClick={() => setTab("Appearance")}><Palette size={18} /> Appearance</button>
          <button onClick={() => toast.info("Analytics is ready in your overview") }><BarChart3 size={18} /> Analytics <span className="pro-pill">PRO</span></button>
        </nav>
        <div className="side-label">Manage</div>
        <nav className="side-nav secondary"><button onClick={() => toast.info("No notifications right now") }><Bell size={18} /> Notifications <span className="notification-dot" /></button><button onClick={() => toast.info("Settings panel coming next") }><Settings size={18} /> Settings</button></nav>
        <div className="sidebar-bottom"><div className="upgrade-card"><Sparkles size={17} /><strong>Unlock more growth</strong><p>Turn clicks into a community with email capture, pixels and custom domains.</p><button onClick={() => toast.success("You are on the early access list")}>Explore Pro <ArrowUpRight size={14} /></button></div><div className="help-row"><CircleHelp size={17} /> Help center <span>⌘ K</span></div><div className="user-row"><div className="avatar avatar-small">SC</div><div><strong>Sarah Chen</strong><small>Free plan</small></div><MoreHorizontal size={18} /></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div><div className="eyebrow"><span className="live-dot" /> Your profile is live</div><h1>{tab === "Overview" ? "Good morning, Sarah" : tab}</h1><p className="subhead">{tab === "Overview" ? "Here’s what’s happening with your page." : tab === "Links" ? "Build a page people want to click." : "Make your page feel unmistakably you."}</p></div><div className="header-actions"><button className="icon-button" onClick={() => toast.info("No new notifications")}><Bell size={18} /></button><button className="share-button" onClick={copyProfile}>{copied ? <Check size={16} /> : <Share2 size={16} />} {copied ? "Copied" : "Share profile"}</button><button className="profile-button"><div className="avatar avatar-small">SC</div><ChevronDown size={15} /></button></div></header>

        <div className="content-grid">
          <section className="workspace">
            {tab === "Overview" && <>
              <div className="section-heading"><div><h2>Performance snapshot</h2><p>Last 7 days <span className="muted-dot">•</span> Nov 26 – Dec 02, 2026</p></div><button className="outline-button">Last 7 days <ChevronDown size={15} /></button></div>
              <div className="metrics-grid"><Metric label="Profile visits" value="48,291" change="18.4%" icon={Eye} /><Metric label="Link clicks" value="31,847" change="12.8%" icon={Activity} /><Metric label="Click-through rate" value="65.9%" change="4.2%" icon={BarChart3} /><Metric label="New followers" value="2,184" change="9.7%" icon={Users} /></div>
              <div className="lower-grid"><div className="panel chart-panel"><div className="panel-heading"><div><h3>Page activity</h3><p>Clicks and visits over time</p></div><div className="chart-legend"><span><i className="legend-lime" /> Visits</span><span><i className="legend-ink" /> Clicks</span></div></div><div className="chart"><div className="chart-y"><span>8k</span><span>6k</span><span>4k</span><span>2k</span><span>0</span></div><div className="chart-body"><div className="grid-lines"><i /><i /><i /><i /><i /></div><svg viewBox="0 0 620 170" preserveAspectRatio="none" className="chart-svg"><path d="M0 132 C36 128, 58 106, 91 114 S138 80, 180 91 S225 52, 266 75 S310 47, 353 63 S400 36, 444 48 S490 28, 535 39 S580 13, 620 21" className="chart-line lime-line" /><path d="M0 151 C38 145, 66 136, 91 142 S137 117, 180 125 S223 89, 266 108 S315 93, 353 102 S399 78, 444 91 S493 70, 535 76 S580 53, 620 57" className="chart-line ink-line" /></svg><div className="chart-x"><span>Nov 26</span><span>Nov 28</span><span>Nov 30</span><span>Dec 02</span></div></div></div></div><div className="panel top-links"><div className="panel-heading"><div><h3>Top links</h3><p>Where your audience goes next</p></div><button className="text-button" onClick={() => setTab("Links")}>View all <ArrowUpRight size={14} /></button></div>{links.slice(0, 3).map((link, index) => { const Icon = iconMap[link.icon]; return <div className="top-link-row" key={link.id}><span className="rank">0{index + 1}</span><span className="mini-icon"><Icon size={15} /></span><div className="top-link-info"><strong>{link.title}</strong><small>{link.url}</small></div><span className="top-link-clicks">{link.clicks}</span></div> })}</div></div>
            </>}

            {tab === "Links" && <div className="links-workspace"><div className="section-heading"><div><h2>Profile links</h2><p>{links.length} links <span className="muted-dot">•</span> {visibleLinks.length} visible on profile</p></div><button className="primary-button" onClick={addLink}><Plus size={16} /> Add link</button></div><div className="link-list">{links.map((link) => { const Icon = iconMap[link.icon]; return <div className={`editor-link-row ${!link.active ? "is-hidden" : ""}`} key={link.id}><GripVertical className="grip" size={17} /><span className="link-icon"><Icon size={17} /></span><div className="editor-link-info"><strong>{link.title}</strong><small>{link.url} <span>• {link.clicks} clicks</span></small></div><button className="row-action" onClick={() => toast.info("Inline editing is ready for your next change")}><Pencil size={16} /></button><button className={`switch ${link.active ? "on" : ""}`} onClick={() => toggleLink(link.id)} aria-label="Toggle link visibility"><span /></button><button className="row-action delete" onClick={() => removeLink(link.id)}><Trash2 size={16} /></button></div>})}<button className="add-link-dashed" onClick={addLink}><Plus size={18} /> Add another link</button></div><div className="tip-card"><Sparkles size={18} /><div><strong>Tip: give every link a job</strong><p>Profiles with a focused top link get 23% more clicks. Lead with what matters most right now.</p></div><X size={16} /></div></div>}

            {tab === "Appearance" && <div className="appearance-workspace"><div className="section-heading"><div><h2>Appearance</h2><p>Shape your public profile in a few clicks.</p></div><button className="primary-button" onClick={() => toast.success("Appearance saved")}>Save changes</button></div><div className="appearance-panel panel"><div className="panel-heading"><div><h3>Choose a vibe</h3><p>Start with a preset, then make it yours.</p></div></div><div className="theme-grid">{(Object.keys(themeData) as ThemeKey[]).map((key) => <button key={key} className={`theme-option ${theme === key ? "selected" : ""}`} onClick={() => setTheme(key)}><div className="theme-swatch" style={{ background: themeData[key].bg }}><div style={{ background: themeData[key].card, color: themeData[key].text }}><span style={{ background: themeData[key].accent }} /><span /><span /></div></div><strong>{themeData[key].name}</strong><small>{themeData[key].label}</small>{theme === key && <span className="theme-check"><Check size={12} /></span>}</button>)}</div><div className="appearance-fields"><label>Profile title <input defaultValue="Sarah Chen" /></label><label>Accent color <div className="color-input"><span style={{ background: selectedTheme.accent }} />{selectedTheme.accent}<ChevronDown size={14} /></div></label><label>Button style <select defaultValue="soft"><option value="soft">Soft & rounded</option><option value="sharp">Sharp & editorial</option></select></label></div></div></div>}
          </section>

          <aside className="preview-column"><div className="preview-header"><div><span>Live preview</span><small><span className="live-dot" /> Changes are instant</small></div><button className="preview-open" onClick={() => toast.info("Opening public profile preview") }><ExternalLink size={15} /> Open</button></div><div className="phone-frame"><div className="phone-top"><span className="phone-camera" /><span className="phone-time">9:41</span><span className="phone-status">● ●</span></div><div className="profile-preview" style={{ background: selectedTheme.bg, color: selectedTheme.text }}><button className="preview-more"><MoreHorizontal size={17} /></button><div className="preview-avatar">SC</div><h3>Sarah Chen <span className="verified">✓</span></h3><p className="preview-handle">@sarahchen</p>{isEditingBio ? <div className="bio-edit"><input value={bio} onChange={(e) => setBio(e.target.value)} autoFocus /><button onClick={() => setIsEditingBio(false)}><Check size={14} /></button></div> : <button className="preview-bio" onClick={() => setIsEditingBio(true)}>{bio} <Pencil size={12} /></button>}<div className="social-row"><Instagram size={16} /><Youtube size={16} /><Twitter size={16} /><Linkedin size={16} /></div><div className="preview-links">{visibleLinks.map((link) => { const Icon = iconMap[link.icon]; return <button className="preview-link" key={link.id} style={{ background: selectedTheme.card, color: selectedTheme.text }}><Icon size={16} /><span>{link.title}</span><MoreHorizontal size={15} /></button> })}</div><div className="preview-footer"><div className="mini-mark"><span /><span /></div> <span>linknest</span></div></div></div><div className="preview-footer-actions"><button className="profile-url" onClick={copyProfile}><Link2 size={14} /> linknest.bio/sarahchen <Copy size={14} /></button><button className={`live-toggle ${profileLive ? "on" : ""}`} onClick={() => { setProfileLive(!profileLive); toast.info(profileLive ? "Profile hidden from public" : "Profile is live again"); }}><span /> {profileLive ? "Live" : "Hidden"}</button></div></aside>
        </div>
      </main>
    </div>
  );
}

export default Home;
