import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GripVertical,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  Link2,
  Menu,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  QrCode,
  Rocket,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

type Tab = "Home" | "Links" | "Design" | "Audience" | "Settings";
type IconName = "link" | "video" | "image" | "file" | "shop";
type Theme = { name: string; bg: string; card: string; ink: string; accent: string; radius: number };
type LinkItem = { id: string; title: string; url: string; description: string; icon: IconName; active: boolean; clicks: number; featured: boolean };
type Profile = { name: string; handle: string; bio: string; avatar: string; verified: boolean; theme: Theme; socials: string[]; announcement: string; emailCapture: boolean; showBranding: boolean; links: LinkItem[] };

const themes: Theme[] = [
  { name: "Canvas", bg: "#f3f1ea", card: "#ffffff", ink: "#171916", accent: "#c9f36c", radius: 14 },
  { name: "After dark", bg: "#151918", card: "#252a27", ink: "#f5f7ee", accent: "#c9f36c", radius: 14 },
  { name: "Studio blue", bg: "#eaf0f6", card: "#ffffff", ink: "#102333", accent: "#9dc7ff", radius: 10 },
  { name: "Lemon", bg: "#e2f5a2", card: "#f7ffdf", ink: "#213116", accent: "#213116", radius: 22 },
];

const defaultProfile: Profile = {
  name: "Your Name", handle: "yourname", bio: "Make a home for everything you do.", avatar: "", verified: true, theme: themes[0], socials: ["Instagram", "YouTube", "X"], announcement: "New here? Start with your best link.", emailCapture: true, showBranding: true,
  links: [
    { id: "welcome", title: "My best work", url: "https://example.com", description: "A good place to start", icon: "link", active: true, clicks: 128, featured: true },
    { id: "newsletter", title: "Join my newsletter", url: "https://example.com/newsletter", description: "Notes, links, and behind the scenes", icon: "file", active: true, clicks: 84, featured: false },
    { id: "video", title: "Watch my latest video", url: "https://youtube.com", description: "New every Friday", icon: "video", active: true, clicks: 61, featured: false },
  ],
};

const iconOptions: { value: IconName; label: string }[] = [{ value: "link", label: "Link" }, { value: "video", label: "Video" }, { value: "image", label: "Image" }, { value: "file", label: "Article" }, { value: "shop", label: "Product" }];
const iconGlyph: Record<IconName, string> = { link: "↗", video: "▶", image: "✦", file: "▤", shop: "$" };
const featureGroups = [
  { title: "Conversion", items: ["Email capture", "Announcement bar", "Featured link", "Verified badge", "Custom CTA labels", "Smart link redirects", "UTM tracking", "Link scheduling"] },
  { title: "Growth", items: ["Visitor analytics", "Click analytics", "Top link report", "QR code sharing", "Social icons", "SEO metadata", "Share image", "Custom domain"] },
  { title: "Creator tools", items: ["Digital products", "Tip jar", "Media embeds", "Newsletter signup", "Link thumbnails", "Testimonials", "Pinned posts", "Brand partnerships"] },
];

function loadProfile(): Profile {
  try { const saved = localStorage.getItem("linknest-profile"); return saved ? { ...defaultProfile, ...JSON.parse(saved), theme: { ...themes[0], ...JSON.parse(saved).theme } } : defaultProfile; } catch { return defaultProfile; }
}

function readSharedProfile(): Profile | null {
  try {
    const encoded = new URLSearchParams(window.location.search).get("profile");
    if (!encoded) return null;
    const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded)))) as Partial<Profile>;
    return { ...defaultProfile, ...parsed, theme: { ...themes[0], ...(parsed.theme || {}) }, links: parsed.links || defaultProfile.links };
  } catch {
    return null;
  }
}

function encodeProfile(profile: Profile) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(profile))));
}

function IconBox({ icon }: { icon: IconName }) { return <span className={`icon-box icon-${icon}`}>{iconGlyph[icon]}</span>; }

function PublicProfile({ profile, onEdit }: { profile: Profile; onEdit: () => void }) {
  const visible = profile.links.filter((link) => link.active);
  return <div className="public-page" style={{ background: profile.theme.bg, color: profile.theme.ink }}>
    <div className="public-card">
      <button className="public-menu"><MoreHorizontal size={18} /></button>
      <div className="public-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : profile.name.slice(0, 2).toUpperCase()}</div>
      <h1>{profile.name} {profile.verified && <span className="verified">✓</span>}</h1><p className="public-handle">@{profile.handle}</p><p className="public-bio">{profile.bio}</p>
      <div className="public-socials">{profile.socials.map((social) => <span key={social}>{social}</span>)}</div>
      {profile.announcement && <div className="announcement"><Zap size={14} /> {profile.announcement}</div>}
      <div className="public-links">{visible.map((link) => <a className={`public-link ${link.featured ? "featured" : ""}`} key={link.id} href={link.url} target="_blank" rel="noreferrer" style={{ background: profile.theme.card, borderRadius: profile.theme.radius }}><IconBox icon={link.icon} /><span><strong>{link.title}</strong>{link.description && <small>{link.description}</small>}</span><ArrowDown size={15} className="external-arrow" /></a>)}</div>
      {profile.emailCapture && <div className="email-card" style={{ background: profile.theme.card, borderRadius: profile.theme.radius }}><strong>Stay in the loop</strong><small>Occasional notes. Never spam.</small><div><input placeholder="you@example.com" /><button style={{ background: profile.theme.accent, color: profile.theme.ink }}>Join</button></div></div>}
      <div className="public-bottom"><span>{profile.showBranding ? "Made with LinkNest" : ""}</span><button onClick={onEdit}>Edit page</button></div>
    </div>
  </div>;
}

function Metric({ label, value, change }: { label: string; value: string; change: string }) { return <div className="stat-card"><span>{label}</span><strong>{value}</strong><small><b>↗ {change}</b> this week</small></div>; }

export default function Home() {
  const [, navigate] = useLocation();
  const [isPublic] = useRoute("/p/:handle");
  const [profile, setProfile] = useState<Profile>(() => readSharedProfile() || loadProfile());
  const [tab, setTab] = useState<Tab>("Home");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => Object.fromEntries(featureGroups.flatMap((group) => group.items.map((item) => [item, true]))));

  useEffect(() => { localStorage.setItem("linknest-profile", JSON.stringify(profile)); }, [profile]);
  if (isPublic) return <PublicProfile profile={profile} onEdit={() => navigate("/")} />;

  const visibleLinks = profile.links.filter((link) => link.active);
  const filteredLinks = profile.links.filter((link) => `${link.title} ${link.url} ${link.description}`.toLowerCase().includes(search.toLowerCase()));
  const update = (patch: Partial<Profile>) => setProfile((current) => ({ ...current, ...patch }));
  const updateLink = (id: string, patch: Partial<LinkItem>) => setProfile((current) => ({ ...current, links: current.links.map((link) => link.id === id ? { ...link, ...patch } : link) }));
  const addLink = () => { const link: LinkItem = { id: crypto.randomUUID(), title: "New link", url: "https://", description: "", icon: "link", active: true, clicks: 0, featured: false }; setProfile((current) => ({ ...current, links: [...current.links, link] })); setEditing(link); setShowAdd(false); setTab("Links"); };
  const removeLink = (id: string) => { setProfile((current) => ({ ...current, links: current.links.filter((link) => link.id !== id) })); toast.success("Link removed"); };
  const moveLink = (id: string, direction: -1 | 1) => setProfile((current) => { const index = current.links.findIndex((link) => link.id === id); const next = index + direction; if (index < 0 || next < 0 || next >= current.links.length) return current; const links = [...current.links]; [links[index], links[next]] = [links[next], links[index]]; return { ...current, links }; });
  const copyProfile = () => { const url = `${window.location.origin}/p/${profile.handle}?profile=${encodeProfile(profile)}`; navigator.clipboard?.writeText(url); setCopied(true); toast.success("Portable public profile URL copied"); setTimeout(() => setCopied(false), 1800); };
  const downloadProfile = () => { const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${profile.handle}-linknest.json`; anchor.click(); URL.revokeObjectURL(url); toast.success("Profile backup downloaded"); };
  const resetProfile = () => { if (confirm("Reset this profile to the starter data?")) { setProfile(defaultProfile); toast.success("Profile reset"); } };

  const navItems: { tab: Tab; icon: typeof LayoutDashboard; label: string }[] = [{ tab: "Home", icon: LayoutDashboard, label: "Overview" }, { tab: "Links", icon: Link2, label: "Links" }, { tab: "Design", icon: Palette, label: "Design" }, { tab: "Audience", icon: Inbox, label: "Audience" }, { tab: "Settings", icon: Settings, label: "Settings" }];

  return <div className="studio-shell">
    <aside className={`studio-sidebar ${mobileNav ? "open" : ""}`}><div className="logo-row"><div className="logo-mark"><span /><span /></div><b>linknest</b><button className="close-mobile" onClick={() => setMobileNav(false)}><X size={18} /></button></div><div className="profile-switch"><div className="profile-avatar">{profile.name.slice(0, 2).toUpperCase()}</div><div><b>{profile.name}</b><small>@{profile.handle}</small></div><ChevronDown size={15} /></div><nav>{navItems.map(({ tab: itemTab, icon: NavIcon, label }) => <button key={itemTab} className={tab === itemTab ? "selected" : ""} onClick={() => { setTab(itemTab); setMobileNav(false); }}><NavIcon size={17} /> {label}{itemTab === "Audience" && <span className="nav-badge">12</span>}</button>)}</nav><div className="sidebar-note"><Sparkles size={16} /><b>LinkNest Pro</b><p>Sell, grow, and understand your audience from one simple page.</p><button onClick={() => toast.success("Pro features are ready to explore")}>Explore features <ExternalLink size={13} /></button></div><div className="sidebar-footer"><button onClick={() => toast.info("Help center is coming soon")}><CircleHelp size={17} /> Help center</button><button onClick={downloadProfile}><Download size={17} /> Backup profile</button><div className="account-row"><div className="profile-avatar">{profile.name.slice(0, 2).toUpperCase()}</div><span><b>{profile.name}</b><small>Free plan</small></span><MoreHorizontal size={17} /></div></div></aside>

    <main className="studio-main"><header className="studio-header"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button><div><div className="status-line"><i /> Profile live <span>·</span> <button onClick={() => navigate(`/p/${profile.handle}`)}>View public page <ExternalLink size={12} /></button></div><h1>{tab === "Home" ? `Welcome back, ${profile.name.split(" ")[0]}` : tab}</h1><p>{tab === "Home" ? "Everything is looking good. Keep making things worth clicking." : tab === "Links" ? "Build a page your audience can navigate in one tap." : tab === "Design" ? "Make the page feel like yours." : tab === "Audience" ? "Own the relationship, not just the reach." : "Your profile, your rules."}</p></div><div className="header-actions"><button className="header-icon" onClick={() => toast.info("You're all caught up")}><Bell size={17} /></button><button className="header-share" onClick={copyProfile}>{copied ? <Check size={15} /> : <Share2 size={15} />} {copied ? "Copied" : "Share page"}</button></div></header>
      <div className="studio-body">
        {tab === "Home" && <section className="home-tab"><div className="hero-banner"><div><span className="eyebrow">YOUR LINKNEST AT A GLANCE</span><h2>Your page is ready to be shared.</h2><p>Customize the details, add your best links, and send people somewhere worth staying.</p><div className="hero-actions"><button className="solid-button" onClick={() => setTab("Links")}><Pencil size={15} /> Edit links</button><button className="ghost-button" onClick={() => navigate(`/p/${profile.handle}`)}><Eye size={15} /> Preview page</button></div></div><div className="completion-ring"><strong>{Math.min(100, 58 + profile.links.length * 8)}%</strong><small>complete</small></div></div><div className="section-title"><div><h2>Performance</h2><p>Last 7 days · all devices</p></div><button className="select-button">Last 7 days <ChevronDown size={14} /></button></div><div className="stat-grid"><Metric label="Page visits" value="1,284" change="18.4%" /><Metric label="Link clicks" value="763" change="12.8%" /><Metric label="Click-through rate" value="59.4%" change="4.2%" /><Metric label="New subscribers" value="86" change="9.7%" /></div><div className="home-grid"><div className="card analytics-card"><div className="card-head"><div><h3>Click activity</h3><p>Clicks across your links</p></div><div className="legend"><span><i className="lime" /> Clicks</span><span><i className="dark" /> Visits</span></div></div><div className="bars">{[38, 50, 42, 72, 58, 64, 88, 71, 94, 78, 65, 86].map((height, index) => <div key={index} className="bar-col"><div className="bar" style={{ height: `${height}%` }} /><small>{["M", "T", "W", "T", "F", "S", "S", "M", "T", "W", "T", "F"][index]}</small></div>)}</div></div><div className="card checklist-card"><div className="card-head"><div><h3>Make it yours</h3><p>Small steps, better conversion</p></div><span className="check-count">{Math.min(4, profile.links.length)} / 4</span></div>{["Add 3 links", "Write a clear bio", "Choose a theme", "Share your page"].map((item, index) => <button key={item} className="check-row" onClick={() => index === 0 ? setTab("Links") : index === 1 ? setTab("Design") : index === 3 ? copyProfile() : setTab("Design")}><span className={index < Math.min(4, profile.links.length) ? "checked" : ""}>{index < Math.min(4, profile.links.length) ? <Check size={12} /> : null}</span>{item}<ArrowUp size={14} className="check-arrow" /></button>)}</div></div></section>}

        {tab === "Links" && <section className="links-tab"><div className="tab-toolbar"><div><h2>Links</h2><p>{profile.links.length} items · {visibleLinks.length} visible on your page</p></div><button className="solid-button" onClick={addLink}><Plus size={15} /> Add link</button></div><div className="link-tools"><div className="search-input"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search links" /></div><button className="ghost-button" onClick={() => toast.info("Drag handles or use the arrows to reorder") }><AlignLeft size={15} /> Organize</button></div><div className="editor-list">{filteredLinks.map((link) => <div className={`editor-row ${!link.active ? "disabled" : ""}`} key={link.id}><GripVertical size={17} className="drag-handle" /><IconBox icon={link.icon} /><div className="editor-copy"><b>{link.title}</b><span>{link.url.replace("https://", "")} {link.clicks > 0 && <em>· {link.clicks} clicks</em>}</span></div>{link.featured && <span className="featured-tag">Featured</span>}<button className="tiny-icon" onClick={() => moveLink(link.id, -1)}><ArrowUp size={15} /></button><button className="tiny-icon" onClick={() => moveLink(link.id, 1)}><ArrowDown size={15} /></button><button className={`toggle ${link.active ? "on" : ""}`} onClick={() => updateLink(link.id, { active: !link.active })}><i /></button><button className="tiny-icon" onClick={() => setEditing(link)}><Pencil size={15} /></button><button className="tiny-icon danger" onClick={() => removeLink(link.id)}><Trash2 size={15} /></button></div>)}{filteredLinks.length === 0 && <div className="empty-state"><Search size={22} /><b>No links found</b><span>Try another search or add a new one.</span></div>}<button className="add-row" onClick={addLink}><Plus size={17} /> Add another link</button></div><div className="feature-strip"><div><ShieldCheck size={18} /><b>Link protection</b><span>Free SSL, safe redirects, and automatic HTTPS on every link.</span></div><button onClick={() => toast.success("Your page is protected")}>Healthy <Check size={14} /></button></div></section>}

        {tab === "Design" && <section className="design-tab"><div className="tab-toolbar"><div><h2>Design</h2><p>Customize your profile without touching code.</p></div><button className="solid-button" onClick={() => toast.success("Design saved")}>Save design</button></div><div className="design-grid"><div className="card design-card"><div className="card-head"><div><h3>Theme presets</h3><p>Choose a starting point.</p></div></div><div className="theme-options">{themes.map((theme) => <button key={theme.name} className={profile.theme.name === theme.name ? "theme-card active" : "theme-card"} onClick={() => update({ theme })}><span className="theme-preview" style={{ background: theme.bg }}><i style={{ background: theme.card }} /><i style={{ background: theme.accent }} /></span><b>{theme.name}</b><small>{profile.theme.name === theme.name ? "Selected" : "Use theme"}</small>{profile.theme.name === theme.name && <span className="theme-check"><Check size={12} /></span>}</button>)}</div><div className="field-grid"><label>Display name<input value={profile.name} onChange={(event) => update({ name: event.target.value })} /></label><label>Handle<input value={profile.handle} onChange={(event) => update({ handle: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} /></label><label className="wide">Bio<textarea value={profile.bio} onChange={(event) => update({ bio: event.target.value })} maxLength={140} /><small>{profile.bio.length}/140</small></label></div></div><div className="card mini-settings"><div className="card-head"><div><h3>Profile controls</h3><p>Make your public page more useful.</p></div></div>{[["Verified badge", "Show trust on your profile", "verified"], ["Email capture", "Collect audience emails", "emailCapture"], ["LinkNest branding", "Keep the free badge visible", "showBranding"]].map(([label, description, key]) => <div className="setting-row" key={key}><div><b>{label}</b><span>{description}</span></div><button className={`toggle ${profile[key as keyof Profile] ? "on" : ""}`} onClick={() => update({ [key]: !profile[key as keyof Profile] } as Partial<Profile>)}><i /></button></div>)}<div className="setting-divider" /><label className="stacked-label">Announcement bar<input value={profile.announcement} onChange={(event) => update({ announcement: event.target.value })} placeholder="Share a quick update" /></label><button className="upload-button" onClick={() => toast.info("Paste an image URL in the next upload flow")}><ImagePlus size={16} /> Add profile image</button></div></div></section>}

        {tab === "Audience" && <section className="audience-tab"><div className="tab-toolbar"><div><h2>Audience</h2><p>Build an audience you can reach directly.</p></div><button className="solid-button" onClick={() => toast.success("Audience export prepared")}>Export CSV <Download size={15} /></button></div><div className="audience-hero"><div className="audience-icon"><Inbox size={22} /></div><div><h3>86 people joined your list</h3><p>Your email capture is active on the public page. Keep sharing to grow it.</p></div><button className="ghost-button" onClick={() => toast.info("Your signup form is live on the preview")}>View form <ExternalLink size={14} /></button></div><div className="audience-grid"><div className="card"><div className="card-head"><div><h3>Recent subscribers</h3><p>Collected with consent from your page</p></div><button className="text-button">View all</button></div>{["alex@example.com", "maria@studio.co", "hello@northstar.design", "jordan@maker.place"].map((email, index) => <div className="subscriber" key={email}><div className="subscriber-avatar">{email[0].toUpperCase()}</div><span>{email}</span><small>{index + 1}d ago</small></div>)}</div><div className="card feature-card"><Sparkles size={20} /><h3>Turn visitors into fans</h3><p>Add a newsletter promise, a free download, or a welcome sequence to give people a reason to stay connected.</p><button className="solid-button" onClick={() => setTab("Design")}>Improve signup <ArrowUp size={14} /></button></div></div></section>}

        {tab === "Settings" && <section className="settings-tab"><div className="tab-toolbar"><div><h2>Settings</h2><p>Manage your LinkNest workspace and profile data.</p></div></div><div className="settings-grid"><div className="card settings-card"><div className="card-head"><div><h3>Profile URL</h3><p>This is the address you share everywhere.</p></div><QrCode size={19} /></div><div className="url-box"><Link2 size={15} /><span>{window.location.origin}/p/{profile.handle}</span><button onClick={copyProfile}><Copy size={14} /></button></div><div className="settings-actions"><button onClick={() => navigate(`/p/${profile.handle}`)}><ExternalLink size={14} /> Open page</button><button onClick={() => toast.info("Custom domains are available on Pro")}>Connect domain</button></div></div><div className="card settings-card"><div className="card-head"><div><h3>Data portability</h3><p>Your content belongs to you.</p></div><FileText size={19} /></div><p className="settings-description">Download a backup of your links, design, and audience settings. Import support is ready for your next workspace.</p><div className="settings-actions"><button onClick={downloadProfile}><Download size={14} /> Download backup</button><button onClick={resetProfile}><Trash2 size={14} /> Reset demo data</button></div></div><div className="card feature-matrix"><div className="card-head"><div><h3>Feature controls</h3><p>Turn on the tools you need as you grow.</p></div><Rocket size={19} /></div>{featureGroups.map((group) => <div className="feature-group" key={group.title}><b>{group.title}</b>{group.items.map((item) => <label key={item}><span>{item}</span><button className={`toggle ${enabled[item] ? "on" : ""}`} onClick={() => setEnabled((current) => ({ ...current, [item]: !current[item] }))}><i /></button></label>)}</div>)}</div></div></section>}
      </div>
    </main>

    <aside className="preview-dock"><div className="dock-head"><div><b>Live preview</b><span><i /> autosaved</span></div><button onClick={() => navigate(`/p/${profile.handle}`)}><ExternalLink size={14} /> Open</button></div><div className="preview-phone"><div className="phone-bar"><span>9:41</span><i /><span>● ●</span></div><div className="phone-content" style={{ background: profile.theme.bg, color: profile.theme.ink }}><div className="phone-avatar">{profile.name.slice(0, 2).toUpperCase()}</div><b className="phone-name">{profile.name} {profile.verified && <span>✓</span>}</b><small>@{profile.handle}</small><p>{profile.bio}</p><div className="phone-socials">{profile.socials.map((social) => <span key={social}>{social.slice(0, 1)}</span>)}</div>{profile.announcement && <div className="phone-announcement">{profile.announcement}</div>}<div className="phone-links">{visibleLinks.slice(0, 4).map((link) => <div key={link.id} style={{ background: profile.theme.card, borderRadius: profile.theme.radius }}><IconBox icon={link.icon} /><span>{link.title}</span><MoreHorizontal size={13} /></div>)}</div><small className="phone-brand">{profile.showBranding ? "linknest" : ""}</small></div></div><div className="dock-actions"><button onClick={copyProfile}><Copy size={14} /> {copied ? "Copied" : "Copy URL"}</button><button onClick={downloadProfile}><Download size={14} /> Backup</button></div></aside>

    {editing && <div className="modal-backdrop" onClick={() => setEditing(null)}><div className="modal" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><b>{editing.title === "New link" ? "Add a link" : "Edit link"}</b><span>Changes save automatically.</span></div><button onClick={() => setEditing(null)}><X size={18} /></button></div><label>Title<input value={editing.title} onChange={(event) => { const value = event.target.value; setEditing({ ...editing, title: value }); updateLink(editing.id, { title: value }); }} /></label><label>URL<input value={editing.url} onChange={(event) => { const value = event.target.value; setEditing({ ...editing, url: value }); updateLink(editing.id, { url: value }); }} /></label><label>Description <span className="optional">optional</span><input value={editing.description} onChange={(event) => { const value = event.target.value; setEditing({ ...editing, description: value }); updateLink(editing.id, { description: value }); }} /></label><label>Link type<select value={editing.icon} onChange={(event) => { const value = event.target.value as IconName; setEditing({ ...editing, icon: value }); updateLink(editing.id, { icon: value }); }}>{iconOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><div className="modal-footer"><button className="danger-button" onClick={() => { removeLink(editing.id); setEditing(null); }}><Trash2 size={14} /> Delete</button><button className="solid-button" onClick={() => setEditing(null)}>Done <Check size={14} /></button></div></div></div>}
  </div>;
}
