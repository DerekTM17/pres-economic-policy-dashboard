import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  Cell, Legend, ReferenceArea
} from "recharts";

// ─── Color Tokens ───
const C = {
  navy: "#1B2A4A",
  navyLight: "#2A3F6A",
  white: "#FAFAF7",
  cream: "#F5F3EE",
  obama: "#2A9D8F",
  obamaLight: "#E6F5F3",
  obamaMid: "#B8E4DD",
  trump: "#C53030",
  trumpLight: "#FDE8E8",
  trumpMid: "#F5B7B7",
  biden: "#E9A820",
  bidenLight: "#FDF6E3",
  bidenMid: "#F5DFA0",
  slate: "#64748B",
  slateMid: "#94A3B8",
  slateLight: "#CBD5E1",
  pos: "#059669",
  posLight: "#D1FAE5",
  neg: "#DC2626",
  negLight: "#FEE2E2",
};

// ─── Animate Number Hook ───
function useCountUp(end, duration = 1400, prefix = "", suffix = "", decimals = 0) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 3);
            setVal(ease * end);
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);

  const display = `${prefix}${val.toFixed(decimals)}${suffix}`;
  return { ref, display };
}

// ─── Fade-In on Scroll ───
function FadeIn({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Animated Stat ───
function AnimStat({ value, prefix = "", suffix = "", label, color, decimals = 0, size = "lg" }) {
  const counter = useCountUp(value, 1400, prefix, suffix, decimals);
  const fontSize = size === "lg" ? "2.5rem" : size === "md" ? "1.75rem" : "1.25rem";
  return (
    <div ref={counter.ref} style={{ textAlign: "center" }}>
      <div style={{
        fontFamily: "'Playfair Display', serif",
        fontSize,
        fontWeight: 700,
        color: color || C.navy,
        lineHeight: 1.1,
      }}>
        {counter.display}
      </div>
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.82rem",
        color: C.slate,
        marginTop: 4,
        lineHeight: 1.3,
      }}>
        {label}
      </div>
    </div>
  );
}

// ─── Policy Impact Card ───
function PolicyCard({ era, title, subtitle, impact, details, criticism, dollarImpact, isPositive }) {
  const [expanded, setExpanded] = useState(false);
  const eraColors = {
    obama: { bg: C.obamaLight, accent: C.obama, border: C.obamaMid },
    trump: { bg: C.trumpLight, accent: C.trump, border: C.trumpMid },
    biden: { bg: C.bidenLight, accent: C.biden, border: C.bidenMid },
  };
  const ec = eraColors[era];
  const impactColor = isPositive ? C.pos : C.neg;
  const impactBg = isPositive ? C.posLight : C.negLight;

  return (
    <div style={{
      background: "#fff",
      borderRadius: 12,
      border: `1px solid ${ec.border}`,
      borderLeft: `4px solid ${ec.accent}`,
      padding: "1.25rem 1.5rem",
      marginBottom: "1rem",
      transition: "box-shadow 0.25s ease",
      cursor: "pointer",
      boxShadow: expanded ? "0 4px 20px rgba(27,42,74,0.1)" : "0 1px 4px rgba(27,42,74,0.05)",
    }} onClick={() => setExpanded(!expanded)}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.7rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: ec.accent,
            marginBottom: 4,
          }}>
            {era === "obama" ? "Obama (2009–2017)" : era === "trump" ? "Trump (2017–2021)" : "Biden (2021–2025)"}
          </div>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.15rem",
            fontWeight: 700,
            color: C.navy,
            lineHeight: 1.25,
          }}>
            {title}
          </div>
          {subtitle && (
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.85rem",
              color: C.slate,
              marginTop: 4,
            }}>
              {subtitle}
            </div>
          )}
        </div>
        {dollarImpact && (
          <div style={{
            background: impactBg,
            borderRadius: 8,
            padding: "6px 12px",
            textAlign: "right",
            flexShrink: 0,
          }}>
            <div style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "1.1rem",
              fontWeight: 700,
              color: impactColor,
            }}>
              {dollarImpact}
            </div>
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.65rem",
              color: impactColor,
              opacity: 0.8,
            }}>
              {isPositive ? "est. benefit" : "est. cost"}
            </div>
          </div>
        )}
      </div>
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.92rem",
        color: C.navy,
        marginTop: 10,
        lineHeight: 1.6,
      }}>
        {impact}
      </div>
      {expanded && (
        <div style={{
          marginTop: 12,
          paddingTop: 12,
          borderTop: `1px solid ${ec.border}`,
        }}>
          {details && details.map((d, i) => (
            <div key={i} style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.85rem",
              color: C.navyLight,
              marginBottom: 6,
              paddingLeft: 14,
              borderLeft: `2px solid ${ec.border}`,
              lineHeight: 1.5,
            }}>
              {d}
            </div>
          ))}
          {criticism && (
            <div style={{
              background: "#FEF3C7",
              borderRadius: 8,
              padding: "10px 14px",
              marginTop: 10,
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.82rem",
              color: "#92400E",
              lineHeight: 1.5,
            }}>
              <strong>⚖️ Important context:</strong> {criticism}
            </div>
          )}
        </div>
      )}
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.72rem",
        color: C.slateMid,
        marginTop: 8,
        textAlign: "right",
      }}>
        {expanded ? "Click to collapse ▲" : "Click to expand ▼"}
      </div>
    </div>
  );
}

// ─── Net Impact Bar ───
function NetImpactBar({ items }) {
  const totalSavings = items.filter(i => i.amount > 0).reduce((s, i) => s + i.amount, 0);
  const totalCosts = items.filter(i => i.amount < 0).reduce((s, i) => s + Math.abs(i.amount), 0);
  const net = totalSavings - totalCosts;

  return (
    <div style={{
      background: C.navy,
      borderRadius: 16,
      padding: "2rem",
      color: C.white,
    }}>
      <div style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "1.4rem",
        fontWeight: 700,
        marginBottom: 6,
      }}>
        Your Estimated Policy Impact (2009–2025)
      </div>
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.8rem",
        color: C.slateLight,
        marginBottom: 20,
        lineHeight: 1.5,
      }}>
        These are rough estimates based on your household profile, limited to impacts traceable to specific enacted legislation. Macro-economic trends (inflation, housing costs, interest rates) are excluded because they result from many factors beyond any single policy or president. Real impacts vary widely by individual circumstances, location, and health status.
      </div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 20 }}>
        <div style={{ flex: 1, minWidth: 140, textAlign: "center" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: C.pos }}>
            +${(totalSavings / 1000).toFixed(1)}K
          </div>
          <div style={{ fontSize: "0.78rem", color: C.slateLight, fontFamily: "'DM Sans', sans-serif" }}>
            Est. total policy benefits
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 140, textAlign: "center" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: C.neg }}>
            −${(totalCosts / 1000).toFixed(1)}K
          </div>
          <div style={{ fontSize: "0.78rem", color: C.slateLight, fontFamily: "'DM Sans', sans-serif" }}>
            Est. total policy costs
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 140, textAlign: "center" }}>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "2rem",
            fontWeight: 700,
            color: net >= 0 ? C.pos : C.neg,
          }}>
            {net >= 0 ? "+" : "−"}${(Math.abs(net) / 1000).toFixed(1)}K
          </div>
          <div style={{ fontSize: "0.78rem", color: C.slateLight, fontFamily: "'DM Sans', sans-serif" }}>
            Estimated net impact
          </div>
        </div>
      </div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 8,
      }}>
        {items.map((item, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "6px 10px",
            borderRadius: 6,
            background: "rgba(255,255,255,0.06)",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.78rem",
          }}>
            <span style={{ color: C.slateLight }}>{item.label}</span>
            <span style={{
              fontWeight: 600,
              color: item.amount >= 0 ? C.pos : C.neg,
            }}>
              {item.amount >= 0 ? "+" : "−"}${Math.abs(item.amount).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.7rem",
        color: C.slateMid,
        marginTop: 16,
        lineHeight: 1.4,
        textAlign: "center",
        fontStyle: "italic",
      }}>
        Estimates compiled from CBO, Moody's Analytics, BLS, Census Bureau, Tax Policy Center, and peer-reviewed economic research. Only impacts traceable to specific enacted legislation are included. Individual results vary significantly. See Tab 3 for full methodology and sources.
      </div>
    </div>
  );
}

// ─── Household Profiles Data ───
function getImpactData(income, family) {
  // Scale factors based on income
  const incomeScale = {
    "under30": { tax: 0.4, spending: 1.3, healthcare: 1.5, stimulus: 1.0, tariff: 0.7, label: "Under $30K" },
    "30to60": { tax: 0.7, spending: 1.15, healthcare: 1.2, stimulus: 1.0, tariff: 0.85, label: "$30K–$60K" },
    "60to100": { tax: 1.0, spending: 1.0, healthcare: 1.0, stimulus: 1.0, tariff: 1.0, label: "$60K–$100K" },
    "100to150": { tax: 1.3, spending: 0.85, healthcare: 0.7, stimulus: 0.8, tariff: 1.15, label: "$100K–$150K" },
    "150plus": { tax: 1.8, spending: 0.7, healthcare: 0.4, stimulus: 0.5, tariff: 1.3, label: "$150K+" },
  };

  const familyScale = {
    single: { mult: 0.65, groceryWeek: 100, label: "Single" },
    couple: { mult: 0.85, groceryWeek: 160, label: "Couple" },
    family: { mult: 1.25, groceryWeek: 240, label: "Family w/ Kids" },
    senior: { mult: 0.75, groceryWeek: 130, label: "Senior" },
  };

  const inc = incomeScale[income];
  const fam = familyScale[family];

  // ARRA tax relief
  const arraTaxRelief = Math.round(900 * fam.mult * inc.tax);

  // ACA savings (bigger for lower income, families, seniors)
  const acaSavings = family === "senior"
    ? Math.round(1200 * inc.healthcare)
    : Math.round(800 * inc.healthcare * fam.mult);

  // TCJA tax cut
  const tcjaCut = Math.round(1600 * inc.tax * (fam.mult > 1 ? 1.15 : 1));

  // Tariff cost
  const tariffCost = Math.round(1277 * inc.tariff * fam.mult);

  // CARES Act stimulus
  const caresStimulus = family === "family"
    ? Math.round(2400 + 1000) // couple + 2 kids estimate
    : family === "couple"
    ? 2400
    : 1200;

  // ARP stimulus
  const arpStimulus = family === "family"
    ? Math.round(2800 + 2800 + 2800) // $1400 x 2 adults + 2 kids est
    : family === "couple"
    ? 2800
    : 1400;

  // Child Tax Credit (Biden, families only)
  const ctcBenefit = family === "family" ? Math.round(3600 * inc.healthcare) : 0;

  // Standard deduction increase (TCJA)
  const stdDeductionBenefit = Math.round(400 * inc.tax * fam.mult);

  // Insulin cap (seniors)
  const insulinSavings = family === "senior" ? 1500 : 0;

  // Medicare drug cap (seniors)
  const medicareDrugCap = family === "senior" ? 800 : 0;

  // SALT cap hit (high income)
  const saltHit = income === "150plus" ? 3200 : income === "100to150" ? 1200 : 0;

  // CFPB consumer protections (avg across all)
  const cfpbBenefit = 150;

  // ARRA EITC/CTC expansion (low-to-mid income, families)
  const araaEitc = income === "under30" || income === "30to60"
    ? Math.round(900 * (family === "family" ? 1.3 : 0.8))
    : 0;

  return {
    inc, fam,
    arraTaxRelief, acaSavings, tcjaCut, tariffCost,
    caresStimulus, arpStimulus, ctcBenefit, stdDeductionBenefit,
    insulinSavings, medicareDrugCap, saltHit,
    cfpbBenefit, araaEitc,
  };
}

function buildCards(d, income, family) {
  const cards = [];

  // ═══ OBAMA ERA ═══
  cards.push({
    era: "obama",
    title: "Recovery Act Tax Relief & Jobs (2009)",
    subtitle: "American Recovery and Reinvestment Act — $831B",
    impact: `During the worst recession since the Great Depression, the Recovery Act delivered tax cuts and spending to prevent economic collapse. A typical family in your bracket received an estimated ~$${d.arraTaxRelief.toLocaleString()}/year in tax relief.${d.araaEitc > 0 ? ` EITC/CTC expansions added ~$${d.araaEitc}/year for working families.` : ""}`,
    details: [
      "CBO estimates ARRA added 1.4–3.8% to GDP and created 1.2–3.6 million jobs by late 2010.",
      "Without it, unemployment would have averaged ~10.7% in 2010 (actual: 9.6%).",
      "Prevented an estimated 5.3 million additional people from falling into poverty.",
    ],
    criticism: "Critics argued stimulus was too small and too slow, with some spending going to projects with limited job impact. The deficit increased in the short term, though ARRA included long-term investments in clean energy and infrastructure.",
    dollarImpact: `+$${d.arraTaxRelief.toLocaleString()}/yr`,
    isPositive: true,
  });

  cards.push({
    era: "obama",
    title: "Affordable Care Act (2010)",
    subtitle: "Health insurance reform — 20 million gained coverage",
    impact: family === "senior"
      ? `The ACA closed the Medicare "donut hole" and added free preventive care. Seniors on Medicare saw estimated savings of ~$${d.acaSavings.toLocaleString()}/year. Pre-existing condition protections guaranteed coverage couldn't be denied.`
      : income === "under30" || income === "30to60"
      ? `If you were uninsured before 2014, you likely gained access to marketplace coverage or Medicaid expansion. Estimated savings of ~$${d.acaSavings.toLocaleString()}/year on premiums. Out-of-pocket spending fell 26–38% for lowest-income groups.`
      : `The ACA guaranteed you couldn't be denied coverage for pre-existing conditions and let young adults stay on parents' plans until 26. If you used the marketplace, estimated premium savings of ~$${d.acaSavings.toLocaleString()}/year with subsidies.`,
    details: [
      "Uninsured rate fell from 14.4% (2013) to 8.8% (2017).",
      "Hospital uncompensated care dropped $8.6B, reducing cost-shifting to insured patients.",
      "Young adult (19–25) coverage increased 6.7 percentage points immediately.",
    ],
    criticism: "Premiums rose faster than wages in many states, though slower than the pre-ACA trend. Some people lost plans that didn't meet new minimum standards. Employer mandate added compliance costs for businesses near the 50-employee threshold.",
    dollarImpact: `+$${d.acaSavings.toLocaleString()}/yr`,
    isPositive: true,
  });

  cards.push({
    era: "obama",
    title: "Consumer Financial Protections",
    subtitle: "Dodd-Frank Act / CFPB — Protecting consumers after the financial crisis",
    impact: `The Consumer Financial Protection Bureau returned $12B+ to 29 million consumers harmed by illegal financial practices by 2017 — an average of ~$${d.cfpbBenefit}/household from prohibited fees and practices. The Credit CARD Act ended retroactive rate hikes and hidden fees.`,
    details: [
      "SEC whistleblower program generated $2.5B+ in financial remedies.",
      "\"Know Before You Owe\" simplified mortgage disclosures.",
      "Volcker Rule restricted risky bank trading that contributed to the 2008 crash.",
    ],
    criticism: "Compliance burden fell disproportionately on community banks, which some argue limited lending in rural areas. Some provisions were partially rolled back in 2018 under Trump's EGRRCPA.",
    dollarImpact: `+$${d.cfpbBenefit}/yr`,
    isPositive: true,
  });

  // ═══ TRUMP ERA ═══
  cards.push({
    era: "trump",
    title: "Tax Cuts and Jobs Act (2017)",
    subtitle: "Corporate and individual tax cuts — Est. $1.9T added to debt",
    impact: `Your estimated annual tax cut was ~$${d.tcjaCut.toLocaleString()}. The standard deduction nearly doubled, simplifying filing for many.${d.saltHit > 0 ? ` However, the $10,000 SALT cap may have offset savings by ~$${d.saltHit.toLocaleString()}/year in your bracket.` : ""} Individual provisions expire after 2025.`,
    details: [
      "Corporate rate permanently cut from 35% to 21%.",
      "Top 20% of earners received ~65% of total tax savings (Tax Policy Center).",
      "Median household income rose $5,000 in two years — real wages grew 4.9%.",
      "Corporate tax revenue fell 31% in year one. Deficit rose from $585B to $984B pre-pandemic.",
      "Stock buybacks surged to $800B+ in 2018; 84% of firms reported no change to hiring/investment plans.",
    ],
    criticism: "2024 studies confirm the TCJA disproportionately benefited the most affluent. Corporate cuts are permanent while individual cuts expire in 2025, creating uncertainty. Added an estimated $1.9T to the national debt over 10 years.",
    dollarImpact: d.saltHit > 0 ? `+$${(d.tcjaCut - d.saltHit).toLocaleString()}/yr` : `+$${d.tcjaCut.toLocaleString()}/yr`,
    isPositive: d.tcjaCut - d.saltHit > 0,
  });

  cards.push({
    era: "trump",
    title: "Trade War Tariffs (2018–2019)",
    subtitle: "Tariffs on ~$380B of imports — costs passed to consumers",
    impact: `Multiple peer-reviewed studies found the full cost of tariffs was borne by U.S. consumers and importers. For your household, the estimated annual cost was ~$${d.tariffCost.toLocaleString()}/year from the China trade war alone.`,
    details: [
      "Federal Reserve study found a net decrease in manufacturing employment from tariffs.",
      "China halved U.S. agricultural exports — $28B in farm subsidies were needed to compensate.",
      "Trade deficit increased 36.3% from 2016–2020, opposite of the stated goal.",
      "Long-run GDP reduced by ~0.2%, employment down 142,000 FTE (Tax Foundation).",
    ],
    criticism: "Proponents argued tariffs were a necessary tool to address unfair Chinese trade practices and intellectual property theft. Biden kept most Trump tariffs in place, suggesting some strategic value. Some targeted industries did see temporary benefits.",
    dollarImpact: `−$${d.tariffCost.toLocaleString()}/yr`,
    isPositive: false,
  });

  cards.push({
    era: "trump",
    title: "CARES Act Pandemic Relief (2020)",
    subtitle: "$2.2T — Largest economic rescue in history at the time",
    impact: `Your household received an estimated $${d.caresStimulus.toLocaleString()} in direct stimulus payments. PPP loans supported up to 55 million jobs. Enhanced unemployment added $600/week through July 2020.`,
    details: [
      "Mitigated pandemic welfare losses by ~20% (Becker Friedman Institute).",
      "PPP: $800B in forgivable loans, 90%+ forgiven.",
      "Mortgage forbearance provided up to 12 months of relief.",
      "Student loan payment pause initiated (continued under Biden).",
    ],
    criticism: "72% of PPP funds were captured by top-20% income households. The program didn't consistently reach the hardest-hit areas. Added $1.7T to deficits over 2020–2030. Additional $900B relief signed December 2020.",
    dollarImpact: `+$${d.caresStimulus.toLocaleString()}`,
    isPositive: true,
  });

  cards.push({
    era: "trump",
    title: "Pre-Pandemic Economy & Pandemic Impact",
    subtitle: "Separating two very different economic stories",
    impact: "It's important to separate Trump's pre-pandemic economy (strong by many measures — 3.5% unemployment, rising wages) from the pandemic shock. COVID-19 caused 20.5 million job losses in one month and -3.4% GDP in 2020, the worst since WWII.",
    details: [
      "Pre-pandemic (2017–Feb 2020): +6.7 million jobs, unemployment hit 50-year low of 3.5%.",
      "Pre-pandemic real wages grew 4.9% in two years — fastest in 20 years.",
      "Full-term: −2.7 million net jobs — first net loss since Hoover, but driven entirely by pandemic.",
      "Operation Warp Speed invested $18B and delivered vaccines in under a year — a major achievement.",
    ],
    criticism: "The pandemic was an unprecedented external shock no president could have prevented. However, the response strategy — including messaging, testing rollout, and coordination — is debated. Economic recovery speed depended heavily on vaccine timeline and fiscal response.",
    dollarImpact: null,
    isPositive: true,
  });

  // ═══ BIDEN ERA ═══
  cards.push({
    era: "biden",
    title: "American Rescue Plan (2021)",
    subtitle: "$1.9T — Pandemic recovery and economic stimulus",
    impact: `Your household received an estimated $${d.arpStimulus.toLocaleString()} in stimulus payments.${d.ctcBenefit > 0 ? ` Monthly Child Tax Credit payments provided up to $${d.ctcBenefit.toLocaleString()}/year for families with children.` : ""} The ARP is credited with preventing a double-dip recession.`,
    details: [
      "Added an estimated 4 million jobs in 2021 (Moody's Analytics).",
      "GDP grew 5.7% in 2021 — fastest since 1984.",
      "Unemployment would have risen above 7% without ARP; instead dropped below 4%.",
      "Wage gains post-ARP erased ~40% of inequality growth from the prior four decades.",
    ],
    criticism: "SF Fed and Moody's estimated ARP contributed 0.3–0.35 percentage points to inflation — a modest but real tradeoff. Some economists argue the scale was too large given the economy was already recovering. Added significantly to federal deficits. Note: broader inflation (groceries, housing, energy) was driven primarily by global supply chains, energy markets, and the Ukraine war — not attributable to a single policy.",
    dollarImpact: `+$${d.arpStimulus.toLocaleString()}`,
    isPositive: true,
  });

  cards.push({
    era: "biden",
    title: "ACA Enhanced Subsidies (IRA, 2022–2025)",
    subtitle: "Record health coverage enrollment via Inflation Reduction Act",
    impact: `The IRA extended and enhanced ACA marketplace subsidies, driving enrollment to a record 21.4 million. Average enrollee saved ~$800/year on premiums. The uninsured rate hit an all-time low of 7.7% in 2023–2024.${family === "senior" ? " Seniors also benefited from free vaccines and the $35 insulin cap." : ""}`,
    details: [
      "Record 21.4 million enrolled in ACA marketplace plans.",
      "Uninsured rate reached all-time low of 7.7% (2023).",
      "IRS enforcement provisions collected $1B+ from high-wealth tax evaders by July 2024.",
      "Subsidies expired in 2026 under Trump II — CBO projects 10M+ more uninsured.",
    ],
    criticism: "The enhanced subsidies added to the deficit. With expiration in 2026, the coverage gains may prove temporary. Critics argue subsidies mask underlying premium growth rather than addressing it.",
    dollarImpact: `+$800/yr`,
    isPositive: true,
  });

  if (family === "senior") {
    cards.push({
      era: "biden",
      title: "Medicare Drug Reforms (IRA)",
      subtitle: "Insulin cap, drug negotiation, out-of-pocket cap",
      impact: `The Inflation Reduction Act capped insulin at $35/month for Medicare enrollees — saving an estimated ~$${d.insulinSavings.toLocaleString()}/year if you use insulin. Medicare is now negotiating drug prices for the first time, with 38–79% discounts on 10 drugs. A $2,000/year out-of-pocket cap takes effect in 2025.`,
      details: [
        "10M+ seniors received free vaccines in 2023.",
        "Projected savings: $6B for taxpayers + $1.5B in out-of-pocket savings for Medicare beneficiaries by 2026.",
        "First-ever Medicare drug price negotiation authority.",
      ],
      criticism: "Pharmaceutical companies argue price controls will reduce R&D investment. Only 10 drugs were negotiated in the first round — broader impact will take years to materialize. Some analysts debate the net deficit impact.",
      dollarImpact: d.insulinSavings > 0 ? `+$${(d.insulinSavings + d.medicareDrugCap).toLocaleString()}/yr` : `+$${d.medicareDrugCap.toLocaleString()}/yr`,
      isPositive: true,
    });
  }

  cards.push({
    era: "biden",
    title: "Infrastructure, CHIPS & Clean Energy",
    subtitle: "$2.2T in legislation — largest public investment in a generation",
    impact: "56,000+ projects across 4,500+ communities: bridge repairs, broadband expansion, EV charging, semiconductor factories, and clean energy manufacturing. 80% of new clean energy jobs landed in Republican-held districts.",
    details: [
      "Infrastructure: 7,800+ bridge repairs, 135,800 miles of road improvements, $65B for broadband.",
      "CHIPS Act: $52B+ to rebuild domestic semiconductor manufacturing (US share dropped from 37% to 12%).",
      "IRA clean energy: $900B+ in private investment; 330,000+ new clean energy jobs.",
      "Manufacturing investment hit 8.9% of GDP — highest for any business cycle since 1960.",
    ],
    criticism: "~40% of major manufacturing projects have been delayed or paused. Cost overruns are emerging. The IRA will add hundreds of billions to the deficit. Benefits are long-term — most Americans haven't felt the impact yet.",
    dollarImpact: null,
    isPositive: true,
  });

  cards.push({
    era: "biden",
    title: "Job Market & Wages",
    subtitle: "16.6 million jobs added — strongest labor market in decades",
    impact: "Biden's term saw the longest stretch of sub-4% unemployment in 70 years. Black, Hispanic, and women's unemployment all hit record lows. Real wages eventually outpaced inflation, though it took until 2023–2024 for most workers to feel it.",
    details: [
      "Average unemployment over the full term: 4.12% — lowest average since data began in 1964.",
      "Prime-age employment ratio hit highest level since 2001.",
      "U.S. GDP growth ranked #1 among G7 nations in both 2023 and 2024.",
      "16.6 million jobs: recovered all pandemic losses plus 7.6 million above pre-pandemic peak.",
    ],
    criticism: "Much of the job growth was pandemic recovery, not new job creation. The strong labor market coexisted with high inflation that eroded purchasing power for the first two years. Public perception of the economy remained negative despite strong top-line numbers.",
    dollarImpact: null,
    isPositive: true,
  });

  return cards;
}

function getNetImpactItems(d, income, family) {
  const items = [];

  items.push({ label: "ARRA tax relief (Obama)", amount: d.arraTaxRelief });
  if (d.araaEitc > 0) items.push({ label: "EITC/CTC expansion (Obama)", amount: d.araaEitc });
  items.push({ label: "ACA coverage savings (Obama)", amount: d.acaSavings });
  items.push({ label: "CFPB protections (Obama)", amount: d.cfpbBenefit });
  items.push({ label: "TCJA tax cut (Trump)", amount: d.tcjaCut - d.saltHit });
  items.push({ label: "Trade war tariffs (Trump)", amount: -d.tariffCost });
  items.push({ label: "CARES stimulus (Trump)", amount: Math.round(d.caresStimulus / 2) }); // annualized rough
  items.push({ label: "ARP stimulus (Biden)", amount: Math.round(d.arpStimulus / 4) }); // annualized rough
  if (d.ctcBenefit > 0) items.push({ label: "Child Tax Credit (Biden)", amount: d.ctcBenefit });
  items.push({ label: "ACA enhanced subsidies (Biden)", amount: 800 });
  if (d.insulinSavings > 0) items.push({ label: "Insulin/drug savings (Biden)", amount: d.insulinSavings + d.medicareDrugCap });

  return items;
}

// ─── Selector Button ───
function SelectorBtn({ label, active, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.82rem",
        fontWeight: active ? 700 : 500,
        padding: "8px 16px",
        borderRadius: 8,
        border: `1.5px solid ${active ? color : "#D1D5DB"}`,
        background: active ? color : "transparent",
        color: active ? "#fff" : C.navy,
        cursor: "pointer",
        transition: "all 0.2s ease",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  );
}

// ─── Mini chart for admin comparison ───
function AdminCompareChart({ income, family }) {
  const d = getImpactData(income, family);
  
  // Only policy-traceable impacts
  const obamaItems = [
    { label: "ARRA tax relief", amount: d.arraTaxRelief },
    ...(d.araaEitc > 0 ? [{ label: "EITC/CTC", amount: d.araaEitc }] : []),
    { label: "ACA savings", amount: d.acaSavings },
    { label: "CFPB protections", amount: d.cfpbBenefit },
  ];
  const trumpItems = [
    { label: "TCJA tax cut", amount: d.tcjaCut - d.saltHit },
    { label: "Trade war tariffs", amount: -d.tariffCost },
    { label: "CARES stimulus", amount: Math.round(d.caresStimulus / 2) },
  ];
  const bidenItems = [
    { label: "ARP stimulus", amount: Math.round(d.arpStimulus / 4) },
    ...(d.ctcBenefit > 0 ? [{ label: "Child Tax Credit", amount: d.ctcBenefit }] : []),
    { label: "ACA enhanced subsidies", amount: 800 },
    ...(d.insulinSavings > 0 ? [{ label: "Insulin/drug savings", amount: d.insulinSavings + d.medicareDrugCap }] : []),
  ];
  
  const calcTotals = (items) => ({
    benefits: items.filter(i => i.amount > 0).reduce((s, i) => s + i.amount, 0),
    costs: items.filter(i => i.amount < 0).reduce((s, i) => s + Math.abs(i.amount), 0),
  });

  const eras = [
    { name: "Obama", color: C.obama, colorLight: C.obamaMid, ...calcTotals(obamaItems) },
    { name: "Trump", color: C.trump, colorLight: C.trumpMid, ...calcTotals(trumpItems) },
    { name: "Biden", color: C.biden, colorLight: C.bidenMid, ...calcTotals(bidenItems) },
  ];

  const maxVal = Math.max(...eras.map(e => Math.max(e.benefits, e.costs)));

  return (
    <div style={{ width: "100%", maxWidth: 500, margin: "0 auto" }}>
      {eras.map((era) => {
        const net = era.benefits - era.costs;
        return (
          <div key={era.name} style={{ marginBottom: 16 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 6,
            }}>
              <span style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.85rem",
                fontWeight: 700,
                color: era.color,
              }}>
                {era.name}
              </span>
              <span style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "1rem",
                fontWeight: 700,
                color: net >= 0 ? C.pos : C.neg,
              }}>
                {net >= 0 ? "+" : "−"}${Math.abs(net).toLocaleString()}/yr net
              </span>
            </div>
            {/* Benefits bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem", color: C.slate, width: 42, textAlign: "right" }}>
                Benefit
              </span>
              <div style={{ flex: 1, background: "#F1F5F9", borderRadius: 4, height: 18, overflow: "hidden" }}>
                <div style={{
                  width: maxVal > 0 ? `${(era.benefits / maxVal) * 100}%` : "0%",
                  height: "100%",
                  background: era.color,
                  borderRadius: 4,
                  transition: "width 0.6s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 6,
                }}>
                  {era.benefits > 0 && (
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.65rem", fontWeight: 600, color: "#fff" }}>
                      +${era.benefits.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {/* Costs bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem", color: C.slate, width: 42, textAlign: "right" }}>
                Cost
              </span>
              <div style={{ flex: 1, background: "#F1F5F9", borderRadius: 4, height: 18, overflow: "hidden" }}>
                <div style={{
                  width: maxVal > 0 ? `${(era.costs / maxVal) * 100}%` : "0%",
                  height: "100%",
                  background: era.colorLight,
                  borderRadius: 4,
                  transition: "width 0.6s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 6,
                }}>
                  {era.costs > 0 && (
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.65rem", fontWeight: 600, color: C.navy }}>
                      −${era.costs.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <div style={{
        textAlign: "center",
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "0.7rem",
        color: C.slateMid,
        marginTop: 8,
      }}>
        Estimated annual impact from enacted policies only — excludes macro trends not attributable to specific legislation
      </div>
    </div>
  );
}

// ─── Timeline Data ───
const TIMELINE_POLICIES = [
  {
    id: "arra", year: 2009, month: 2, era: "obama",
    title: "Recovery Act (ARRA)",
    size: "$831B",
    what: "Massive fiscal stimulus combining tax cuts, infrastructure spending, and safety net expansion to combat the Great Recession.",
    who: "Workers facing layoffs, state governments, low-income families, infrastructure sector",
    numbers: ["1.2–3.6M jobs created by late 2010 (CBO)", "GDP boosted 1.4–3.8%", "5.3M fewer people in poverty", "Typical family: ~$3,600 tax cut over 4 years"],
    downstream: "Set template for large-scale fiscal response later used by CARES Act and ARP. Clean energy provisions ($90B) laid groundwork for IRA a decade later.",
  },
  {
    id: "auto", year: 2009, month: 6, era: "obama",
    title: "Auto Industry Rescue",
    size: "$80B",
    what: "Emergency loans to GM and Chrysler during bankruptcy, with required restructuring and fuel efficiency commitments.",
    who: "1M+ auto industry workers, Midwest manufacturing communities, suppliers",
    numbers: ["Both companies emerged from bankruptcy mid-2009", "Treasury recovered investment (net positive ~$30B TARP return)", "1M+ jobs saved"],
    downstream: "Preserved domestic manufacturing base that later benefited from CHIPS Act and IRA manufacturing incentives.",
  },
  {
    id: "aca", year: 2010, month: 3, era: "obama",
    title: "Affordable Care Act",
    size: "Major reform",
    what: "Comprehensive health insurance reform: individual marketplace, Medicaid expansion, pre-existing condition protections, young adult coverage to 26.",
    who: "26M uninsured Americans, people with pre-existing conditions, young adults, low-income families",
    numbers: ["20M gained coverage", "Uninsured: 14.4% → 8.8%", "Hospital uncompensated care dropped $8.6B", "Young adult coverage up 6.7pp"],
    downstream: "Weakened under Trump (mandate zeroed, outreach cut → +2.3M uninsured). Revived under Biden (IRA enhanced subsidies → record 21.4M enrolled, 7.7% uninsured). Subsidies expired 2026 → CBO projects 10M+ losing coverage.",
  },
  {
    id: "doddfrank", year: 2010, month: 7, era: "obama",
    title: "Dodd-Frank / CFPB",
    size: "Major reform",
    what: "Financial regulation overhaul creating the Consumer Financial Protection Bureau, Volcker Rule banning risky bank trading, and SEC whistleblower program.",
    who: "Consumers harmed by financial fraud, mortgage borrowers, credit card holders",
    numbers: ["CFPB returned $12B+ to 29M consumers by 2017", "SEC whistleblower: $2.5B+ in remedies", "Credit CARD Act ended retroactive rate hikes"],
    downstream: "Partially rolled back under Trump (EGRRCPA 2018, reduced CFPB enforcement). Reinvigorated under Biden (junk fee rules, overdraft caps). Operations curtailed again under Trump II (2025).",
  },
  {
    id: "fiscalcliff", year: 2013, month: 1, era: "obama",
    title: "Fiscal Cliff Deal",
    size: "Revenue reform",
    what: "Made Bush-era tax cuts permanent for 98% of Americans while letting top-bracket rates rise. Reduced projected deficits by $800B+ over 10 years.",
    who: "Middle-class taxpayers (certainty), deficit hawks",
    numbers: ["Permanent tax cuts for incomes under ~$400K", "Top rate rose from 35% to 39.6%", "Deficits reduced $800B+ over decade"],
    downstream: "Stabilized tax code until TCJA rewrote it in 2017. Federal deficit fell from $1.4T to under $600B by 2016.",
  },
  {
    id: "paris", year: 2015, month: 12, era: "obama",
    title: "Paris Climate Agreement",
    size: "International accord",
    what: "International climate agreement committing the US to emissions reduction targets, alongside the Clean Power Plan for domestic carbon regulation.",
    who: "Future generations, clean energy sector, global climate coalition",
    numbers: ["195 nations signed", "US committed to 26–28% emissions cuts by 2025", "Clean Power Plan set state-by-state carbon targets"],
    downstream: "Withdrawn under Trump (2017). Rejoined under Biden (2021). IRA ($369B) became the actual implementation mechanism.",
  },
  {
    id: "tcja", year: 2017, month: 12, era: "trump",
    title: "Tax Cuts & Jobs Act",
    size: "$1.9T debt impact",
    what: "Corporate rate cut from 35% to 21% (permanent), individual rates lowered (temporary — expire 2025), standard deduction doubled, SALT cap at $10K.",
    who: "All taxpayers (short-term); top 20% received ~65% of savings; corporations",
    numbers: ["Avg household: ~$1,600 tax cut in 2018", "Corporate revenue fell 31% year one", "Deficit: $585B → $984B pre-pandemic", "Stock buybacks surged to $800B+"],
    downstream: "Individual provisions expire after 2025. ACA individual mandate zeroed (included in TCJA) → uninsured rose. SALT cap hit high-tax states hard. Extension debate ongoing.",
  },
  {
    id: "tariffs", year: 2018, month: 3, era: "trump",
    title: "Trade War Tariffs",
    size: "~$380B in imports",
    what: "Tariffs of 10–50% on steel, aluminum, and Chinese goods. Multiple peer-reviewed studies found full cost borne by US consumers and importers.",
    who: "Cost: all consumers (~$1,277/yr per household). Agriculture hit hardest by retaliation.",
    numbers: ["$3B/month in added costs", "Net decrease in manufacturing employment (Fed)", "$28B in farm subsidies needed", "Trade deficit rose 36.3%"],
    downstream: "Biden kept most Trump tariffs, added $18B more on Chinese goods in 2024. CHIPS Act partly motivated by supply chain concerns tariffs exposed.",
  },
  {
    id: "firststep", year: 2018, month: 12, era: "trump",
    title: "First Step Act",
    size: "Criminal justice",
    what: "Bipartisan criminal justice reform reducing mandatory minimums, expanding early release credits, and improving prison conditions.",
    who: "Federal prisoners (primarily nonviolent offenders), communities affected by mass incarceration",
    numbers: ["Thousands of sentences reduced", "Expanded compassionate release", "Bipartisan: 87–12 Senate vote"],
    downstream: "One of few major bipartisan achievements of the Trump era. Implementation continued under Biden.",
  },
  {
    id: "cares", year: 2020, month: 3, era: "trump",
    title: "CARES Act",
    size: "$2.2T",
    what: "Emergency pandemic relief: stimulus checks, enhanced unemployment ($600/week), PPP forgivable loans, mortgage forbearance, student loan pause.",
    who: "Nearly all Americans; small businesses; unemployed workers; renters and homeowners",
    numbers: ["$1,200/adult + $500/child stimulus", "PPP: $800B supporting up to 55M jobs", "Mitigated welfare losses by ~20%", "+$900B additional relief (Dec 2020)"],
    downstream: "PPP critique: 72% of funds captured by top-20% households. Student loan pause continued under Biden. Set precedent for ARP. Added $1.7T to deficits.",
  },
  {
    id: "warpspeed", year: 2020, month: 5, era: "trump",
    title: "Operation Warp Speed",
    size: "$18B",
    what: "Public-private partnership to accelerate COVID-19 vaccine development, manufacturing, and distribution.",
    who: "All Americans; global population (vaccine technology shared)",
    numbers: ["Vaccines authorized in under 12 months", "$18B federal investment", "Multiple vaccine platforms developed simultaneously"],
    downstream: "Enabled the reopening that drove Biden-era recovery. mRNA technology now applied to cancer, flu, and other diseases.",
  },
  {
    id: "arp", year: 2021, month: 3, era: "biden",
    title: "American Rescue Plan",
    size: "$1.9T",
    what: "Pandemic recovery: $1,400 checks, enhanced Child Tax Credit, state/local aid, ACA subsidy extension, rental assistance.",
    who: "Nearly all households; families with children; state/local governments; renters",
    numbers: ["4M additional jobs in 2021 (Moody's)", "GDP: 5.7% growth (fastest since 1984)", "Child poverty fell to record lows in 2021", "Wage gains erased ~40% of 4-decade inequality growth"],
    downstream: "Estimated 0.3–0.35pp inflation contribution (SF Fed). Prevented double-dip recession. CTC payments expired after 2021 — child poverty rebounded.",
  },
  {
    id: "iija", year: 2021, month: 11, era: "biden",
    title: "Infrastructure Act (IIJA)",
    size: "$1.2T",
    what: "Largest infrastructure investment since interstate highway system: roads, bridges, broadband, rail, water, EV charging, Superfund cleanup.",
    who: "All Americans (roads/bridges/broadband); rural communities; construction workers",
    numbers: ["56,000+ projects in 4,500+ communities", "7,800+ bridge repairs", "135,800 miles of road", "$65B for broadband"],
    downstream: "Bipartisan passage. Combined with CHIPS+IRA created unprecedented public investment wave. Construction sector hit record employment.",
  },
  {
    id: "chips", year: 2022, month: 8, era: "biden",
    title: "CHIPS & Science Act",
    size: "$280B authorized",
    what: "Rebuild domestic semiconductor manufacturing with $52B+ in direct subsidies. US chip production share had dropped from 37% to 12%.",
    who: "National security; tech supply chain; manufacturing workers",
    numbers: ["$52B+ direct subsidies", "$449B private investment catalyzed", "135,800 projected jobs (w/ IRA)", "218 projects announced"],
    downstream: "~40% of major projects delayed or paused. Long-term competitiveness play motivated partly by trade war supply chain concerns.",
  },
  {
    id: "ira", year: 2022, month: 8, era: "biden",
    title: "Inflation Reduction Act",
    size: "$750B",
    what: "Clean energy investment ($369B), Medicare drug negotiation, ACA subsidy extension, IRS enforcement. Largest climate legislation in US history.",
    who: "Medicare enrollees (drug costs); ACA enrollees; clean energy workers; 99% of high-poverty counties",
    numbers: ["$900B+ private clean energy investment", "330,000+ clean energy jobs", "Medicare: 38–79% drug discounts", "$35 insulin cap; $2,000 OOP cap", "80% of new jobs in GOP districts"],
    downstream: "ACA subsidies drove record 21.4M enrollment. Expired 2026 under Trump II. IRS collected $1B+ from wealthy evaders. Clawback attempts face friction: 80% of investment in GOP districts.",
  },
];

const ADMIN_COMPARISONS = [
  {
    era: "obama", label: "Obama (2009–2017)", color: C.obama,
    note: null,
    metrics: [
      { label: "Unemployment", start: "7.8%", end: "4.7%", dir: "pos" },
      { label: "Jobs (from trough)", start: "—", end: "+11.3M", dir: "pos" },
      { label: "Uninsured rate", start: "~15.4%", end: "~8.8%", dir: "pos" },
      { label: "Median income", start: "~$52,000", end: "~$59,039", dir: "pos" },
      { label: "Federal deficit", start: "$1.4T", end: "<$600B", dir: "pos" },
      { label: "S&P 500", start: "~931", end: "~2,275", dir: "pos" },
    ],
  },
  {
    era: "trump", label: "Trump (2017–2021)", color: C.trump,
    note: "End-of-term numbers reflect the pandemic. Pre-pandemic figures shown where available.",
    metrics: [
      { label: "Unemployment", start: "4.7%", end: "6.4%", dir: "neg", note: "3.5% pre-pandemic" },
      { label: "Net jobs", start: "—", end: "−2.7M", dir: "neg", note: "+6.7M pre-pandemic" },
      { label: "Uninsured", start: "28.5M", end: "~31.2M", dir: "neg" },
      { label: "Median income (2019)", start: "$61,372", end: "$68,703", dir: "pos" },
      { label: "Federal deficit", start: "$585B", end: "$3.1T", dir: "neg", note: "$984B pre-pandemic" },
      { label: "S&P 500", start: "~2,275", end: "~3,768", dir: "pos" },
    ],
  },
  {
    era: "biden", label: "Biden (2021–2025)", color: C.biden,
    note: null,
    metrics: [
      { label: "Unemployment", start: "6.4%", end: "4.1%", dir: "pos" },
      { label: "Jobs added", start: "—", end: "+16.6M", dir: "pos" },
      { label: "Uninsured rate", start: "—", end: "8.0%", dir: "pos" },
      { label: "Median income", start: "—", end: "$83,730 (record)", dir: "pos" },
      { label: "Mfg. investment", start: "—", end: "8.9% GDP (record)", dir: "pos" },
      { label: "S&P 500 return", start: "—", end: "+63.8%", dir: "pos" },
    ],
  },
];

const POLICY_THREADS = [
  {
    id: "health", title: "Health Coverage", color: "#10B981",
    steps: [
      { year: "2010", era: "obama", text: "ACA signed — 20M gain coverage, uninsured drops to 8.8%" },
      { year: "2017–20", era: "trump", text: "Mandate zeroed (via TCJA), outreach cut → uninsured rises by 2.3M" },
      { year: "2021–24", era: "biden", text: "IRA enhanced subsidies → record 21.4M enrolled, all-time low 7.7% uninsured" },
      { year: "2026", era: "note", text: "Subsidies expire under Trump II → CBO projects 10M+ more uninsured" },
    ],
  },
  {
    id: "consumer", title: "Consumer Financial Protection", color: "#6366F1",
    steps: [
      { year: "2010", era: "obama", text: "CFPB created via Dodd-Frank → $12B returned to 29M consumers" },
      { year: "2017–20", era: "trump", text: "Enforcement sharply reduced; Dodd-Frank rolled back for smaller banks" },
      { year: "2021–24", era: "biden", text: "Reinvigorated: junk fee rules, overdraft caps, open banking" },
      { year: "2025–26", era: "note", text: "Operations curtailed under Trump II" },
    ],
  },
  {
    id: "fiscal", title: "Taxes & Deficit", color: "#F59E0B",
    steps: [
      { year: "2013", era: "obama", text: "Fiscal cliff deal: permanent cuts for 98%, top rates rise → deficits reduced $800B+" },
      { year: "2017", era: "trump", text: "TCJA: corporate 35%→21%, individual cuts → deficit $585B→$984B pre-pandemic" },
      { year: "2020–21", era: "trump", text: "CARES Act ($2.2T) + pandemic → deficit explodes to $3.1T" },
      { year: "2021–24", era: "biden", text: "ARP + IRA spending, deficit narrows from pandemic peak; IRS collects $1B+ from wealthy evaders" },
      { year: "2025", era: "note", text: "TCJA individual provisions expire — extension debate ongoing" },
    ],
  },
  {
    id: "manufacturing", title: "Trade & Manufacturing", color: "#EC4899",
    steps: [
      { year: "2009", era: "obama", text: "ARRA manufacturing support + auto bailout saves 1M+ jobs" },
      { year: "2018–19", era: "trump", text: "Tariffs on $380B imports → costs to consumers; net manufacturing job decrease (Fed)" },
      { year: "2022", era: "biden", text: "CHIPS Act + IRA → $1T+ private investment; manufacturing investment hits record 8.9% GDP" },
    ],
  },
  {
    id: "climate", title: "Clean Energy & Climate", color: "#14B8A6",
    steps: [
      { year: "2009", era: "obama", text: "ARRA includes ~$90B in clean energy investment" },
      { year: "2015", era: "obama", text: "Clean Power Plan + Paris Agreement signed" },
      { year: "2017–20", era: "trump", text: "CPP rolled back, Paris exit, ~100 environmental regs reversed" },
      { year: "2022", era: "biden", text: "IRA ($369B climate) + Paris rejoin + strictest-ever emissions standards" },
      { year: "2025–26", era: "note", text: "Clawback attempts, but 80% of IRA investment in GOP districts creates friction" },
    ],
  },
  {
    id: "labor", title: "Labor Market Recovery", color: "#8B5CF6",
    steps: [
      { year: "2009–16", era: "obama", text: "Slow recovery: 11.3M jobs but median income didn't recover to '07 levels until ~2015" },
      { year: "2017–20", era: "trump", text: "+6.7M jobs pre-pandemic, 3.5% unemployment; then pandemic: 20.5M jobs lost in one month" },
      { year: "2021–24", era: "biden", text: "16.6M jobs added; sub-4% unemployment for longest run in 70 years; strongest G7 recovery" },
      { year: "Key insight", era: "note", text: "Scale and speed of fiscal response (ARP vs post-2008) directly affected recovery timeline" },
    ],
  },
];

// ─── Timeline Node ───
function TimelineNode({ policy, isOpen, onClick }) {
  const ec = {
    obama: { color: C.obama, bg: C.obamaLight, border: C.obamaMid },
    trump: { color: C.trump, bg: C.trumpLight, border: C.trumpMid },
    biden: { color: C.biden, bg: C.bidenLight, border: C.bidenMid },
  }[policy.era];

  return (
    <div style={{ flex: "0 0 auto", width: isOpen ? 370 : 165, transition: "width 0.35s ease" }}>
      <button
        onClick={onClick}
        style={{
          display: "block", width: "100%",
          background: isOpen ? "#fff" : ec.bg,
          border: `1.5px solid ${isOpen ? ec.color : ec.border}`,
          borderRadius: 12,
          padding: isOpen ? "1.2rem" : "0.7rem 0.9rem",
          cursor: "pointer", textAlign: "left",
          transition: "all 0.3s ease",
          boxShadow: isOpen ? "0 4px 20px rgba(27,42,74,0.12)" : "none",
        }}
      >
        <div style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: "0.6rem", fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.08em", color: ec.color, marginBottom: 2,
        }}>
          {policy.year} · {policy.size}
        </div>
        <div style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: isOpen ? "1.02rem" : "0.85rem", fontWeight: 700,
          color: C.navy, lineHeight: 1.2,
          marginBottom: isOpen ? 8 : 0, transition: "font-size 0.3s ease",
        }}>
          {policy.title}
        </div>
        {isOpen && (
          <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ fontSize: "0.82rem", color: C.navy, lineHeight: 1.55, marginBottom: 10 }}>
              {policy.what}
            </div>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slate, marginBottom: 3 }}>
              Who it affected
            </div>
            <div style={{ fontSize: "0.78rem", color: C.navyLight, marginBottom: 10, lineHeight: 1.4 }}>
              {policy.who}
            </div>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slate, marginBottom: 3 }}>
              Key numbers
            </div>
            {policy.numbers.map((n, i) => (
              <div key={i} style={{
                fontSize: "0.76rem", color: C.navyLight, marginBottom: 3,
                paddingLeft: 10, borderLeft: `2px solid ${ec.border}`, lineHeight: 1.4,
              }}>{n}</div>
            ))}
            {policy.downstream && (
              <>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slate, marginTop: 10, marginBottom: 3 }}>
                  Downstream effects →
                </div>
                <div style={{
                  fontSize: "0.78rem", color: C.navy, lineHeight: 1.5,
                  background: ec.bg, borderRadius: 6, padding: "8px 10px",
                }}>{policy.downstream}</div>
              </>
            )}
          </div>
        )}
      </button>
    </div>
  );
}

// ─── PolicyTimeline Component ───
function PolicyTimeline() {
  const [openPolicy, setOpenPolicy] = useState(null);
  const [openThread, setOpenThread] = useState(null);

  const eraRanges = [
    { label: "Obama 2009–17", color: C.obama, bg: C.obamaLight, flex: 8 },
    { label: "Trump 2017–21", color: C.trump, bg: C.trumpLight, flex: 4 },
    { label: "Biden 2021–25", color: C.biden, bg: C.bidenLight, flex: 4 },
  ];

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <FadeIn>
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{
            fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700,
            color: C.navy, marginBottom: 6,
          }}>
            Policy flows across three presidencies
          </div>
          <div style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem",
            color: C.slate, lineHeight: 1.6, maxWidth: 650,
          }}>
            Policies don't stop at inauguration day. Scroll the timeline to see major legislation, then explore how policies were modified, extended, or reversed across administrations.
          </div>
        </div>
      </FadeIn>

      {/* Era bar */}
      <FadeIn delay={0.05}>
        <div style={{ display: "flex", gap: 0, borderRadius: 8, overflow: "hidden", marginBottom: 12, height: 30 }}>
          {eraRanges.map(e => (
            <div key={e.label} style={{
              flex: e.flex, background: e.bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRight: `2px solid ${C.white}`,
            }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem", fontWeight: 700, color: e.color }}>{e.label}</span>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* Scrollable Timeline */}
      <FadeIn delay={0.1}>
        <div style={{ overflowX: "auto", paddingBottom: 12, WebkitOverflowScrolling: "touch" }}>
          <div style={{ display: "flex", gap: 10, padding: "4px 2px", minWidth: "min-content" }}>
            {TIMELINE_POLICIES.map(p => (
              <TimelineNode key={p.id} policy={p} isOpen={openPolicy === p.id}
                onClick={() => setOpenPolicy(openPolicy === p.id ? null : p.id)} />
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: "0.7rem", color: C.slateMid, marginTop: 2 }}>
          ← Scroll to see all policies · Tap any card to expand →
        </div>
      </FadeIn>

      {/* ═══ Before & After ═══ */}
      <FadeIn delay={0.15}>
        <div style={{ marginTop: "2.5rem", marginBottom: "0.5rem" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: C.navy, marginBottom: 6 }}>
            Before & After: Each Administration
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem", color: C.slate, marginBottom: 16, lineHeight: 1.5 }}>
            Key metrics at the start vs. end of each term. Trump's end-of-term numbers reflect the pandemic — pre-pandemic figures shown where available.
          </div>
        </div>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 14 }}>
        {ADMIN_COMPARISONS.map((admin, ai) => (
          <FadeIn key={admin.era} delay={0.15 + ai * 0.07}>
            <div style={{
              background: "#fff", borderRadius: 12,
              border: `1px solid ${admin.color}30`, borderTop: `3px solid ${admin.color}`,
              padding: "1.2rem",
            }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 700, color: admin.color, marginBottom: admin.note ? 4 : 10 }}>
                {admin.label}
              </div>
              {admin.note && (
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem", color: C.slate, marginBottom: 8, lineHeight: 1.4, fontStyle: "italic" }}>
                  {admin.note}
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "5px 8px", alignItems: "center" }}>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slateMid }}>Metric</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slateMid, textAlign: "right" }}>Start</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: C.slateMid, textAlign: "right" }}>End</div>
                {admin.metrics.map((m, mi) => (
                  <React.Fragment key={mi}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.76rem", color: C.navy, borderTop: mi === 0 ? `1px solid ${C.slateLight}` : "none", paddingTop: mi === 0 ? 5 : 0 }}>
                      {m.label}
                      {m.note && <span style={{ fontSize: "0.62rem", color: C.slateMid, display: "block" }}>{m.note}</span>}
                    </div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.76rem", color: C.slate, textAlign: "right", borderTop: mi === 0 ? `1px solid ${C.slateLight}` : "none", paddingTop: mi === 0 ? 5 : 0 }}>
                      {m.start}
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "0.8rem", fontWeight: 700, color: m.dir === "pos" ? C.pos : C.neg, textAlign: "right", borderTop: mi === 0 ? `1px solid ${C.slateLight}` : "none", paddingTop: mi === 0 ? 5 : 0 }}>
                      {m.end}
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* ═══ Policy Connections ═══ */}
      <FadeIn delay={0.3}>
        <div style={{ marginTop: "2.5rem" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: C.navy, marginBottom: 6 }}>
            Policy Connections Across Administrations
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem", color: C.slate, marginBottom: 16, lineHeight: 1.5 }}>
            Policies don't exist in isolation. These threads trace how actions by one president set the stage for — or were reversed by — the next.
          </div>
        </div>
      </FadeIn>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {POLICY_THREADS.map((thread, ti) => {
          const isOpen = openThread === thread.id;
          return (
            <FadeIn key={thread.id} delay={0.3 + ti * 0.04}>
              <div style={{
                background: "#fff", borderRadius: 12,
                border: `1px solid ${C.slateLight}`, borderLeft: `4px solid ${thread.color}`,
                overflow: "hidden", transition: "box-shadow 0.25s ease",
                boxShadow: isOpen ? "0 4px 16px rgba(27,42,74,0.08)" : "none",
              }}>
                <button onClick={() => setOpenThread(isOpen ? null : thread.id)} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  width: "100%", padding: "0.9rem 1.2rem",
                  background: "transparent", border: "none", cursor: "pointer", textAlign: "left",
                }}>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", fontWeight: 700, color: C.navy }}>
                    {thread.title}
                  </span>
                  <span style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem", color: C.slateMid,
                    transition: "transform 0.3s ease", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}>▼</span>
                </button>
                {isOpen && (
                  <div style={{ padding: "0 1.2rem 1.2rem" }}>
                    <div style={{ position: "relative", paddingLeft: 20 }}>
                      <div style={{
                        position: "absolute", left: 6, top: 6, bottom: 6, width: 2,
                        background: `linear-gradient(to bottom, ${thread.color}40, ${thread.color})`, borderRadius: 1,
                      }} />
                      {thread.steps.map((step, si) => {
                        const dotColor = step.era === "obama" ? C.obama : step.era === "trump" ? C.trump : step.era === "biden" ? C.biden : C.slate;
                        return (
                          <div key={si} style={{ position: "relative", paddingBottom: si < thread.steps.length - 1 ? 14 : 0 }}>
                            <div style={{
                              position: "absolute", left: -17, top: 5,
                              width: 10, height: 10, borderRadius: "50%",
                              background: dotColor, border: "2px solid #fff",
                              boxShadow: `0 0 0 1px ${dotColor}40`,
                            }} />
                            <div style={{
                              fontFamily: "'DM Sans', sans-serif", fontSize: "0.63rem", fontWeight: 700,
                              color: dotColor, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2,
                            }}>
                              {step.year}{step.era === "note" ? " · Ongoing" : ""}
                            </div>
                            <div style={{
                              fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem",
                              color: step.era === "note" ? C.slate : C.navy,
                              lineHeight: 1.5, fontStyle: step.era === "note" ? "italic" : "normal",
                            }}>
                              {step.text}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </FadeIn>
          );
        })}
      </div>

      <FadeIn delay={0.5}>
        <div style={{
          marginTop: "2rem", padding: "1rem", background: C.cream, borderRadius: 10,
          fontFamily: "'DM Sans', sans-serif", fontSize: "0.78rem", color: C.slate,
          lineHeight: 1.5, textAlign: "center",
        }}>
          Timeline covers major legislation with traceable economic impact. Executive orders and administrative actions included selectively. Downstream effects documented from CBO, peer-reviewed research, and official data. No president fully controls the economy — see Tab 3 for full methodology.
        </div>
      </FadeIn>
    </div>
  );
}

// ─── Chart Data ───
const UNEMPLOYMENT_DATA = [
  { year: 2008, rate: 5.8 }, { year: 2009, rate: 9.3 }, { year: 2010, rate: 9.6 },
  { year: 2011, rate: 8.9 }, { year: 2012, rate: 8.1 }, { year: 2013, rate: 7.4 },
  { year: 2014, rate: 6.2 }, { year: 2015, rate: 5.3 }, { year: 2016, rate: 4.9 },
  { year: 2017, rate: 4.4 }, { year: 2018, rate: 3.9 }, { year: 2019, rate: 3.7 },
  { year: 2020, rate: 8.1 }, { year: 2021, rate: 5.4 }, { year: 2022, rate: 3.6 },
  { year: 2023, rate: 3.6 }, { year: 2024, rate: 4.0 }, { year: 2025, rate: 4.1 },
];

const UNINSURED_DATA = [
  { year: 2008, rate: 14.7 }, { year: 2009, rate: 15.4 }, { year: 2010, rate: 15.5 },
  { year: 2011, rate: 15.1 }, { year: 2012, rate: 14.8 }, { year: 2013, rate: 14.4 },
  { year: 2014, rate: 11.7 }, { year: 2015, rate: 9.1 }, { year: 2016, rate: 8.8 },
  { year: 2017, rate: 8.8 }, { year: 2018, rate: 8.9 }, { year: 2019, rate: 9.2 },
  { year: 2020, rate: 9.6 }, { year: 2021, rate: 8.6 }, { year: 2022, rate: 7.9 },
  { year: 2023, rate: 7.7 }, { year: 2024, rate: 8.0 }, { year: 2025, rate: 9.0 },
];

const INCOME_DATA = [
  { year: 2008, income: 53644 }, { year: 2009, income: 52195 }, { year: 2010, income: 51892 },
  { year: 2011, income: 51100 }, { year: 2012, income: 51371 }, { year: 2013, income: 52250 },
  { year: 2014, income: 53657 }, { year: 2015, income: 56516 }, { year: 2016, income: 59039 },
  { year: 2017, income: 61372 }, { year: 2018, income: 63179 }, { year: 2019, income: 68703 },
  { year: 2020, income: 67521 }, { year: 2021, income: 70784 }, { year: 2022, income: 74580 },
  { year: 2023, income: 80610 }, { year: 2024, income: 83730 },
];

const JOBS_DATA = [
  { name: "Obama\n(2009–2017)", jobs: 11.3, color: C.obama, note: "From employment trough" },
  { name: "Trump pre-COVID\n(2017–Feb 2020)", jobs: 6.7, color: C.trump, note: "Before pandemic" },
  { name: "Trump full term\n(2017–2021)", jobs: -2.7, color: C.trump, note: "Net includes pandemic" },
  { name: "Biden\n(2021–2025)", jobs: 16.6, color: C.biden, note: "Includes recovery" },
];

const SPENDING_DATA = [
  { year: 2009, stimulus: 350, healthcare: 0, infrastructure: 50, taxcuts: 120, other: 40 },
  { year: 2010, stimulus: 280, healthcare: 20, infrastructure: 80, taxcuts: 100, other: 30 },
  { year: 2011, stimulus: 120, healthcare: 40, infrastructure: 50, taxcuts: 80, other: 20 },
  { year: 2012, stimulus: 50, healthcare: 60, infrastructure: 30, taxcuts: 40, other: 15 },
  { year: 2013, stimulus: 20, healthcare: 80, infrastructure: 20, taxcuts: 30, other: 10 },
  { year: 2014, stimulus: 10, healthcare: 110, infrastructure: 15, taxcuts: 20, other: 10 },
  { year: 2015, stimulus: 5, healthcare: 130, infrastructure: 15, taxcuts: 15, other: 10 },
  { year: 2016, stimulus: 0, healthcare: 140, infrastructure: 15, taxcuts: 10, other: 10 },
  { year: 2017, stimulus: 0, healthcare: 145, infrastructure: 15, taxcuts: 200, other: 10 },
  { year: 2018, stimulus: 0, healthcare: 130, infrastructure: 10, taxcuts: 230, other: 10 },
  { year: 2019, stimulus: 0, healthcare: 120, infrastructure: 10, taxcuts: 220, other: 10 },
  { year: 2020, stimulus: 1100, healthcare: 110, infrastructure: 10, taxcuts: 210, other: 600 },
  { year: 2021, stimulus: 900, healthcare: 150, infrastructure: 60, taxcuts: 200, other: 300 },
  { year: 2022, stimulus: 50, healthcare: 180, infrastructure: 120, taxcuts: 190, other: 100 },
  { year: 2023, stimulus: 10, healthcare: 200, infrastructure: 160, taxcuts: 180, other: 80 },
  { year: 2024, stimulus: 5, healthcare: 210, infrastructure: 180, taxcuts: 175, other: 60 },
  { year: 2025, stimulus: 0, healthcare: 190, infrastructure: 170, taxcuts: 170, other: 50 },
];

// Sortable scorecard data
const SCORECARD_DATA = [
  { metric: "Unemployment (start)", obama: "7.8%", trump: "4.7%", biden: "6.4%", source: "BLS" },
  { metric: "Unemployment (end)", obama: "4.7%", trump: "6.4%", biden: "4.1%", source: "BLS" },
  { metric: "Jobs created/lost", obama: "+11.3M", trump: "−2.7M net", biden: "+16.6M", source: "BLS" },
  { metric: "Median household income", obama: "$59,039", trump: "$68,703 (2019)", biden: "$83,730", source: "Census" },
  { metric: "Poverty rate", obama: "12.7%", trump: "11.4% (2019)", biden: "10.6%", source: "Census" },
  { metric: "Uninsured rate", obama: "~8.8%", trump: "~9.6%", biden: "~8.0%", source: "Census/CBO" },
  { metric: "S&P 500 return", obama: "+144%", trump: "+67.8%", biden: "+63.8%", source: "Markets" },
  { metric: "Federal deficit (end)", obama: "<$600B", trump: "$3.1T", biden: "~$1.8T", source: "CBO" },
  { metric: "National debt added", obama: "+$7.9T", trump: "+$7.2T", biden: "+$8.4T", source: "Treasury" },
  { metric: "GDP growth (avg annual)", obama: "~2.2%", trump: "~2.5% pre-COVID", biden: "~3.2%", source: "BEA" },
  { metric: "Real wage growth", obama: "+4.0%", trump: "+8.4%", biden: "+3.4%", source: "BLS" },
  { metric: "Manufacturing investment", obama: "Baseline", trump: "Baseline", biden: "8.9% GDP (record)", source: "BEA" },
];

const SOURCES = [
  { org: "Bureau of Labor Statistics (BLS)", url: "https://www.bls.gov/data/", items: "Unemployment rate, nonfarm payrolls, real earnings, CPI" },
  { org: "Census Bureau", url: "https://www.census.gov/topics/income-poverty.html", items: "Median household income, poverty rate, uninsured rate (CPS ASEC)" },
  { org: "Congressional Budget Office (CBO)", url: "https://www.cbo.gov/", items: "ARRA impact estimates, ACA coverage projections, deficit/debt data, TCJA scoring" },
  { org: "Bureau of Economic Analysis (BEA)", url: "https://www.bea.gov/", items: "GDP growth, manufacturing investment as % of GDP" },
  { org: "Tax Policy Center", url: "https://www.taxpolicycenter.org/", items: "TCJA distributional analysis, tax cut estimates by income bracket" },
  { org: "Moody's Analytics", url: "https://www.moodysanalytics.com/", items: "ARP job creation estimates, counterfactual unemployment projections" },
  { org: "Federal Reserve (FRED)", url: "https://fred.stlouisfed.org/", items: "Federal funds rate, trade deficit data, S&P 500, home prices" },
  { org: "Tax Foundation", url: "https://taxfoundation.org/", items: "Tariff cost estimates, TCJA long-run GDP impact, employment effects" },
  { org: "NBER / Peer-reviewed research", url: "https://www.nber.org/", items: "Autor et al. (2024) on tariffs, Flaaen & Pierce (2019) on manufacturing, Chetty et al. on ARP" },
  { org: "White House / OMB", url: "https://www.whitehouse.gov/omb/", items: "Budget data, legislative cost estimates (used with independent verification)" },
  { org: "KFF (Kaiser Family Foundation)", url: "https://www.kff.org/", items: "ACA enrollment data, uninsured rate tracking, marketplace premium analysis" },
  { org: "USAspending.gov", url: "https://www.usaspending.gov/", items: "IIJA/CHIPS/IRA project-level spending and geographic distribution" },
];

// ─── Era-shaded chart wrapper ───
function EraChart({ data, dataKey, label, unit, color, domain, tickFormat, height = 280 }) {
  const maxYear = Math.max(...data.map(d => d.year));
  const eraShades = [
    { x1: 2008, x2: 2017, fill: C.obama, label: "Obama", opacity: 0.08 },
    { x1: 2017, x2: 2021, fill: C.trump, label: "Trump", opacity: 0.08 },
    { x1: 2021, x2: maxYear, fill: C.biden, label: "Biden", opacity: 0.15 },
  ];

  return (
    <div style={{ marginBottom: "2rem" }}>
      <div style={{
        fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700,
        color: C.navy, marginBottom: 8,
      }}>
        {label}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 15, bottom: 5 }}>
          {eraShades.map(e => (
            <ReferenceArea key={e.label} x1={e.x1} x2={e.x2} fill={e.fill} fillOpacity={e.opacity} />
          ))}
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="year" type="number" domain={["dataMin", "dataMax"]} tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fill: C.slate }} axisLine={{ stroke: "#CBD5E1" }} tickLine={false} />
          <YAxis
            domain={domain || ["auto", "auto"]}
            tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fill: C.slate }}
            axisLine={false} tickLine={false} width={50}
            tickFormatter={tickFormat || (v => `${v}${unit || ""}`)}
          />
          <Tooltip
            contentStyle={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
            formatter={(v) => [`${tickFormat ? tickFormat(v) : v}${unit || ""}`, label.split(":")[0]]}
            labelFormatter={(y) => {
              if (y <= 2017) return `${y} (Obama)`;
              if (y <= 2021) return `${y} (Trump)`;
              return `${y} (Biden)`;
            }}
          />
          <defs>
            <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5}
            fill={`url(#grad-${dataKey})`} dot={{ r: 3, fill: color, stroke: "#fff", strokeWidth: 1.5 }}
            activeDot={{ r: 5, fill: color }} />
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 4 }}>
        {eraShades.map(e => (
          <div key={e.label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: e.fill, opacity: 0.25 }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem", color: C.slate }}>{e.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── FullPicture Component ───
function FullPicture() {
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [showSources, setShowSources] = useState(false);
  const [visibleCharts, setVisibleCharts] = useState({ unemp: true, unins: true, income: true, jobs: true, spending: true });

  const toggleChart = (key) => setVisibleCharts(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const sortedScorecard = useMemo(() => {
    if (!sortCol) return SCORECARD_DATA;
    return [...SCORECARD_DATA].sort((a, b) => {
      const va = a[sortCol] || "";
      const vb = b[sortCol] || "";
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [sortCol, sortDir]);

  const chartToggles = [
    { key: "unemp", label: "Unemployment" },
    { key: "unins", label: "Uninsured Rate" },
    { key: "income", label: "Median Income" },
    { key: "jobs", label: "Jobs by Admin" },
    { key: "spending", label: "Policy Spending" },
  ];

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <FadeIn>
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{
            fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700,
            color: C.navy, marginBottom: 6,
          }}>
            The data behind the story
          </div>
          <div style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem",
            color: C.slate, lineHeight: 1.6, maxWidth: 650,
          }}>
            Interactive charts and comprehensive data tables with era shading for context. Toggle individual charts on or off. All data sourced from government statistics and independent analysis — see methodology and full source list below.
          </div>
        </div>
      </FadeIn>

      {/* Chart Toggles */}
      <FadeIn delay={0.05}>
        <div style={{
          display: "flex", flexWrap: "wrap", gap: 6, marginBottom: "1.5rem",
        }}>
          {chartToggles.map(t => (
            <button key={t.key} onClick={() => toggleChart(t.key)} style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: "0.78rem",
              fontWeight: visibleCharts[t.key] ? 700 : 500,
              padding: "6px 14px", borderRadius: 6,
              border: `1.5px solid ${visibleCharts[t.key] ? C.navy : "#D1D5DB"}`,
              background: visibleCharts[t.key] ? C.navy : "transparent",
              color: visibleCharts[t.key] ? "#fff" : C.slate,
              cursor: "pointer", transition: "all 0.2s ease",
            }}>
              {visibleCharts[t.key] ? "✓ " : ""}{t.label}
            </button>
          ))}
        </div>
      </FadeIn>

      {/* ═══ Charts ═══ */}
      {visibleCharts.unemp && (
        <FadeIn delay={0.1}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "1.25rem", border: `1px solid ${C.slateLight}`, marginBottom: 16 }}>
            <EraChart data={UNEMPLOYMENT_DATA} dataKey="rate" label="Unemployment Rate: 2008–2025"
              unit="%" color="#4F46E5" domain={[0, 16]} />
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: C.slateMid, lineHeight: 1.4, marginTop: -8 }}>
              Source: Bureau of Labor Statistics (BLS), annual average. 2020 spike reflects pandemic job losses (peak monthly rate: 14.8% in April 2020).
            </div>
          </div>
        </FadeIn>
      )}

      {visibleCharts.unins && (
        <FadeIn delay={0.12}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "1.25rem", border: `1px solid ${C.slateLight}`, marginBottom: 16 }}>
            <EraChart data={UNINSURED_DATA} dataKey="rate" label="Uninsured Rate: 2008–2025"
              unit="%" color="#10B981" domain={[5, 16]} />
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: C.slateMid, lineHeight: 1.4, marginTop: -8 }}>
              Source: Census Bureau CPS ASEC, KFF analysis. ACA major provisions took effect 2014. Enhanced subsidies (IRA) drove 2023 all-time low. 2025 estimate reflects subsidy expiration.
            </div>
          </div>
        </FadeIn>
      )}

      {visibleCharts.income && (
        <FadeIn delay={0.14}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "1.25rem", border: `1px solid ${C.slateLight}`, marginBottom: 16 }}>
            <EraChart data={INCOME_DATA} dataKey="income" label="Median Household Income (Nominal): 2008–2024"
              color="#E9A820" domain={[45000, 90000]}
              tickFormat={(v) => `$${(v/1000).toFixed(0)}K`} />
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: C.slateMid, lineHeight: 1.4, marginTop: -8 }}>
              Source: Census Bureau CPS ASEC. Nominal dollars (not inflation-adjusted). 2020 dip reflects pandemic. 2024 figure ($83,730) is record high in nominal terms. Inflation-adjusted growth is more modest — see methodology.
            </div>
          </div>
        </FadeIn>
      )}

      {visibleCharts.jobs && (
        <FadeIn delay={0.16}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "1.25rem", border: `1px solid ${C.slateLight}`, marginBottom: 16 }}>
            <div style={{
              fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700,
              color: C.navy, marginBottom: 12,
            }}>
              Jobs Created/Lost by Administration (millions)
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={JOBS_DATA} margin={{ top: 10, right: 10, left: 5, bottom: 30 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fill: C.slate }}
                  axisLine={{ stroke: "#CBD5E1" }} tickLine={false}
                  tickFormatter={v => `${v > 0 ? "+" : ""}${v}M`} domain={[-5, 20]} />
                <YAxis type="category" dataKey="name" tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fill: C.navy, width: 120 }}
                  axisLine={false} tickLine={false} width={130} />
                <Tooltip
                  contentStyle={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                  formatter={(v, name, props) => [`${v > 0 ? "+" : ""}${v}M jobs`, props.payload.note]}
                />
                <Bar dataKey="jobs" radius={[0, 6, 6, 0]} barSize={24}>
                  {JOBS_DATA.map((d, i) => (
                    <Cell key={i} fill={d.jobs >= 0 ? d.color : C.neg} fillOpacity={d.jobs >= 0 ? 1 : 0.6} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: C.slateMid, lineHeight: 1.4, marginTop: 4 }}>
              Source: BLS nonfarm payrolls. Obama figure measured from employment trough (Feb 2010). Trump shown both pre-pandemic and full-term. Biden includes pandemic recovery jobs. Context matters — see methodology.
            </div>
          </div>
        </FadeIn>
      )}

      {visibleCharts.spending && (
        <FadeIn delay={0.18}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "1.25rem", border: `1px solid ${C.slateLight}`, marginBottom: 16 }}>
            <div style={{
              fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700,
              color: C.navy, marginBottom: 12,
            }}>
              Policy Spending by Category: 2009–2025 (est. $B/year)
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={SPENDING_DATA} margin={{ top: 10, right: 10, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="year" tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fill: C.slate }} axisLine={{ stroke: "#CBD5E1" }} tickLine={false} />
                <YAxis tick={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fill: C.slate }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}B`} />
                <Tooltip contentStyle={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, borderRadius: 8, border: "1px solid #E5E7EB" }}
                  formatter={(v) => [`$${v}B`, ""]} />
                <Area type="monotone" dataKey="stimulus" stackId="1" stroke="#6366F1" fill="#6366F1" fillOpacity={0.6} name="Stimulus/Relief" />
                <Area type="monotone" dataKey="healthcare" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Healthcare" />
                <Area type="monotone" dataKey="infrastructure" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} name="Infrastructure" />
                <Area type="monotone" dataKey="taxcuts" stackId="1" stroke="#EC4899" fill="#EC4899" fillOpacity={0.6} name="Tax Cuts (revenue cost)" />
                <Area type="monotone" dataKey="other" stackId="1" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.5} name="Other" />
                <Legend wrapperStyle={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11 }} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: C.slateMid, lineHeight: 1.4, marginTop: 4 }}>
              Source: CBO scoring, OMB budget data, Tax Foundation estimates. Figures are approximate annual cost/investment. 2020–2021 spike reflects CARES Act + ARP pandemic spending. Tax cut costs represent estimated revenue loss.
            </div>
          </div>
        </FadeIn>
      )}

      {/* ═══ Comprehensive Data Table ═══ */}
      <FadeIn delay={0.2}>
        <div style={{ marginTop: "1.5rem" }}>
          <div style={{
            fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700,
            color: C.navy, marginBottom: 6,
          }}>
            Administration Scorecard
          </div>
          <div style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem",
            color: C.slate, marginBottom: 12, lineHeight: 1.5,
          }}>
            Click any column header to sort. Trump-era figures show pre-pandemic values where the pandemic significantly distorted end-of-term numbers.
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%", borderCollapse: "collapse",
              fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem",
            }}>
              <thead>
                <tr>
                  {[
                    { key: "metric", label: "Metric", w: "28%" },
                    { key: "obama", label: "Obama", w: "18%", color: C.obama },
                    { key: "trump", label: "Trump", w: "18%", color: C.trump },
                    { key: "biden", label: "Biden", w: "18%", color: C.biden },
                    { key: "source", label: "Source", w: "18%" },
                  ].map(col => (
                    <th key={col.key} onClick={() => handleSort(col.key)} style={{
                      textAlign: col.key === "metric" || col.key === "source" ? "left" : "right",
                      padding: "10px 8px",
                      background: C.navy,
                      color: col.color || C.white,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      cursor: "pointer",
                      userSelect: "none",
                      width: col.w,
                      borderBottom: `2px solid ${C.navyLight}`,
                      whiteSpace: "nowrap",
                    }}>
                      {col.label}
                      {sortCol === col.key && (
                        <span style={{ marginLeft: 4, fontSize: "0.65rem" }}>
                          {sortDir === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedScorecard.map((row, ri) => (
                  <tr key={ri} style={{ background: ri % 2 === 0 ? "#fff" : C.cream }}>
                    <td style={{ padding: "8px", fontWeight: 600, color: C.navy, borderBottom: `1px solid ${C.slateLight}` }}>
                      {row.metric}
                    </td>
                    <td style={{ padding: "8px", textAlign: "right", color: C.navy, borderBottom: `1px solid ${C.slateLight}` }}>
                      {row.obama}
                    </td>
                    <td style={{ padding: "8px", textAlign: "right", color: C.navy, borderBottom: `1px solid ${C.slateLight}` }}>
                      {row.trump}
                    </td>
                    <td style={{ padding: "8px", textAlign: "right", color: C.navy, borderBottom: `1px solid ${C.slateLight}` }}>
                      {row.biden}
                    </td>
                    <td style={{ padding: "8px", textAlign: "left", color: C.slateMid, fontSize: "0.72rem", borderBottom: `1px solid ${C.slateLight}` }}>
                      {row.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </FadeIn>

      {/* ═══ Methodology ═══ */}
      <FadeIn delay={0.25}>
        <div style={{
          marginTop: "2rem", background: C.cream, borderRadius: 14,
          padding: "1.5rem", border: `1px solid ${C.slateLight}`,
        }}>
          <div style={{
            fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700,
            color: C.navy, marginBottom: 12,
          }}>
            Methodology & Caveats
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: C.navy, lineHeight: 1.7 }}>
            <p style={{ marginBottom: 12 }}>
              <strong>Attribution limits.</strong> No president fully controls the economy. Congress writes legislation, the Federal Reserve sets monetary policy, global markets and supply chains drive prices, and prior administrations' policies continue to have effects long after a president leaves office. The numbers presented here reflect what happened during each presidency — not necessarily what happened <em>because of</em> each presidency. Where research has identified traceable policy impacts (e.g., CBO scoring of ARRA, Moody's analysis of ARP), we cite those estimates explicitly and label them as such.
            </p>
            <p style={{ marginBottom: 12 }}>
              <strong>The pandemic confound.</strong> COVID-19 is the single largest distortion in this dataset. It reshaped the final 10 months of Trump's term (20.5M jobs lost in one month, -3.4% GDP) and defined Biden's starting conditions (6.4% unemployment, mass vaccination rollout). We show Trump's pre-pandemic figures alongside his end-of-term numbers throughout, and note where Biden's gains represent pandemic recovery versus new growth.
            </p>
            <p style={{ marginBottom: 12 }}>
              <strong>Counterfactuals.</strong> Statements like "ARRA created 1.2–3.6M jobs" or "ARP prevented unemployment from exceeding 7%" are model-based estimates from CBO and Moody's Analytics, not observed facts. These models compare what happened to what their economic models predict <em>would have</em> happened without the policy. Ranges are provided where available to reflect uncertainty.
            </p>
            <p style={{ marginBottom: 12 }}>
              <strong>Tab 1 household estimates.</strong> The personalized dollar figures in "How It Affected You" are approximations based on published distributional analyses from the Tax Policy Center, CBO, and Census Bureau, scaled to household profiles. They represent the <em>direction and rough magnitude</em> of policy impacts, not precise individual calculations. Only impacts traceable to specific enacted legislation are included — broader macroeconomic trends (inflation, housing costs, interest rates) are excluded.
            </p>
            <p style={{ marginBottom: 12 }}>
              <strong>Income figures.</strong> Median household income is shown in nominal dollars unless noted. Inflation-adjusted comparisons are more meaningful over long periods — nominal income rising alongside rising prices doesn't necessarily reflect improved purchasing power. Real wage data (inflation-adjusted) is cited where available.
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>Recency.</strong> Data is current as of early 2026. ACA enhanced subsidies have expired, which represents a significant change from Biden-era coverage data. TCJA individual provisions are set to expire, with the extension debate ongoing.
            </p>
          </div>
        </div>
      </FadeIn>

      {/* ═══ Sources ═══ */}
      <FadeIn delay={0.3}>
        <div style={{ marginTop: "1.5rem" }}>
          <button onClick={() => setShowSources(!showSources)} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            width: "100%", padding: "1rem 1.25rem",
            background: "#fff", border: `1px solid ${C.slateLight}`,
            borderRadius: 14, cursor: "pointer", textAlign: "left",
            boxShadow: showSources ? "0 4px 16px rgba(27,42,74,0.08)" : "none",
          }}>
            <span style={{
              fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", fontWeight: 700, color: C.navy,
            }}>
              📚 Data Sources & Citations ({SOURCES.length} sources)
            </span>
            <span style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem", color: C.slateMid,
              transition: "transform 0.3s ease", transform: showSources ? "rotate(180deg)" : "rotate(0deg)",
            }}>▼</span>
          </button>
          {showSources && (
            <div style={{
              background: "#fff", borderRadius: "0 0 14px 14px",
              border: `1px solid ${C.slateLight}`, borderTop: "none",
              padding: "0.5rem 1.25rem 1.25rem",
              marginTop: -2,
            }}>
              {SOURCES.map((s, i) => (
                <div key={i} style={{
                  display: "flex", flexDirection: "column", gap: 2,
                  padding: "10px 0",
                  borderBottom: i < SOURCES.length - 1 ? `1px solid ${C.slateLight}` : "none",
                }}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "0.88rem", fontWeight: 700,
                    color: C.navy, textDecoration: "none",
                  }}>
                    {s.org}
                    <span style={{ fontSize: "0.72rem", color: C.slateMid, fontWeight: 500, marginLeft: 6 }}>↗</span>
                  </a>
                  <div style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "0.78rem",
                    color: C.slate, lineHeight: 1.4,
                  }}>
                    {s.items}
                  </div>
                  <div style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "0.68rem",
                    color: C.slateMid,
                  }}>
                    {s.url}
                  </div>
                </div>
              ))}
              <div style={{
                marginTop: 12, padding: "10px",
                background: C.cream, borderRadius: 8,
                fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem",
                color: C.slate, lineHeight: 1.5, textAlign: "center",
              }}>
                Where White House or administration sources are cited, claims have been cross-referenced with independent analysis (CBO, Moody's, academic research) where possible. Source type is noted in the data table above.
              </div>
            </div>
          )}
        </div>
      </FadeIn>
    </div>
  );
}

// ─── Main Component ───
export default function EconomicPolicyDashboard() {
  const [tab, setTab] = useState(0);
  const [income, setIncome] = useState("60to100");
  const [family, setFamily] = useState("family");
  const [eraFilter, setEraFilter] = useState("all");

  // Load fonts
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  const d = useMemo(() => getImpactData(income, family), [income, family]);
  const cards = useMemo(() => buildCards(d, income, family), [d, income, family]);
  const netItems = useMemo(() => getNetImpactItems(d, income, family), [d, income, family]);

  const filteredCards = eraFilter === "all" ? cards : cards.filter(c => c.era === eraFilter);

  const tabs = [
    { label: "How It Affected You", icon: "👤" },
    { label: "The Policy Timeline", icon: "📅" },
    { label: "The Full Picture", icon: "📊" },
  ];

  const incomeOptions = [
    { key: "under30", label: "Under $30K" },
    { key: "30to60", label: "$30–60K" },
    { key: "60to100", label: "$60–100K" },
    { key: "100to150", label: "$100–150K" },
    { key: "150plus", label: "$150K+" },
  ];
  const familyOptions = [
    { key: "single", label: "Single" },
    { key: "couple", label: "Couple" },
    { key: "family", label: "Family w/ Kids" },
    { key: "senior", label: "Senior" },
  ];

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      background: C.white,
      minHeight: "100vh",
      color: C.navy,
    }}>
      {/* ═══ Header ═══ */}
      <div style={{
        background: C.navy,
        padding: "2rem 1.5rem 0",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.65rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            color: C.slateMid,
            marginBottom: 8,
          }}>
            Interactive Data Report
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(1.6rem, 4.5vw, 2.6rem)",
            fontWeight: 800,
            color: C.white,
            lineHeight: 1.15,
            margin: 0,
          }}>
            Three Presidents, Your Wallet
          </h1>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "clamp(0.85rem, 2vw, 1.05rem)",
            color: C.slateLight,
            marginTop: 8,
            marginBottom: 20,
            lineHeight: 1.5,
            maxWidth: 650,
          }}>
            How economic policies from the Obama, Trump, and Biden administrations affected American households — in real dollars.
          </p>
          {/* Tab Nav */}
          <div style={{
            display: "flex",
            gap: 0,
            borderBottom: "none",
            overflowX: "auto",
          }}>
            {tabs.map((t, i) => (
              <button
                key={i}
                onClick={() => setTab(i)}
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.85rem",
                  fontWeight: tab === i ? 700 : 500,
                  padding: "12px 20px",
                  border: "none",
                  borderRadius: "10px 10px 0 0",
                  background: tab === i ? C.white : "transparent",
                  color: tab === i ? C.navy : C.slateLight,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ marginRight: 6 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ Content ═══ */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 1.5rem 3rem" }}>

        {/* ═══ TAB 1: How It Affected You ═══ */}
        {tab === 0 && (
          <div>
            {/* Household Selector */}
            <FadeIn>
              <div style={{
                background: "#fff",
                borderRadius: 16,
                padding: "1.5rem",
                marginTop: "1.5rem",
                border: `1px solid ${C.slateLight}`,
                boxShadow: "0 2px 12px rgba(27,42,74,0.06)",
              }}>
                <div style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  marginBottom: 4,
                }}>
                  Tell us about your household
                </div>
                <div style={{
                  fontSize: "0.82rem",
                  color: C.slate,
                  marginBottom: 16,
                }}>
                  We'll personalize the dollar impacts to match your profile.
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: C.slate,
                    marginBottom: 8,
                  }}>
                    Household Income
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {incomeOptions.map(o => (
                      <SelectorBtn
                        key={o.key}
                        label={o.label}
                        active={income === o.key}
                        color={C.navy}
                        onClick={() => setIncome(o.key)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: C.slate,
                    marginBottom: 8,
                  }}>
                    Family Situation
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {familyOptions.map(o => (
                      <SelectorBtn
                        key={o.key}
                        label={o.label}
                        active={family === o.key}
                        color={C.navy}
                        onClick={() => setFamily(o.key)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Profile Summary */}
            <FadeIn delay={0.1}>
              <div style={{
                textAlign: "center",
                margin: "1.5rem 0 0.5rem",
                fontFamily: "'Playfair Display', serif",
                fontSize: "1.05rem",
                color: C.slate,
              }}>
                Showing impacts for: <strong style={{ color: C.navy }}>{d.fam.label}</strong> household earning <strong style={{ color: C.navy }}>{d.inc.label}</strong>
              </div>
            </FadeIn>

            {/* Era Filter */}
            <FadeIn delay={0.15}>
              <div style={{
                display: "flex",
                justifyContent: "center",
                gap: 8,
                margin: "1rem 0 1.5rem",
                flexWrap: "wrap",
              }}>
                <SelectorBtn label="All Administrations" active={eraFilter === "all"} color={C.navy} onClick={() => setEraFilter("all")} />
                <SelectorBtn label="Obama" active={eraFilter === "obama"} color={C.obama} onClick={() => setEraFilter("obama")} />
                <SelectorBtn label="Trump" active={eraFilter === "trump"} color={C.trump} onClick={() => setEraFilter("trump")} />
                <SelectorBtn label="Biden" active={eraFilter === "biden"} color={C.biden} onClick={() => setEraFilter("biden")} />
              </div>
            </FadeIn>

            {/* Policy Cards */}
            {filteredCards.map((card, i) => (
              <FadeIn key={`${card.era}-${card.title}-${income}-${family}`} delay={Math.min(i * 0.06, 0.4)}>
                <PolicyCard {...card} />
              </FadeIn>
            ))}

            {/* Mini Comparison Chart */}
            <FadeIn delay={0.2}>
              <div style={{
                background: "#fff",
                borderRadius: 16,
                padding: "1.5rem",
                marginTop: "1.5rem",
                border: `1px solid ${C.slateLight}`,
                boxShadow: "0 2px 12px rgba(27,42,74,0.06)",
              }}>
                <div style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  textAlign: "center",
                  marginBottom: 12,
                }}>
                  Net Annual Impact by Administration
                </div>
                <AdminCompareChart income={income} family={family} />
              </div>
            </FadeIn>

            {/* Net Impact Summary */}
            <FadeIn delay={0.25}>
              <div style={{ marginTop: "1.5rem" }}>
                <NetImpactBar items={netItems} />
              </div>
            </FadeIn>

            {/* Methodology Note */}
            <FadeIn delay={0.3}>
              <div style={{
                marginTop: "1.5rem",
                padding: "1.25rem",
                background: C.cream,
                borderRadius: 12,
                border: `1px solid ${C.slateLight}`,
              }}>
                <div style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  marginBottom: 8,
                }}>
                  A note on methodology
                </div>
                <div style={{
                  fontSize: "0.82rem",
                  color: C.slate,
                  lineHeight: 1.65,
                }}>
                  These estimates are approximations based on published data from the CBO, Tax Policy Center, Moody's Analytics, BLS, and Census Bureau. <strong>Only impacts traceable to specific enacted legislation are included.</strong> Broader macroeconomic trends — including inflation, housing costs, and interest rates — are excluded from dollar estimates because they result from the interplay of many forces: the Federal Reserve, global markets, supply chains, prior policies, and external shocks like COVID-19. Real-world impacts vary enormously based on your state, health status, employer, housing situation, and dozens of other factors. This tool is designed to help you understand the <em>direction and scale</em> of policy impacts, not to provide a precise accounting. See Tab 3 for full data sources and methodology.
                </div>
              </div>
            </FadeIn>
          </div>
        )}

        {/* ═══ TAB 2: The Policy Timeline ═══ */}
        {tab === 1 && (
          <PolicyTimeline />
        )}

        {/* ═══ TAB 3: The Full Picture ═══ */}
        {tab === 2 && (
          <FullPicture />
        )}
      </div>

      {/* Footer */}
      <div style={{
        background: C.navy,
        padding: "1.5rem",
        textAlign: "center",
      }}>
        <div style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "0.75rem",
          color: C.slateMid,
          lineHeight: 1.5,
          maxWidth: 600,
          margin: "0 auto",
        }}>
          Data sourced from CBO, BLS, Census Bureau, Tax Policy Center, Moody's Analytics, Federal Reserve, and peer-reviewed economic research. This is an independent data journalism project — not affiliated with any political party or advocacy organization. Current as of early 2026.
        </div>
      </div>
    </div>
  );
}
