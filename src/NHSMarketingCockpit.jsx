import { useState, useRef, useEffect, useCallback } from "react";
import { MARKETER, COMMUNITY, LOT_INVENTORY, MARKET_DATA, COMPETITORS, EVENTS, SIGNALS, CONTENT_QUEUE, CONTENT_TEMPLATES, CAMPAIGNS, CHAT_RESPONSES } from "./mockData.js";

const VIEWS = ["calendar", "signals", "create"];

const STATUS_COLORS = {
  draft: { bg: "#FAEEDA", color: "#854F0B" },
  review: { bg: "#E6F1FB", color: "#185FA5" },
  ready: { bg: "#E1F5EE", color: "#0F6E56" },
  approved: { bg: "#E1F5EE", color: "#0F6E56" },
  published: { bg: "#EEEDFE", color: "#534AB7" },
};

const URGENCY_COLORS = {
  high: { bg: "#FCEBEB", color: "#A32D2D" },
  medium: { bg: "#FAEEDA", color: "#854F0B" },
  low: { bg: "#E1F5EE", color: "#0F6E56" },
};

const SIGNAL_TYPE_COLORS = {
  inventory: { bg: "#FCEBEB", color: "#A32D2D", icon: "📦" },
  traffic: { bg: "#E1F5EE", color: "#0F6E56", icon: "👣" },
  competitor: { bg: "#FAEEDA", color: "#854F0B", icon: "⚔️" },
  seasonal: { bg: "#FFF0E6", color: "#9C4D1A", icon: "🌸" },
  education: { bg: "#E6F1FB", color: "#185FA5", icon: "🎓" },
  product: { bg: "#EEEDFE", color: "#534AB7", icon: "🏠" },
  market: { bg: "#E6F1FB", color: "#185FA5", icon: "📈" },
  prospect: { bg: "#FCEBEB", color: "#A32D2D", icon: "🎯" },
};

const EVENT_TYPE_ICONS = {
  "grand-opening": "🏡", realtor: "🤝", workshop: "🎓", community: "🎉",
  launch: "🚀", education: "📚", campaign: "📣", showcase: "✨",
};

const CHANNEL_BADGES = {
  social: { bg: "#E6F1FB", color: "#185FA5" },
  email: { bg: "#E1F5EE", color: "#0F6E56" },
  print: { bg: "#FAEEDA", color: "#854F0B" },
  deck: { bg: "#EEEDFE", color: "#534AB7" },
};

const fmtPrice = (n) => n >= 1000000 ? `$${(n/1000000).toFixed(1)}M` : `$${(n/1000).toFixed(0)}K`;

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.draft;
  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: s.bg, color: s.color, fontWeight: 600, textTransform: "uppercase" }}>{status}</span>;
}

function UrgencyBadge({ urgency }) {
  const u = URGENCY_COLORS[urgency] || URGENCY_COLORS.low;
  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: u.bg, color: u.color, fontWeight: 600, textTransform: "uppercase" }}>{urgency}</span>;
}

// AI content generation based on signal/event context
function generateContent(type, context) {
  const templates = {
    social: {
      headline: "",
      body: "",
      cta: "Learn More",
      hashtags: "#Bridgeland #PerryHomes #CypressTX #NewHome",
      visualDirection: "",
    },
    email: {
      subject: "",
      preheader: "",
      headline: "",
      body: "",
      cta: "Learn More",
      visualDirection: "",
    },
    flyer: {
      headline: "",
      subheadline: "",
      body: "",
      cta: "Visit Today",
      visualDirection: "",
    },
    deck: {
      title: "",
      subtitle: "Perry Homes | Bridgeland — Prairieland Village",
      slides: "",
      cta: "Schedule a Tour",
      visualDirection: "Professional design. Use Bridgeland brand colors. High-quality community aerials.",
    },
    blog: {
      headline: "",
      metaDescription: "",
      body: "",
      cta: "Explore Floor Plans",
      visualDirection: "",
    },
    ad: {
      headline: "",
      description: "",
      body: "",
      cta: "Schedule Tour",
      visualDirection: "",
    },
  };

  const base = templates[type] || templates.social;

  if (context?.signal) {
    const s = context.signal;
    if (type === "social") {
      if (s.type === "inventory") {
        base.headline = `Only ${s.data.available} Premium 80' Lots Left`;
        base.body = `Only ${s.data.available} premium 80' homesites remain at Bridgeland's Prairieland Village. These estate-sized lots start at $830K and offer 3,400–5,600 sqft of living space with Perry Homes' signature craftsmanship.\n\n🏡 Don't miss your chance — schedule a private tour today.\n📍 19422 Tobiano Park Dr, Cypress TX`;
        base.cta = "Schedule Tour";
        base.visualDirection = "Aerial drone shot of 80' lot section with 'Only 3 Left' overlay badge.";
      } else if (s.type === "traffic") {
        base.headline = "Bridgeland Is Buzzing This Spring";
        base.body = `Walk-in traffic is up ${s.data.change}% this week at Bridgeland! Families are discovering what makes Prairieland Village the #1 choice in Cypress.\n\nFrom $440K — tour our model homes and see why everyone's talking about Bridgeland.\n\n🌸 Open daily 10am–6pm`;
        base.cta = "Plan Your Visit";
        base.visualDirection = "Lifestyle shot of families touring model home. Warm, spring vibes.";
      } else if (s.type === "competitor") {
        base.headline = "Summer Events at Bridgeland";
        base.body = `This summer, experience the best of lakeside living at Bridgeland. Our Sunset Concert Series, pool complex, and 3,000+ acres of trails make every weekend an adventure.\n\n🎵 Live music\n🏊 Resort-style pools\n🌳 150+ miles of trails\n\nBridgeland — where life is the amenity.`;
        base.cta = "Explore Bridgeland";
        base.visualDirection = "Sunset shot at Bridgeland lake with concert setup. Warm lighting.";
      } else if (s.type === "seasonal") {
        base.headline = "Spring Is the Perfect Time to Buy";
        base.body = `Spring buying season is here! Perry Homes at Bridgeland has 29 homesites available from $440K. With Cy-Fair ISD schools and 3,000+ acres of amenities, now is the time to make your move.\n\n🌷 Special spring pricing on select lots\n🏡 Tour our models today`;
        base.cta = "View Availability";
        base.visualDirection = "Spring flowers in front of model home. Bright, optimistic tone.";
      } else if (s.type === "education") {
        base.headline = "Cy-Fair ISD: #1 in Greater Houston";
        base.body = `Big news for families! Cy-Fair ISD has been ranked the #1 large school district in Greater Houston. Bridgeland families enjoy access to top-rated schools just minutes from home.\n\n🎓 Bridgeland High School\n📚 Pope Elementary (walking distance!)\n🏆 95%+ graduation rate\n\nGive your family the best.`;
        base.cta = "Explore Bridgeland";
        base.visualDirection = "School campus photo with students. Family lifestyle overlay.";
      } else if (s.type === "market") {
        base.headline = "Your Home, Your Best Investment";
        base.body = `Home values in Cypress (77433) are up ${s.data.yoyChange}% year-over-year. The median home price has reached ${fmtPrice(s.data.medianPrice)} — and new construction in Bridgeland continues to appreciate.\n\nBuild your future with Perry Homes, starting from $440K.\n\n📈 Strong appreciation\n🏡 Energy-efficient new construction`;
        base.cta = "Learn More";
        base.visualDirection = "Modern home exterior with value/growth infographic overlay.";
      } else if (s.type === "prospect") {
        base.headline = "Your Dream 55' Homesite Awaits";
        base.body = `Our 55' homesites at Bridgeland offer the perfect balance of space and value. Starting at $570K with 2,400–3,400 sqft, these homes feature Perry Homes' energy-efficient designs and Cy-Fair ISD schools.\n\n⏰ Limited availability — don't wait.\n🏡 Schedule your private showing today.`;
        base.cta = "View 55' Plans";
        base.visualDirection = "55' model home interior. Open floor plan, natural light.";
      } else {
        base.headline = "Discover Bridgeland by Perry Homes";
        base.body = `New homes from $440K in Cypress, TX. Cy-Fair ISD schools, 3,000+ acres of amenities, and Perry Homes' award-winning designs.\n\n🏡 Tour our model homes today.\n📍 19422 Tobiano Park Dr, Cypress TX`;
        base.cta = "Schedule Tour";
        base.visualDirection = "Community lifestyle shot with model home.";
      }
    } else if (type === "email") {
      base.subject = s.type === "inventory" ? "Only 3 Premium Lots Left — Act Now" : s.type === "education" ? "Cy-Fair ISD Ranked #1 — See Why Families Choose Bridgeland" : s.type === "seasonal" ? "Spring Into Your New Home at Bridgeland" : s.type === "prospect" ? "We Saved Something Special for You" : `${s.title} — Bridgeland Update`;
      base.preheader = s.type === "inventory" ? "Premium 80' homesites are almost gone" : s.type === "education" ? "Top-rated schools, minutes from your front door" : "Exciting news from Bridgeland";
      base.headline = s.title;
      base.body = `Dear [First Name],\n\n${s.description}\n\n${s.recommendation}\n\nAt Bridgeland's Prairieland Village, Perry Homes offers new construction from $440K with 4 lot sizes, Cy-Fair ISD schools, and 3,000+ acres of community amenities.\n\nWe'd love to show you what makes Bridgeland special.\n\nWarm regards,\nRachel Torres\nMarketing Manager, New Home Star`;
      base.cta = "Schedule Your Tour";
      base.visualDirection = "Hero image of model home. Clean layout. Event details card.";
    } else if (type === "ad") {
      base.headline = s.type === "inventory" ? "Only 3 Left — 80' Lots" : s.type === "seasonal" ? "Spring Pricing — From $440K" : "New Homes from $440K";
      base.description = s.type === "inventory" ? "Premium estate lots at Bridgeland. Starting $830K. Act now." : `Perry Homes at Bridgeland — Cypress, TX. Cy-Fair ISD.`;
      base.body = `${s.title}\n\n${s.recommendation}\n\n🏡 Perry Homes at Bridgeland\n📍 Cypress, TX 77433\n\nSchedule your tour today →`;
      base.cta = "Schedule Tour";
      base.visualDirection = "Model home hero. Price overlay. Clear CTA button.";
    } else if (type === "blog") {
      base.headline = s.type === "education" ? "Why Cy-Fair ISD Families Choose Bridgeland" : s.type === "market" ? "Cypress Home Values Continue to Rise — What It Means for Buyers" : `${s.title} — What You Need to Know`;
      base.metaDescription = `${s.description.slice(0, 130)}...`;
      base.body = `# ${base.headline}\n\n${s.description}\n\n## What This Means for You\n${s.recommendation}\n\n## About Bridgeland\nBridgeland is the #1 selling master-planned community in Greater Houston, featuring 11,500 acres of nature trails, resort-style pools, and top-rated Cy-Fair ISD schools. Perry Homes offers new construction from $440K.\n\n## Next Steps\nVisit our model homes at 19422 Tobiano Park Dr, Cypress TX 77433, or schedule a private tour today.`;
      base.cta = "Schedule a Tour";
      base.visualDirection = "Featured image related to topic. In-post community photos.";
    } else if (type === "deck") {
      base.title = s.title;
      base.slides = `Slide 1: Cover — ${s.title}\nSlide 2: The Opportunity — ${s.description}\nSlide 3: Market Context — 77433 data, appreciation trends\nSlide 4: Bridgeland Community Overview — amenities, schools\nSlide 5: Perry Homes Product Lineup — 4 lot sizes, pricing\nSlide 6: Competitive Positioning — vs nearby communities\nSlide 7: Recommended Strategy — ${s.recommendation}\nSlide 8: Next Steps & Contact`;
    } else if (type === "flyer") {
      base.headline = s.title;
      base.subheadline = s.type === "inventory" ? "Premium 80' Homesites — Limited Availability" : "Perry Homes at Bridgeland";
      base.body = `${s.description}\n\n• New homes from $440K\n• Cy-Fair ISD schools\n• 3,000+ acres of amenities\n• 19422 Tobiano Park Dr, Cypress TX`;
      base.cta = "Schedule Tour";
      base.visualDirection = "Bold headline. Model home photo. Clean, modern layout. QR code.";
    }
  }

  if (context?.event) {
    const e = context.event;
    if (type === "social") {
      base.headline = e.name;
      base.body = `Join us for ${e.name} at Bridgeland!\n\n📅 ${e.date}\n📍 19422 Tobiano Park Dr, Cypress TX\n\n${e.description}\n\n${e.attendeesExpected > 0 ? `Expected: ${e.attendeesExpected}+ attendees` : ""}`;
      base.cta = "RSVP Now";
      base.visualDirection = `Event-themed imagery. ${e.type === "community" ? "Family-friendly, festive tone." : "Professional, inviting tone."}`;
    } else if (type === "email") {
      base.subject = `You're Invited — ${e.name}`;
      base.preheader = `Join us ${e.date} at Bridgeland`;
      base.headline = e.name;
      base.body = `Dear [First Name],\n\nYou're invited to ${e.name} at Bridgeland's Prairieland Village!\n\n📅 ${e.date}\n📍 19422 Tobiano Park Dr, Cypress, TX 77433\n\n${e.description}\n\nWe'd love to see you there.\n\nWarm regards,\nRachel Torres\nMarketing Manager, New Home Star`;
      base.cta = "RSVP Now";
      base.visualDirection = "Event hero image. Date/time card. RSVP button.";
    } else if (type === "flyer") {
      base.headline = e.name;
      base.subheadline = e.date;
      base.body = `${e.description}\n\n📍 19422 Tobiano Park Dr, Cypress, TX 77433\n${e.attendeesExpected > 0 ? `\nExpected: ${e.attendeesExpected}+ attendees` : ""}`;
      base.cta = "RSVP Today";
      base.visualDirection = "Event flyer design. Bold date. QR code for RSVP.";
    } else if (type === "deck") {
      base.title = e.name;
      base.slides = `Slide 1: Cover — ${e.name}\nSlide 2: Event Details — date, location, agenda\nSlide 3: Bridgeland Community — amenities, lifestyle\nSlide 4: Perry Homes — product lineup, pricing\nSlide 5: Why Bridgeland — schools, trails, pools\nSlide 6: Special Offers — event-day incentives\nSlide 7: Next Steps — schedule tour, RSVP`;
    }
  }

  return base;
}

function buildGammaPrompt(type, fields, template) {
  const lines = [
    `Create a professional ${template.label} for Perry Homes at Bridgeland — Prairieland Village, Cypress TX.`,
    "",
    "Brand: Perry Homes / New Home Star",
    "Community: Bridgeland — Prairieland Village",
    "Location: Cypress, TX 77433",
    "",
  ];

  Object.entries(fields).forEach(([key, value]) => {
    if (value && value.trim()) {
      const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1");
      lines.push(`${label}: ${value}`);
    }
  });

  lines.push("");
  lines.push(`Design Direction: ${fields.visualDirection || "Clean, modern, professional. Use warm earth tones and lifestyle photography."}`);
  lines.push("");
  lines.push("Style: Modern real estate marketing. Clean typography, high-quality imagery, professional layout.");
  lines.push("Audience: Home buyers in northwest Houston, families, professionals.");

  return lines.join("\n");
}

export default function NHSMarketingCockpit() {
  const [view, setView] = useState("calendar");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [createType, setCreateType] = useState("social");
  const [createFields, setCreateFields] = useState({});
  const [createContext, setCreateContext] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState([
    { from: "claude", text: "Good morning, Rachel. You've published **12 content pieces** this month across **3 active campaigns**." },
    { from: "claude", text: "**Spring Model Home Showcase** is Saturday — all content is ready. Push final social posts today." },
    { from: "claude", text: "**Priority:** Only 3 premium 80' lots remain — the scarcity social post is in draft. Finalize and publish before the weekend.\n\nThe **Realtor Brunch** deck needs a Q1 refresh. Want me to help draft the update?" },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMsgs, chatLoading]);

  // Toast auto-dismiss
  useEffect(() => {
    if (toastMsg) {
      const t = setTimeout(() => setToastMsg(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toastMsg]);

  // When switching to create view with context, generate content
  const openCreator = (type, context) => {
    setView("create");
    setCreateType(type || "social");
    setCreateContext(context);
    const generated = generateContent(type || "social", context);
    setCreateFields(generated);
  };

  const handleTypeChange = (type) => {
    setCreateType(type);
    const generated = generateContent(type, createContext);
    setCreateFields(generated);
  };

  const handleFieldChange = (key, value) => {
    setCreateFields(prev => ({ ...prev, [key]: value }));
  };

  const handlePushToGamma = () => {
    const template = CONTENT_TEMPLATES[createType];
    const prompt = buildGammaPrompt(createType, createFields, template);
    navigator.clipboard.writeText(prompt).then(() => {
      setToastMsg("Gamma prompt copied to clipboard!");
    }).catch(() => {
      setToastMsg("Prompt generated — check console");
      console.log("Gamma Prompt:\n", prompt);
    });
  };

  const handleCopyForChannel = (channel) => {
    const parts = Object.entries(createFields)
      .filter(([, v]) => v && v.trim())
      .map(([k, v]) => `${k.toUpperCase()}: ${v}`)
      .join("\n\n");
    navigator.clipboard.writeText(parts).then(() => {
      setToastMsg(`Content copied for ${channel}!`);
    }).catch(() => {
      setToastMsg("Copied to console");
      console.log(parts);
    });
  };

  const handleChat = useCallback((text) => {
    const q = text || chatInput;
    if (!q.trim()) return;
    setChatMsgs(prev => [...prev, { from: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    setTimeout(() => {
      const ql = q.toLowerCase();
      let reply = CHAT_RESPONSES.fallback;
      if (ql.includes("event") || ql.includes("calendar") || ql.includes("schedule")) reply = CHAT_RESPONSES.events;
      else if (ql.includes("signal") || ql.includes("opportunit") || ql.includes("alert")) reply = CHAT_RESPONSES.signals;
      else if (ql.includes("campaign") || ql.includes("budget") || ql.includes("spend")) reply = CHAT_RESPONSES.campaigns;
      else if (ql.includes("content") || ql.includes("queue") || ql.includes("draft") || ql.includes("publish")) reply = CHAT_RESPONSES.content;
      else if (ql.includes("perform") || ql.includes("metric") || ql.includes("open rate") || ql.includes("engagement")) reply = CHAT_RESPONSES.performance;
      setChatMsgs(prev => [...prev, { from: "claude", text: reply }]);
      setChatLoading(false);
    }, 600 + Math.random() * 500);
  }, [chatInput]);

  const renderText = (text) => text.split("\n").map((line, i) => (
    <span key={i}>{i > 0 && <br />}{line.split("**").map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}</span>
  ));

  const se = selectedEvent ? EVENTS.find(e => e.id === selectedEvent) : null;
  const ss = selectedSignal ? SIGNALS.find(s => s.id === selectedSignal) : null;

  // Sort events by date
  const sortedEvents = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date));

  // Group events by month
  const eventsByMonth = {};
  sortedEvents.forEach(e => {
    const month = e.date.slice(0, 7);
    if (!eventsByMonth[month]) eventsByMonth[month] = [];
    eventsByMonth[month].push(e);
  });
  const monthNames = { "2026-03": "March 2026", "2026-04": "April 2026", "2026-05": "May 2026", "2026-06": "June 2026" };

  const template = CONTENT_TEMPLATES[createType];

  return (
    <div style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif", background: "#FAFAF8", minHeight: "100vh" }}>
      {/* Toast notification */}
      {toastMsg && (
        <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: "#1a1a1a", color: "#fff", padding: "10px 24px", borderRadius: 8, fontSize: 13, fontWeight: 500, zIndex: 999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
          {toastMsg}
        </div>
      )}

      {/* Top nav */}
      <div style={{ background: "#fff", borderBottom: "1px solid #eee", padding: "0 24px", display: "flex", alignItems: "center", height: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 32 }}>
          <svg width="20" height="20" viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#1A5D3A"/><text x="3" y="17" fontSize="11" fontWeight="700" fill="#fff">NHS</text></svg>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.3 }}>New Home Star</span>
          <span style={{ fontSize: 12, color: "#888", marginLeft: 4 }}>Marketing Cockpit</span>
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          {VIEWS.map(v => (
            <button key={v} onClick={() => { setView(v); setSelectedEvent(null); setSelectedSignal(null); }} style={{ fontSize: 13, padding: "6px 16px", borderRadius: 6, background: view === v ? "#f0efe9" : "transparent", color: view === v ? "#1a1a1a" : "#888", border: "none", cursor: "pointer", fontWeight: view === v ? 500 : 400 }}>
              {v === "calendar" ? "Content Calendar" : v === "signals" ? "Signals & Opportunities" : "Create & Design"}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#E6F1FB", color: "#185FA5", fontWeight: 500 }}>{CONTENT_QUEUE.filter(c => c.status === "draft").length} drafts</span>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#E1F5EE", color: "#0F6E56", fontWeight: 500 }}>{CAMPAIGNS.length} campaigns</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#EEEDFE", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: "#534AB7" }}>{MARKETER.initials}</div>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{MARKETER.name}</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 24px", display: "flex", gap: 16 }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Metrics strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginBottom: 14 }}>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Content Published</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.contentPublished}</p>
              <p style={{ fontSize: 11, color: "#888", margin: "4px 0 0" }}>this month</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Campaigns</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.campaignsActive}</p>
              <p style={{ fontSize: 11, color: "#0F6E56", margin: "4px 0 0" }}>active</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Events</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.eventsThisMonth}</p>
              <p style={{ fontSize: 11, color: "#888", margin: "4px 0 0" }}>this month</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Email Open Rate</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.emailOpenRate}%</p>
              <div style={{ height: 4, borderRadius: 2, background: "#f0efe9", marginTop: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "#1D9E75", width: `${MARKETER.emailOpenRate}%` }} />
              </div>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Social Engage</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.socialEngagement}%</p>
              <p style={{ fontSize: 11, color: "#0F6E56", margin: "4px 0 0" }}>above 2.5% benchmark</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Walk-in Attrib</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{MARKETER.walkInAttribution}%</p>
              <p style={{ fontSize: 11, color: "#888", margin: "4px 0 0" }}>cite marketing</p>
            </div>
          </div>

          {/* === CONTENT CALENDAR VIEW === */}
          {view === "calendar" && (
            <div style={{ display: "grid", gridTemplateColumns: se ? "1fr 1.2fr" : "1fr", gap: 14 }}>
              {/* Event timeline */}
              <div>
                {Object.entries(eventsByMonth).map(([month, events]) => (
                  <div key={month} style={{ marginBottom: 18 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: "#888", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>{monthNames[month] || month}</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {events.map(e => {
                        const isSelected = selectedEvent === e.id;
                        return (
                          <div key={e.id} onClick={() => setSelectedEvent(isSelected ? null : e.id)} style={{ background: isSelected ? "#f7f6f3" : "#fff", border: `1px solid ${isSelected ? "#ccc" : "#eee"}`, borderLeft: `3px solid ${e.status === "published" ? "#534AB7" : e.status === "ready" || e.status === "approved" ? "#1D9E75" : e.status === "review" ? "#185FA5" : "#EF9F27"}`, borderRadius: 8, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontSize: 14 }}>{EVENT_TYPE_ICONS[e.type] || "📌"}</span>
                              <span style={{ fontWeight: 500, fontSize: 13, flex: 1 }}>{e.name}</span>
                              <StatusBadge status={e.status} />
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, marginLeft: 22 }}>
                              <span style={{ fontSize: 11, color: "#666", fontWeight: 500 }}>{e.date}</span>
                              <div style={{ display: "flex", gap: 3 }}>
                                {e.channels.map((ch, i) => {
                                  const cb = CHANNEL_BADGES[ch] || CHANNEL_BADGES.social;
                                  return <span key={i} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 3, background: cb.bg, color: cb.color }}>{ch}</span>;
                                })}
                              </div>
                              <span style={{ fontSize: 10, color: "#888" }}>{e.contentPieces} pieces</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Content Queue section */}
                <div style={{ marginTop: 8 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#888", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>Content Queue</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {CONTENT_QUEUE.map(c => (
                      <div key={c.id} style={{ background: "#fff", border: "1px solid #eee", borderRadius: 8, padding: "10px 12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 12 }}>{CONTENT_TEMPLATES[c.type]?.icon || "📄"}</span>
                          <span style={{ fontWeight: 500, fontSize: 12, flex: 1 }}>{c.title}</span>
                          <StatusBadge status={c.status} />
                        </div>
                        <div style={{ display: "flex", gap: 4, marginTop: 4, marginLeft: 20 }}>
                          {c.channels.map((ch, i) => (
                            <span key={i} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 3, background: "#f0efe9", color: "#666" }}>{ch}</span>
                          ))}
                          <span style={{ fontSize: 10, color: "#888", marginLeft: "auto" }}>{c.createdDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Event detail panel */}
              {se && (
                <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: 700, overflowY: "auto" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 14 }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 20 }}>{EVENT_TYPE_ICONS[se.type] || "📌"}</span>
                        <p style={{ fontWeight: 600, fontSize: 16, margin: 0 }}>{se.name}</p>
                      </div>
                      <p style={{ fontSize: 12, color: "#888", margin: 0 }}>{se.date} · {se.type}</p>
                    </div>
                    <StatusBadge status={se.status} />
                  </div>

                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Description</p>
                  <div style={{ background: "#FAFAF8", borderRadius: 8, padding: 14, marginBottom: 14, border: "1px solid #f0efe9" }}>
                    <p style={{ fontSize: 13, lineHeight: 1.7, margin: 0 }}>{se.description}</p>
                  </div>

                  {se.attendeesExpected > 0 && (
                    <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                      <div style={{ flex: 1, background: "#FAFAF8", borderRadius: 6, padding: 10, border: "1px solid #f0efe9" }}>
                        <p style={{ fontSize: 10, color: "#888", margin: 0 }}>Expected Attendees</p>
                        <p style={{ fontSize: 18, fontWeight: 600, margin: "2px 0 0" }}>{se.attendeesExpected}</p>
                      </div>
                      <div style={{ flex: 1, background: "#FAFAF8", borderRadius: 6, padding: 10, border: "1px solid #f0efe9" }}>
                        <p style={{ fontSize: 10, color: "#888", margin: 0 }}>Content Pieces</p>
                        <p style={{ fontSize: 18, fontWeight: 600, margin: "2px 0 0" }}>{se.contentPieces}</p>
                      </div>
                    </div>
                  )}

                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Channels</p>
                  <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
                    {se.channels.map((ch, i) => {
                      const cb = CHANNEL_BADGES[ch] || CHANNEL_BADGES.social;
                      return <span key={i} style={{ fontSize: 11, padding: "4px 12px", borderRadius: 5, background: cb.bg, color: cb.color, fontWeight: 500 }}>{ch}</span>;
                    })}
                  </div>

                  {/* Related content from queue */}
                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Related Content</p>
                  {CONTENT_QUEUE.filter(c => c.title.toLowerCase().includes(se.name.split(" ")[0].toLowerCase()) || se.name.toLowerCase().includes(c.title.split("—")[0].trim().toLowerCase().split(" ")[0])).length > 0 ? (
                    CONTENT_QUEUE.filter(c => c.title.toLowerCase().includes(se.name.split(" ")[0].toLowerCase()) || se.name.toLowerCase().includes(c.title.split("—")[0].trim().toLowerCase().split(" ")[0])).map(c => (
                      <div key={c.id} style={{ background: "#FAFAF8", borderRadius: 6, padding: 10, marginBottom: 6, border: "1px solid #f0efe9" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 11 }}>{CONTENT_TEMPLATES[c.type]?.icon}</span>
                          <span style={{ fontSize: 12, fontWeight: 500 }}>{c.title}</span>
                          <StatusBadge status={c.status} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ fontSize: 12, color: "#888", marginBottom: 14, fontStyle: "italic" }}>No content created yet for this event.</p>
                  )}

                  <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                    <button onClick={() => openCreator("social", { event: se })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Create Content</button>
                    <button onClick={() => openCreator("email", { event: se })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#0F6E56", border: "1px solid #0F6E56", cursor: "pointer" }}>Draft Email</button>
                    <button onClick={() => openCreator("deck", { event: se })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#534AB7", border: "1px solid #534AB7", cursor: "pointer" }}>Build Deck</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === SIGNALS & OPPORTUNITIES VIEW === */}
          {view === "signals" && (
            <div style={{ display: "grid", gridTemplateColumns: ss ? "1fr 1.2fr" : "1fr", gap: 14 }}>
              {/* Signal list */}
              <div>
                {/* Urgency groups */}
                {["high", "medium", "low"].map(urgency => {
                  const filtered = SIGNALS.filter(s => s.urgency === urgency);
                  if (filtered.length === 0) return null;
                  return (
                    <div key={urgency} style={{ marginBottom: 16 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: URGENCY_COLORS[urgency].color, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>
                        {urgency === "high" ? "🔴" : urgency === "medium" ? "🟡" : "🟢"} {urgency} urgency
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {filtered.map(s => {
                          const tc = SIGNAL_TYPE_COLORS[s.type] || SIGNAL_TYPE_COLORS.market;
                          const isSelected = selectedSignal === s.id;
                          return (
                            <div key={s.id} onClick={() => setSelectedSignal(isSelected ? null : s.id)} style={{ background: isSelected ? "#f7f6f3" : "#fff", border: `1px solid ${isSelected ? "#ccc" : "#eee"}`, borderLeft: `3px solid ${URGENCY_COLORS[s.urgency].color}`, borderRadius: 8, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <span style={{ fontSize: 14 }}>{tc.icon}</span>
                                <span style={{ fontWeight: 500, fontSize: 13, flex: 1 }}>{s.title}</span>
                                <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 3, background: tc.bg, color: tc.color }}>{s.type}</span>
                              </div>
                              <p style={{ fontSize: 11, color: "#888", margin: "4px 0 0 22px" }}>{s.description.slice(0, 80)}...</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Active Campaigns */}
                <div style={{ marginTop: 8 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#888", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>Active Campaigns</p>
                  {CAMPAIGNS.map(camp => {
                    const pctSpent = Math.round((camp.spent / camp.budget) * 100);
                    return (
                      <div key={camp.id} style={{ background: "#fff", border: "1px solid #eee", borderRadius: 8, padding: "12px 14px", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 500, fontSize: 12 }}>{camp.name}</span>
                          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#E1F5EE", color: "#0F6E56", fontWeight: 600, textTransform: "uppercase" }}>active</span>
                        </div>
                        <div style={{ display: "flex", gap: 16, marginTop: 6, fontSize: 11, color: "#666" }}>
                          <span>{camp.leads} leads</span>
                          <span>{camp.conversions} conversions</span>
                          <span>${(camp.spent/1000).toFixed(1)}K / ${(camp.budget/1000).toFixed(0)}K</span>
                        </div>
                        <div style={{ height: 4, borderRadius: 2, background: "#f0efe9", marginTop: 6, overflow: "hidden" }}>
                          <div style={{ height: "100%", borderRadius: 2, background: pctSpent > 80 ? "#EF9F27" : "#1D9E75", width: `${pctSpent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Signal detail panel */}
              {ss && (
                <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: 700, overflowY: "auto" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 14 }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 20 }}>{SIGNAL_TYPE_COLORS[ss.type]?.icon || "📊"}</span>
                        <p style={{ fontWeight: 600, fontSize: 16, margin: 0 }}>{ss.title}</p>
                      </div>
                      <p style={{ fontSize: 12, color: "#888", margin: 0 }}>{ss.source} · {ss.timestamp}</p>
                    </div>
                    <UrgencyBadge urgency={ss.urgency} />
                  </div>

                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Signal Details</p>
                  <div style={{ background: "#FAFAF8", borderRadius: 8, padding: 14, marginBottom: 14, border: "1px solid #f0efe9" }}>
                    <p style={{ fontSize: 13, lineHeight: 1.7, margin: 0 }}>{ss.description}</p>
                  </div>

                  {/* Signal data */}
                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Data Points</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                    {Object.entries(ss.data).map(([key, val]) => (
                      <div key={key} style={{ background: "#FAFAF8", borderRadius: 6, padding: "8px 12px", border: "1px solid #f0efe9" }}>
                        <p style={{ fontSize: 9, color: "#888", margin: 0, textTransform: "uppercase" }}>{key}</p>
                        <p style={{ fontSize: 14, fontWeight: 600, margin: "2px 0 0" }}>{typeof val === "boolean" ? (val ? "Yes" : "No") : String(val)}</p>
                      </div>
                    ))}
                  </div>

                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>AI Recommendation</p>
                  <div style={{ background: "#FFF8F0", borderRadius: 8, padding: 14, marginBottom: 14, border: "1px solid #F5E6D0" }}>
                    <p style={{ fontSize: 13, lineHeight: 1.7, margin: 0 }}>{ss.recommendation}</p>
                  </div>

                  <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                    <button onClick={() => openCreator("social", { signal: ss })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Create Social Post</button>
                    <button onClick={() => openCreator("email", { signal: ss })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#0F6E56", border: "1px solid #0F6E56", cursor: "pointer" }}>Draft Email</button>
                    <button onClick={() => openCreator("ad", { signal: ss })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#185FA5", border: "1px solid #85B7EB", cursor: "pointer" }}>Create Ad</button>
                    <button onClick={() => openCreator("blog", { signal: ss })} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#666", border: "1px solid #ddd", cursor: "pointer" }}>Write Blog</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === CREATE & DESIGN VIEW === */}
          {view === "create" && template && (
            <div style={{ display: "grid", gridTemplateColumns: "200px 1fr 1fr", gap: 14 }}>
              {/* Left: content type selector */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Content Type</p>
                {Object.entries(CONTENT_TEMPLATES).map(([key, tmpl]) => (
                  <button key={key} onClick={() => handleTypeChange(key)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 8, background: createType === key ? "#f7f6f3" : "#fff", border: `1px solid ${createType === key ? "#ccc" : "#eee"}`, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                    <span style={{ fontSize: 16 }}>{tmpl.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: createType === key ? 600 : 400, color: createType === key ? "#1a1a1a" : "#666" }}>{tmpl.label}</span>
                  </button>
                ))}

                {createContext && (
                  <div style={{ marginTop: 12, background: "#FFF8F0", borderRadius: 8, padding: 10, border: "1px solid #F5E6D0" }}>
                    <p style={{ fontSize: 9, color: "#888", margin: 0, textTransform: "uppercase" }}>Context</p>
                    <p style={{ fontSize: 11, fontWeight: 500, margin: "4px 0 0" }}>
                      {createContext.signal ? createContext.signal.title : createContext.event ? createContext.event.name : "Manual"}
                    </p>
                    <button onClick={() => { setCreateContext(null); setCreateFields(generateContent(createType, null)); }} style={{ fontSize: 10, color: "#854F0B", background: "none", border: "none", cursor: "pointer", marginTop: 4, padding: 0 }}>Clear context</button>
                  </div>
                )}
              </div>

              {/* Center: editable fields */}
              <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
                <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 14px" }}>{template.icon} {template.label} Editor</p>

                {Object.entries(template.fields).map(([key, field]) => (
                  <div key={key} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <label style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>{key.replace(/([A-Z])/g, " $1").trim()}</label>
                      {field.maxChars && <span style={{ fontSize: 10, color: (createFields[key]?.length || 0) > field.maxChars ? "#A32D2D" : "#888" }}>{createFields[key]?.length || 0}/{field.maxChars}</span>}
                    </div>
                    {field.maxChars > 200 ? (
                      <textarea
                        value={createFields[key] || ""}
                        onChange={e => handleFieldChange(key, e.target.value)}
                        placeholder={field.placeholder}
                        style={{ width: "100%", fontSize: 13, lineHeight: 1.6, border: "1px solid #ddd", borderRadius: 6, padding: 10, minHeight: field.maxChars > 1000 ? 200 : 100, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }}
                      />
                    ) : (
                      <input
                        type="text"
                        value={createFields[key] || ""}
                        onChange={e => handleFieldChange(key, e.target.value)}
                        placeholder={field.placeholder}
                        style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", outline: "none", boxSizing: "border-box" }}
                      />
                    )}
                  </div>
                ))}

                <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                  <button onClick={handlePushToGamma} style={{ fontSize: 12, padding: "10px 20px", borderRadius: 6, background: "#534AB7", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}>Push to Gamma</button>
                  <button onClick={() => handleCopyForChannel("Email")} style={{ fontSize: 12, padding: "10px 16px", borderRadius: 6, background: "transparent", color: "#0F6E56", border: "1px solid #0F6E56", cursor: "pointer" }}>Copy for Email</button>
                  <button onClick={() => handleCopyForChannel("Social")} style={{ fontSize: 12, padding: "10px 16px", borderRadius: 6, background: "transparent", color: "#185FA5", border: "1px solid #85B7EB", cursor: "pointer" }}>Copy for Social</button>
                </div>
              </div>

              {/* Right: preview panel */}
              <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
                <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 14px" }}>Preview</p>

                {/* Preview card */}
                <div style={{ background: "#FAFAF8", borderRadius: 10, border: "1px solid #f0efe9", overflow: "hidden" }}>
                  {/* Preview header */}
                  <div style={{ background: "#1A5D3A", padding: "16px 20px" }}>
                    <p style={{ color: "#fff", fontSize: 8, margin: 0, textTransform: "uppercase", letterSpacing: 1, opacity: 0.7 }}>Perry Homes | Bridgeland</p>
                    <p style={{ color: "#fff", fontSize: 16, fontWeight: 600, margin: "6px 0 0", lineHeight: 1.3 }}>
                      {createFields.headline || createFields.title || createFields.subject || "Your headline here..."}
                    </p>
                    {(createFields.subheadline || createFields.subtitle || createFields.preheader) && (
                      <p style={{ color: "#fff", fontSize: 11, margin: "4px 0 0", opacity: 0.8 }}>
                        {createFields.subheadline || createFields.subtitle || createFields.preheader}
                      </p>
                    )}
                  </div>

                  {/* Preview body */}
                  <div style={{ padding: "16px 20px" }}>
                    <p style={{ fontSize: 12, lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap", color: "#333" }}>
                      {(createFields.body || createFields.slides || createFields.description || "Your content will appear here...").slice(0, 500)}
                      {(createFields.body || createFields.slides || "").length > 500 && "..."}
                    </p>

                    {createFields.cta && (
                      <div style={{ marginTop: 16 }}>
                        <span style={{ display: "inline-block", background: "#1A5D3A", color: "#fff", fontSize: 12, fontWeight: 600, padding: "8px 20px", borderRadius: 6 }}>{createFields.cta}</span>
                      </div>
                    )}

                    {createFields.hashtags && (
                      <p style={{ fontSize: 11, color: "#185FA5", marginTop: 12 }}>{createFields.hashtags}</p>
                    )}
                  </div>

                  {/* Visual direction */}
                  {createFields.visualDirection && (
                    <div style={{ borderTop: "1px solid #f0efe9", padding: "12px 20px", background: "#f7f6f3" }}>
                      <p style={{ fontSize: 9, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Visual Direction</p>
                      <p style={{ fontSize: 11, color: "#666", margin: "4px 0 0", lineHeight: 1.5 }}>{createFields.visualDirection}</p>
                    </div>
                  )}
                </div>

                {/* Channel targets */}
                <div style={{ marginTop: 14 }}>
                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Target Channels</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {template.channels.map((ch, i) => (
                      <span key={i} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 5, background: "#E6F1FB", color: "#185FA5", fontWeight: 500 }}>{ch}</span>
                    ))}
                  </div>
                </div>

                {/* Gamma prompt preview */}
                <div style={{ marginTop: 14 }}>
                  <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Gamma Slide Outline</p>
                  <div style={{ background: "#f7f6f3", borderRadius: 6, padding: 10, border: "1px solid #f0efe9" }}>
                    {createType === "deck" && createFields.slides ? (
                      createFields.slides.split("\n").map((line, i) => (
                        <p key={i} style={{ fontSize: 11, color: "#666", margin: i > 0 ? "4px 0 0" : 0, lineHeight: 1.4 }}>{line}</p>
                      ))
                    ) : (
                      <div>
                        <p style={{ fontSize: 11, color: "#666", margin: 0 }}>Slide 1: Cover — {createFields.headline || createFields.title || "Title"}</p>
                        <p style={{ fontSize: 11, color: "#666", margin: "4px 0 0" }}>Slide 2: Key Message — {(createFields.body || createFields.description || "").slice(0, 60)}...</p>
                        <p style={{ fontSize: 11, color: "#666", margin: "4px 0 0" }}>Slide 3: Supporting Data — Community stats</p>
                        <p style={{ fontSize: 11, color: "#666", margin: "4px 0 0" }}>Slide 4: Call to Action — {createFields.cta || "Next steps"}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Claude chat */}
        <div style={{ width: 340, flexShrink: 0, background: "#fff", border: "1px solid #eee", borderRadius: 12, display: "flex", flexDirection: "column", overflow: "hidden", height: "calc(100vh - 100px)", position: "sticky", top: 16 }}>
          <div style={{ padding: "10px 16px", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 8, background: "#FAFAF8" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#D4A574", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#fff"/></svg>
            </div>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Claude</span>
            <span style={{ fontSize: 11, color: "#888" }}>Marketing copilot</span>
          </div>

          <div style={{ flex: 1, padding: 14, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {chatMsgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "92%", background: m.from === "user" ? "#E6F1FB" : "#FAFAF8", borderRadius: m.from === "user" ? "10px 10px 2px 10px" : "10px 10px 10px 2px", padding: "10px 14px", border: m.from === "user" ? "none" : "1px solid #f0efe9" }}>
                <p style={{ fontSize: 12, lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{renderText(m.text)}</p>
              </div>
            ))}
            {chatLoading && (
              <div style={{ alignSelf: "flex-start", background: "#FAFAF8", borderRadius: "10px 10px 10px 2px", padding: "10px 14px", border: "1px solid #f0efe9" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#ccc", animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
                </div>
                <style>{`@keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }`}</style>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={{ padding: "10px 14px", borderTop: "1px solid #eee", background: "#FAFAF8" }}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {["Upcoming events", "Content signals", "Campaigns", "Performance"].map((sg, i) => (
                <button key={i} onClick={() => handleChat(sg)} style={{ fontSize: 10, padding: "4px 8px", borderRadius: 5, background: "#fff", color: "#666", border: "1px solid #e0e0e0", cursor: "pointer" }}>{sg}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about events, content, campaigns..." style={{ flex: 1, fontSize: 12, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", outline: "none", background: "#fff" }} />
              <button onClick={() => handleChat()} style={{ fontSize: 12, padding: "8px 14px", borderRadius: 8, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
