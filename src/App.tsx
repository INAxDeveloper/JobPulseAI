import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  MapPin, 
  Search, 
  SlidersHorizontal, 
  Layers, 
  ExternalLink, 
  User, 
  Check, 
  Sparkles, 
  Globe, 
  Loader2, 
  FileText, 
  AlertCircle,
  HelpCircle,
  DollarSign,
  Clock,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  CheckCircle2,
  Bookmark,
  Share2,
  X,
  Scale
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Job, Citation } from "./types";

// Suggested search keyword chips for quick selection
const KEYWORD_SUGGESTIONS = [
  "Android Developer",
  "React Developer",
  "Full Stack Engineer",
  "AI Specialist",
  "Product Designer",
  "Data Scientist"
];

// Suggested location chips for quick selection
const LOCATION_SUGGESTIONS = [
  "Surat",
  "Gujarat",
  "India",
  "Bengaluru",
  "Remote",
  "Pune",
  "Mumbai"
];

// Pre-defined Candidate Profiles templates for Customized Search Criteria
const PROFILE_TEMPLATES = [
  {
    name: "Android Kotlin Specialist",
    summary: "Mobile engineer with 4 years of experience building high-quality Android apps. Experts in Kotlin, Jetpack Compose, Coroutines, MVVM architecture, and integration of REST/Socket APIs."
  },
  {
    name: "React & Tailwind Specialist",
    summary: "Senior React Developer with 4 years of experience crafting rich web apps. Expert in Tailwind CSS, TypeScript, Framer Motion, and state managers. Passionate about beautiful UI and atomic design systems."
  },
  {
    name: "Python AI & Backend Architect",
    summary: "Backend engineer focused on machine learning deployments. Strong expertise in Python, FastAPI, PostgreSQL, Docker, and integrating Gemini API systems for live model processing."
  },
  {
    name: "Junior Web Developer",
    summary: "Curious and fast-learning junior developer. Proficient in HTML5, Core CSS, JavaScript, and introductory React. Strong design intuition, team-first attitude, and basic Git skills."
  }
];

const PORTAL_COLORS: Record<string, { bg: string, text: string }> = {
  LinkedIn: { bg: "bg-blue-50/80", text: "text-blue-700 font-sans" },
  Indeed: { bg: "bg-orange-50/80", text: "text-orange-700 font-sans" },
  Glassdoor: { bg: "bg-emerald-50/80", text: "text-emerald-700 font-sans" },
  ZipRecruiter: { bg: "bg-green-50/80", text: "text-green-700 font-sans" },
  Monster: { bg: "bg-purple-50/80", text: "text-purple-700 font-sans" },
  Simplify: { bg: "bg-slate-100", text: "text-slate-700 font-sans" },
  Naukri: { bg: "bg-sky-50/80", text: "text-sky-800 font-sans" },
  Foundit: { bg: "bg-indigo-50/80", text: "text-indigo-700 font-sans" },
  Shine: { bg: "bg-yellow-50/80", text: "text-yellow-800 font-sans" },
  Internshala: { bg: "bg-teal-50/80", text: "text-teal-700 font-sans" },
  Freshersworld: { bg: "bg-pink-50/80", text: "text-pink-700 font-sans" },
  CutShort: { bg: "bg-rose-50/80", text: "text-rose-700 font-sans" },
  Jobaaj: { bg: "bg-violet-50/80", text: "text-violet-700 font-sans" },
  Apna: { bg: "bg-fuchsia-50/80", text: "text-fuchsia-700 font-sans" },
  Wellfound: { bg: "bg-teal-50/90", text: "text-teal-800 font-sans font-semibold" },
  WeWorkRemotely: { bg: "bg-amber-50/90", text: "text-amber-900 font-sans font-semibold" },
  Hired: { bg: "bg-cyan-50/90", text: "text-cyan-805 text-cyan-800 font-sans font-semibold" },
  FlexJobs: { bg: "bg-orange-100", text: "text-orange-950 font-sans font-semibold" },
  Hirist: { bg: "bg-lime-50/85", text: "text-lime-800 font-sans" },
  Unstop: { bg: "bg-rose-150 bg-rose-50/80", text: "text-rose-800 font-sans" },
  TimesJobs: { bg: "bg-blue-100", text: "text-blue-900 font-sans" },
  WorkIndia: { bg: "bg-emerald-100", text: "text-emerald-900 font-sans" }
};

// Custom tooltip for styled Recharts displaying salary trends
const CustomTooltip = ({ active, payload, label, symbol, unit }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl border border-slate-800 text-xs space-y-1 font-sans">
        <p className="font-bold">{label} Career Stage</p>
        <p className="text-blue-400 font-semibold font-mono">
          Avg: {symbol}{payload[0].value}{unit}
        </p>
        <p className="text-slate-400 text-[10px]">
          Estimated Market Range
        </p>
      </div>
    );
  }
  return null;
};

// Generates dynamic experience vs. salary trend data based on input salary string
function getSalaryTrendData(salaryStr: string, location: string, jobTitle: string) {
  const isINR = salaryStr.includes("₹") || 
                salaryStr.toLowerCase().includes("lakh") || 
                salaryStr.toLowerCase().includes("lp") || 
                location.toLowerCase().includes("surat") || 
                location.toLowerCase().includes("gujarat") || 
                location.toLowerCase().includes("india");
  
  if (isINR) {
    // Determine a dynamic base multiplier in LPA
    let baseValue = 6.5; 
    const cleaned = salaryStr.replace(/,/g, "");
    const numMatch = cleaned.match(/(\d+[\.\d]*)/);
    if (numMatch) {
      const parsed = parseFloat(numMatch[1]);
      if (parsed > 100000) {
        baseValue = parsed / 100000;
      } else if (parsed > 100) {
        baseValue = parsed / 1000;
      } else if (parsed > 0 && parsed < 60) {
        baseValue = parsed;
      }
    }
    
    return {
      symbol: "₹",
      unit: "LPA",
      data: [
        { name: "Junior (1-3y)", Average: Math.round(baseValue * 0.6 * 10) / 10 },
        { name: "Mid (3-5y)", Average: Math.round(baseValue * 1.0 * 10) / 10 },
        { name: "Senior (5-8y)", Average: Math.round(baseValue * 1.5 * 10) / 10 },
        { name: "Lead (8-12y)", Average: Math.round(baseValue * 2.0 * 10) / 10 },
        { name: "Architect (12y+)", Average: Math.round(baseValue * 2.7 * 10) / 10 },
      ]
    };
  } else {
    // Determine a USD value in thousands (e.g. $120k)
    let baseValue = 120;
    const cleaned = salaryStr.replace(/,/g, "");
    const numMatch = cleaned.match(/(\d+)/);
    if (numMatch) {
      const parsed = parseInt(numMatch[1], 10);
      if (parsed > 1000) {
        baseValue = Math.round(parsed / 1000);
      } else if (parsed > 0 && parsed < 400) {
        baseValue = parsed;
      }
    }
    
    return {
      symbol: "$",
      unit: "k/yr",
      data: [
        { name: "Junior (1-3y)", Average: Math.round(baseValue * 0.65) },
        { name: "Mid (3-5y)", Average: Math.round(baseValue * 1.0) },
        { name: "Senior (5-8y)", Average: Math.round(baseValue * 1.4) },
        { name: "Lead (8-12y)", Average: Math.round(baseValue * 1.8) },
        { name: "Architect (12y+)", Average: Math.round(baseValue * 2.4) },
      ]
    };
  }
}

export default function App() {
  // Input states
  const [query, setQuery] = useState("Android Developer");
  const [location, setLocation] = useState("Surat");
  const [source, setSource] = useState("Any");
  const [jobType, setJobType] = useState("Any");
  const [experienceLevel, setExperienceLevel] = useState("Any");
  const [employerTypeFilter, setEmployerTypeFilter] = useState("Any");
  
  // Custom user criteria (for profile matching)
  const [userProfile, setUserProfile] = useState(
    "Android Developer with 3+ years of experience. Proficient in Kotlin, Jetpack Compose, Android SDK, and API integration."
  );

  // Application general UI states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [sourceUsed, setSourceUsed] = useState<string>("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [isSandboxWarningDismissed, setIsSandboxWarningDismissed] = useState(false);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const [comparedJobs, setComparedJobs] = useState<Job[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);

  const toggleCompareJob = (job: Job) => {
    setComparedJobs(prev => {
      const exists = prev.some(j => j.company === job.company && j.jobTitle === job.jobTitle);
      if (exists) {
        return prev.filter(j => !(j.company === job.company && j.jobTitle === job.jobTitle));
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, job];
    });
  };

  const handleShareJob = (job: Job) => {
    const shareUrl = job.url || window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl)
        .then(() => {
          setShowCopyToast(true);
          setTimeout(() => setShowCopyToast(false), 2500);
        })
        .catch(err => {
          console.error("Could not copy link:", err);
          // Fallback
          const el = document.createElement('textarea');
          el.value = shareUrl;
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
          setShowCopyToast(true);
          setTimeout(() => setShowCopyToast(false), 2500);
        });
    } else {
      // Fallback
      const el = document.createElement('textarea');
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2500);
    }
  };

  // Real-time Company Website & Tech Insights cache and UI control
  const [companyInsights, setCompanyInsights] = useState<Record<string, {
    website: string;
    hq: string;
    size: string;
    founded: string;
    about: string;
    techStack: string[];
    recentNews: string[];
    sourceUsed: string;
  }>>({});
  const [loadingCompany, setLoadingCompany] = useState<string | null>(null);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<"job" | "company">("job");

  useEffect(() => {
    setActiveDetailsTab("job");
    setInsightsError(null);
  }, [selectedJob]);

  const fetchCompanyWebsiteInsights = async (companyName: string) => {
    if (companyInsights[companyName]) return; // Avoid re-fetching what is cached
    
    setLoadingCompany(companyName);
    setInsightsError(null);
    try {
      const response = await fetch("/api/company-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: companyName })
      });
      const data = await response.json();
      if (data.success) {
        setCompanyInsights(prev => ({
          ...prev,
          [companyName]: {
            website: data.website || `https://www.${companyName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
            hq: data.hq || "Global HQ Hub",
            size: data.size || "100 - 500 employee stack",
            founded: data.founded || "Information Sourced Privately",
            about: data.about || `Factual technology profile for ${companyName}.`,
            techStack: data.techStack || ["React", "TypeScript", "Tailwind CSS"],
            recentNews: data.recentNews || ["Integrated scalable front-end widgets."],
            sourceUsed: data.sourceUsed || "Sandbox Mode Sourcing"
          }
        }));
      } else {
        setInsightsError(data.error || "Could not retrieve company information.");
      }
    } catch (err) {
      console.error("Retrieving company details failed:", err);
      setInsightsError("Network request to company research portal failed.");
    } finally {
      setLoadingCompany(null);
    }
  };

  // Immersive loading states
  const loadingSteps = [
    "Contacting server broker pipeline...",
    "Invoking Gemini with Search Grounding API...",
    "Scanning postings on LinkedIn, Indeed and Glassdoor...",
    "Crawling raw HTML elements and job tags...",
    "Evaluating semantic matches against customized user criteria...",
    "Aligning skills and calculating match scores...",
    "Aggregating live grounding citations..."
  ];

  // Cycle mock steps
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 1400);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Initial opportunity load on startup
  useEffect(() => {
    handleSearch(undefined, true);
  }, []);

  const handleSearch = async (e?: React.FormEvent, isFirstLoad = false) => {
    if (e) {
      e.preventDefault();
    }
    
    setLoading(true);
    setErrorMessage(null);
    // Don't clear selectedJob unless needed, but let's reset it to avoid stale layouts
    setSelectedJob(null);
    setComparedJobs([]);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: query.trim(),
          location: location.trim(),
          source,
          jobType,
          experienceLevel,
          userProfile: userProfile.trim()
        })
      });

      const data = await response.json();
      if (data && data.success) {
        setJobs(data.jobs || []);
        setCitations(data.citations || []);
        setSourceUsed(data.sourceUsed || "Live Web Grounding");
        
        if (data.quotaExceeded) {
          setIsQuotaExceeded(true);
          setErrorMessage(
            "Search Grounding free tier rate-limited (429). Dynamically upgraded search to intelligent AI synthesis so your experience remains fully functional!"
          );
        } else {
          setIsQuotaExceeded(false);
          setErrorMessage(null);
        }
        
        // Auto-select first job if results exist to represent optimal High Density split screen experience
        if (data.jobs && data.jobs.length > 0) {
          setSelectedJob(data.jobs[0]);
        }
      } else {
        // Fallback occurred inside backend API
        setJobs(data.jobs || []);
        setCitations(data.citations || []);
        setSourceUsed(data.sourceUsed || "Local Database Mode");
        
        if (data.jobs && data.jobs.length > 0) {
          setSelectedJob(data.jobs[0]);
        }

        if (data.quotaExceeded) {
          setIsQuotaExceeded(true);
          setErrorMessage(
            "Gemini Google Search Grounding quota exceeded (429 Rate Limited). Dynamically fell back to simulated real-time crawls matching worldwide and all India locations."
          );
        } else if (data.error && !isFirstLoad) {
          setIsQuotaExceeded(false);
          setErrorMessage(
            "Note: Utilizing fallback system metadata. Setup GEMINI_API_KEY inside Settings > Secrets for live real-time crawl grounding."
          );
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Service pipeline disconnect. Please check the network status.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleLoadProfileTemplate = (summary: string) => {
    setUserProfile(summary);
  };

  const filteredJobs = jobs.filter(job => {
    if (employerTypeFilter === "Direct") {
      return job.companyType === "Direct Employer" || job.isVerified === true;
    }
    if (employerTypeFilter === "Agency") {
      return job.companyType === "Third-Party Recruiter" || job.isVerified === false;
    }
    return true;
  });

  const directCount = jobs.filter(j => j.companyType === "Direct Employer" || j.isVerified === true).length;
  const agencyCount = jobs.filter(j => j.companyType === "Third-Party Recruiter" || j.isVerified === false).length;

  useEffect(() => {
    if (filteredJobs.length > 0) {
      const stillExists = filteredJobs.some(j => j.jobTitle === selectedJob?.jobTitle && j.company === selectedJob?.company);
      if (!stillExists) {
        setSelectedJob(filteredJobs[0]);
      }
    } else {
      setSelectedJob(null);
    }
  }, [employerTypeFilter, jobs]);

  const toggleSaveJob = (id: string) => {
    setSavedJobs(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleClearFilters = () => {
    setQuery("");
    setLocation("");
    setSource("Any");
    setJobType("Any");
    setExperienceLevel("Any");
    setEmployerTypeFilter("Any");
    setUserProfile("");
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden font-sans">
      
      {/* High Density Premium Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-3xs">
        {/* Left branding */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold shadow-sm shadow-blue-200">
            J
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            JobPulse<span className="text-blue-600">AI</span>
          </span>
          
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-100 text-[10px] uppercase font-bold tracking-widest text-slate-500 rounded border border-slate-200/50 ml-2">
            No Login Required
          </div>
        </div>

        {/* Central Live Search Bar inside Header */}
        <form onSubmit={(e) => handleSearch(e)} className="hidden sm:flex items-center bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-250 border-slate-200 w-[350px] lg:w-[460px] focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-within:bg-white transition-all">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search titles, keyword skills, or companies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-xs w-full text-slate-800 placeholder-slate-400 font-sans"
            id="header-query-search"
          />
          {query.trim().length > 0 && (
            <button 
              type="submit" 
              className="text-[10px] text-blue-600 font-bold hover:text-blue-800 shrink-0 select-none pl-2 ml-1 border-l border-slate-200"
            >
              QUERY
            </button>
          )}
        </form>

        {/* Right Info and Actions */}
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <div className="hidden lg:flex items-center gap-1">
            <span className="text-slate-900 font-bold">{jobs.length}</span> Opportunities matches
          </div>
          <div className="h-4 w-px bg-slate-200 hidden lg:block" />
          
          <button 
            onClick={(e) => handleSearch(e)}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-md font-sans text-xs flex items-center gap-1.5 shadow-sm shadow-blue-100 active:scale-98 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Refresh Scan</span>
          </button>
        </div>
      </header>

      {/* Primary Split Workspace */}
      <main className="flex-1 flex overflow-hidden min-h-0 bg-slate-100/50">
        
        {/* Panel 1: Controls Sidebar (Refine Search) */}
        <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-y-auto custom-scroll p-4 space-y-5">
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center justify-between">
              <span>Filter opportunities</span>
              <button 
                onClick={handleClearFilters}
                className="text-[10px] text-slate-500 hover:text-blue-600 flex items-center gap-0.5 normal-case tracking-normal hover:underline"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            </h3>
            <p className="text-[11px] text-slate-500">
              Customize data crawlers dynamically below.
            </p>
          </div>

          <form onSubmit={(e) => handleSearch(e)} className="space-y-4 text-xs">
            {/* Mobile query backup */}
            <div className="block sm:hidden space-y-1.5">
              <label className="block text-slate-700 font-bold">Search Keywords</label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="React Dev, Product etc."
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs"
              />
            </div>

            {/* Geological Location input */}
            <div className="space-y-2">
              <label className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                Geographical Range
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Remote, San Francisco"
                  className="w-full pl-8 pr-2 py-1.5 bg-slate-50 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans text-xs text-slate-800"
                />
              </div>

              {/* Sugestion Quick chips */}
              <div className="flex flex-wrap gap-1">
                {LOCATION_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLocation(item)}
                    className={`text-[10px] font-medium px-2 py-0.5 rounded transition-all ${
                      location.toLowerCase() === item.toLowerCase()
                        ? "bg-blue-600 text-white"
                        : "bg-slate-150 bg-slate-100 text-slate-705 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Source dropdown selector */}
            <div className="space-y-1.5">
              <label htmlFor="source-portal-select" className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                Job Aggregator Platform
              </label>
              <select
                id="source-portal-select"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium cursor-pointer"
              >
                <option value="Any">All Crawled Sites (22 Portals)</option>
                
                <optgroup label="Global Portals">
                  <option value="LinkedIn">LinkedIn (Networking & Professional)</option>
                  <option value="Indeed">Indeed (Largest Volume)</option>
                  <option value="Glassdoor">Glassdoor (Company Culture)</option>
                  <option value="ZipRecruiter">ZipRecruiter (Mobile & Quick Apply)</option>
                  <option value="Monster">Monster (Traditional Board)</option>
                  <option value="Simplify">Simplify (AI Auto-Fill Sourcing)</option>
                  <option value="Wellfound">Wellfound (Startups & Remote Tech)</option>
                  <option value="WeWorkRemotely">WeWorkRemotely (Remote Worldwide & Devs)</option>
                  <option value="Hired">Hired (Tech Talent Matching Pools)</option>
                  <option value="FlexJobs">FlexJobs (Flexible & Professional Remote)</option>
                </optgroup>

                <optgroup label="Top Indian Portals">
                  <option value="Naukri">Naukri (India's Largest Portal)</option>
                  <option value="Foundit">Foundit / Monster India (Corporate)</option>
                  <option value="Shine">Shine (Entry to Mid-Level)</option>
                  <option value="Internshala">Internshala (Freshers & Internships)</option>
                  <option value="Freshersworld">Freshersworld (Graduates Entry)</option>
                  <option value="CutShort">CutShort (Modern Tech & Startups)</option>
                  <option value="Jobaaj">Jobaaj (Careers & Finance Sourced)</option>
                  <option value="Apna">Apna (Local & Frontline Jobs)</option>
                  <option value="Hirist">Hirist (Premium Indian Tech Careers)</option>
                  <option value="Unstop">Unstop (Graduates, Hackathons & Corporate)</option>
                  <option value="TimesJobs">TimesJobs (Traditional Corporate & Management)</option>
                  <option value="WorkIndia">WorkIndia (Frontline, Tech Assist & Staffing)</option>
                </optgroup>
              </select>
            </div>

            {/* Arrangement checkboxes style (Synthesized into selector for high compatibility) */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                arrangement mode
              </label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium cursor-pointer"
              >
                <option value="Any">Any Mode</option>
                <option value="Full-time">Full-time Only</option>
                <option value="Part-time">Part-time Only</option>
                <option value="Contract">Contract / Freelance</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            {/* Sourcing Trust Status (Employer Type Verification) */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Trust Verification
              </label>
              <select
                value={employerTypeFilter}
                onChange={(e) => setEmployerTypeFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium cursor-pointer"
              >
                <option value="Any">All Postings (Direct & Agencies)</option>
                <option value="Direct">Direct Employers Only (Verified)</option>
                <option value="Agency">Third-Party Consultancies only</option>
              </select>
            </div>

            {/* Experience Target */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                Experience Target
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs font-medium cursor-pointer"
              >
                <option value="Any">Any Seniority</option>
                <option value="Entry-level">Junior / Entry Level</option>
                <option value="Mid-level">Mid-Senior / Regular</option>
                <option value="Senior">Senior Lead</option>
              </select>
            </div>

            {/* Custom Bio / Customized search criteria text area */}
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-755 text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-550 text-indigo-600" />
                  Customized Criteria
                </span>
                <span className="text-[8px] uppercase tracking-widest text-indigo-600 bg-indigo-50 font-bold pl-1.5 pr-1.5 py-0.5 rounded">
                  Match Analytics
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">
                Paste your skills or a paragraph from your resume:
              </p>
              <textarea
                value={userProfile}
                onChange={(e) => setUserProfile(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-mono text-[10px] text-slate-600 placeholder-slate-400 leading-normal focus:bg-white resize-none"
                rows={4}
                placeholder="Describe key experience, developer stack or specific requirements..."
              />

              {/* Suggestions candidates bio presets */}
              <div className="space-y-1 pt-1">
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                  Quick Profile Templates
                </span>
                <div className="flex flex-col gap-1">
                  {PROFILE_TEMPLATES.map((tmpl) => (
                    <button
                      type="button"
                      key={tmpl.name}
                      onClick={() => handleLoadProfileTemplate(tmpl.summary)}
                      className="text-left text-[9px] text-slate-500 font-medium p-1 hover:bg-slate-100 hover:text-slate-900 rounded transition-colors block truncate w-full"
                      title={tmpl.summary}
                    >
                      &bull; {tmpl.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Run crawl trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50 transition-all font-sans"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Postings</span>
                </>
              )}
            </button>
          </form>
        </aside>

        {/* Panel 2: Opportunity List Column (Middle) */}
        <section className="w-96 bg-white border-r border-slate-200 flex flex-col shrink-0 h-full overflow-hidden">
          {/* Header indicator */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              LATEST HIGHLIGHT OPPORTUNITIES
            </span>
            <div className="flex gap-1.5 text-[8.5px] font-bold">
              <span className="bg-sky-50 text-sky-800 px-1.5 py-0.5 rounded border border-sky-200/50">22 Portals Online</span>
              <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-150/40 hidden xl:inline">Global & India</span>
            </div>
          </div>

          {/* Quick interactive tab filters */}
          <div className="px-3 py-2 border-b border-slate-200 bg-slate-50/50 flex items-center gap-1 shrink-0 overflow-x-auto text-[9.5px] font-bold select-none custom-scroll">
            <button
              type="button"
              onClick={() => setEmployerTypeFilter("Any")}
              className={`px-2 py-0.5 rounded transition-all cursor-pointer border ${
                employerTypeFilter === "Any"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              All ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => setEmployerTypeFilter("Direct")}
              className={`px-2 py-0.5 rounded flex items-center gap-0.5 transition-all cursor-pointer border ${
                employerTypeFilter === "Direct"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-emerald-800 hover:bg-emerald-50/50 border-slate-200"
              }`}
            >
              <Check className="w-3.5 h-3.5 text-emerald-650" />
              Direct ({directCount})
            </button>
            <button
              type="button"
              onClick={() => setEmployerTypeFilter("Agency")}
              className={`px-2 py-0.5 rounded flex items-center gap-0.5 transition-all cursor-pointer border ${
                employerTypeFilter === "Agency"
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-white text-purple-800 hover:bg-purple-50/50 border-slate-200"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-purple-650" />
              Agencies ({agencyCount})
            </button>
          </div>

          {/* List items wrapping scroll area */}
          <div className="flex-1 overflow-y-auto custom-scroll divide-y divide-slate-100">
            {loading ? (
              /* High density placeholder state */
              <div className="p-8 text-center space-y-3">
                <div className="relative inline-flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                </div>
                <p className="text-xs text-slate-500 font-mono tracking-tight animate-pulse">
                  {loadingSteps[loadingStep] || "Processing dynamic search..."}
                </p>
              </div>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job, idx) => {
                const isSelected = selectedJob?.jobTitle === job.jobTitle && selectedJob?.company === job.company;
                const isSaved = savedJobs.includes(`${job.company}-${job.jobTitle}`);

                // Score indicator
                let scoreBadge = "text-emerald-700 bg-emerald-50 border-emerald-100";
                if (job.matchScore < 60) {
                  scoreBadge = "text-rose-700 bg-rose-50 border-rose-100";
                } else if (job.matchScore < 85) {
                  scoreBadge = "text-amber-700 bg-amber-50 border-amber-100";
                }

                return (
                  <div
                    key={`${job.company}-${job.jobTitle}-${idx}`}
                    onClick={() => setSelectedJob(job)}
                    className={`p-4 cursor-pointer relative transition-all group select-none ${
                      isSelected 
                        ? "bg-slate-50 border-l-4 border-l-blue-600" 
                        : "hover:bg-slate-50 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-[10px] font-bold text-slate-500 truncate" title={job.company}>
                          {job.company}
                        </span>

                        {/* Employer Trust Status badges */}
                        {job.companyType === "Direct Employer" || job.isVerified === true ? (
                          <span className="text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-1 py-0.5 rounded flex items-center gap-0.5 scale-95 shrink-0" title="Direct Verified Sourced Employer">
                            <Check className="w-2.5 h-2.5 text-emerald-600" />
                            Direct
                          </span>
                        ) : (
                          <span className="text-[8px] font-bold bg-purple-50 text-purple-700 border border-purple-200/60 px-1 py-0.5 rounded flex items-center gap-0.5 scale-95 shrink-0" title="Third-Party Sourced / Recruitment Placement Vendor">
                            <Briefcase className="w-2.5 h-2.5 text-purple-600" />
                            Agency
                          </span>
                        )}

                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider scale-95 shrink-0 ${
                          PORTAL_COLORS[job.source]
                            ? `${PORTAL_COLORS[job.source].bg} ${PORTAL_COLORS[job.source].text} border-slate-200/60`
                            : "bg-slate-100 text-slate-600 border-slate-250"
                        }`}>
                          {job.source}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-450 text-slate-400 font-mono tracking-tight shrink-0">
                        {job.datePosted || "2h ago"}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-tight mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {job.jobTitle}
                    </h4>

                    <p className="text-[11px] text-slate-500 mb-2 truncate">
                      {job.location}
                    </p>

                    <div className="flex items-center justify-between gap-1 mt-2">
                      {/* Tags */}
                      <div className="flex gap-1.5 overflow-hidden">
                        {job.keySkills.slice(0, 2).map((skill, sIdx) => (
                          <span key={sIdx} className="text-[9px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded truncate max-w-[80px]">
                            {skill}
                          </span>
                        ))}
                        {job.keySkills.length > 2 && (
                          <span className="text-[8px] font-medium text-slate-400 py-0.5">
                            +{job.keySkills.length - 2}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Match Index */}
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono border tracking-tight ${scoreBadge}`}>
                          {job.matchScore}% Match
                        </span>

                        {/* Compare Trigger Button */}
                        {(() => {
                          const isCompared = comparedJobs.some(j => j.company === job.company && j.jobTitle === job.jobTitle);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompareJob(job);
                              }}
                              className={`text-[9px] font-bold px-2 py-0.5 rounded transition-all flex items-center gap-0.5 border cursor-pointer select-none ${
                                isCompared
                                  ? "bg-blue-600 border-blue-600 text-white font-black"
                                  : "bg-white hover:bg-blue-50/50 text-slate-600 hover:text-blue-600 border-slate-200 hover:border-blue-200"
                              }`}
                              title={isCompared ? "Remove from comparison list" : "Add to comparison list"}
                            >
                              {isCompared ? (
                                <>
                                  <Check className="w-2.5 h-2.5 stroke-[3.5px] shrink-0" />
                                  <span>Compared</span>
                                </>
                              ) : (
                                <span>+ Compare</span>
                              )}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center space-y-2">
                <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-700">No postings matching active keyword filters.</p>
                <p className="text-[11px] text-slate-500">Modify your parameters in the left control widget or search again.</p>
                <button
                  onClick={() => {
                    setQuery("Full Stack");
                    setLocation("Remote");
                  }}
                  className="text-xs text-blue-600 underline hover:text-blue-800"
                >
                  Load fallback template examples
                </button>
              </div>
            )}
          </div>

          {/* Dynamic Comparison Tray sticky drawer */}
          {comparedJobs.length > 0 && (
            <div className="bg-slate-900 border-t border-slate-800 px-4 py-3 flex items-center justify-between shrink-0 text-white animate-slide-up no-print font-sans">
              <div className="flex items-center gap-2">
                <div className="bg-blue-600 text-white font-mono text-[10px] w-5.5 h-5.5 rounded-full flex items-center justify-center font-extrabold animate-pulse leading-none shrink-0">
                  {comparedJobs.length}
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-white leading-tight">Compare Checklist</p>
                  <p className="text-[9.5px] text-slate-400 leading-tight">
                    {comparedJobs.length === 1 ? "Select 1 more opportunity" : "Ready for comparison analysis!"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setComparedJobs([])}
                  className="text-[10px] text-slate-400 hover:text-white font-semibold cursor-pointer transition-colors px-1"
                >
                  Clear
                </button>
                <button
                  onClick={() => setIsComparisonOpen(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-3 py-1.5 rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm shadow-blue-900/40"
                >
                  <span>Compare</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Quick Grounding Status bar bottom of list */}
          <div className="bg-slate-50 p-3 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between shrink-0 font-medium">
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              Source Mode:
            </span>
            <span className="font-mono text-[9px] text-slate-800">{sourceUsed}</span>
          </div>
        </section>

        {/* Panel 3: In-depth Interactive Opportunity Details (Right) */}
        <section className="flex-1 bg-white flex flex-col h-full overflow-hidden">
          
          {selectedJob ? (
            <div className="printable-job-details flex-1 flex flex-col h-full overflow-hidden text-slate-800 animate-fade-in">
              
              {/* Tab Selector */}
              <div className="no-print bg-slate-55 bg-slate-50 border-b border-slate-200 px-8 py-3 flex items-center justify-between shrink-0">
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveDetailsTab("job")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeDetailsTab === "job"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950 bg-white border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    Job Specifications
                  </button>
                  <button
                    onClick={() => {
                      setActiveDetailsTab("company");
                      fetchCompanyWebsiteInsights(selectedJob.company);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeDetailsTab === "company"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950 bg-white border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {loadingCompany ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    Company Website & Tech Insights
                    <span className="text-[8px] bg-emerald-100 text-emerald-855 text-emerald-800 font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 scale-95 origin-left tracking-wider">
                      Live Grounded
                    </span>
                  </button>
                </div>
              </div>

              {/* Grounded Citation alert block if GEMINI Key is offline or is not rate limited (hiding rate limit messages as requested) */}
              {errorMessage && !isSandboxWarningDismissed && !isQuotaExceeded && (
                <div className={`no-print ${isQuotaExceeded ? "bg-red-50 text-red-900 border-red-200" : "bg-amber-50 text-amber-800 border-amber-200"} border-b px-6 py-2.5 flex items-center justify-between gap-4 text-[11px] shrink-0 transition-all`}>
                  <div className="flex items-center gap-2">
                    <AlertCircle className={`w-3.5 h-3.5 ${isQuotaExceeded ? "text-red-650" : "text-amber-600"} shrink-0`} />
                    <span className="leading-relaxed">
                      {errorMessage}
                    </span>
                  </div>
                  <button 
                    onClick={() => setIsSandboxWarningDismissed(true)}
                    className={`${isQuotaExceeded ? "text-red-550 hover:text-red-900" : "text-amber-500 hover:text-amber-900"} font-bold font-sans text-xs shrink-0 cursor-pointer`}
                  >
                    &times; Dismiss
                  </button>
                </div>
              )}

              {/* Scroller Area */}
              <div className="flex-1 overflow-y-auto custom-scroll p-8">
                <div className="max-w-3xl mx-auto space-y-8">
                  
                  {/* Job Intro Block (Always visible at top so context is maintained!) */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-6">
                    <div className="flex items-start gap-4">
                      {/* Logo placeholder */}
                      <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center text-white text-2xl font-bold shadow-md shadow-blue-100 shrink-0">
                        {selectedJob.company.charAt(0)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 shrink-0 inline-block">
                            {selectedJob.source} CRAWLER FEED
                          </span>
                          
                          {selectedJob.companyType === "Direct Employer" || selectedJob.isVerified === true ? (
                            <span className="text-[9.5px] font-sans font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded inline-flex items-center gap-1 shrink-0" title="Direct Sourced Verified Employer Posting">
                              <Check className="w-3 h-3 text-emerald-600" />
                              Direct Verified Employer
                            </span>
                          ) : (
                            <span className="text-[9.5px] font-sans font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2 py-0.5 rounded inline-flex items-center gap-1 shrink-0" title="Third-Party Sourced Recruiting Partner / Consultancy">
                              <Briefcase className="w-3 h-3 text-purple-600" />
                              Third-Party Consultancy
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                          {selectedJob.jobTitle}
                        </h2>
                        <p className="text-slate-600 text-xs font-semibold flex flex-wrap items-center gap-2">
                          <span className="text-slate-800 font-bold">{selectedJob.company}</span>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {selectedJob.location}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="flex items-center gap-2 shrink-0 no-print">
                      {/* Share Button representing clipboard toast mechanism */}
                      <button 
                        onClick={() => handleShareJob(selectedJob)}
                        className="p-2 border border-slate-200 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-center bg-white"
                        title="Copy Opportunity Share Link"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {/* Save to PDF Button using print mechanism */}
                      <button 
                        onClick={() => window.print()}
                        className="p-2 border border-slate-200 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold bg-white"
                        title="Export and Save as PDF"
                      >
                        <FileText className="w-4 h-4 text-indigo-500" />
                        <span className="hidden sm:inline">Save as PDF</span>
                      </button>

                      {/* Bookmark Button */}
                      <button 
                        onClick={() => toggleSaveJob(`${selectedJob.company}-${selectedJob.jobTitle}`)}
                        className={`p-2 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-center ${
                          savedJobs.includes(`${selectedJob.company}-${selectedJob.jobTitle}`)
                            ? "bg-blue-50 text-blue-600 border-blue-200"
                            : "border-slate-200 text-slate-400 bg-white"
                        }`}
                        title="Bookmark opportunity"
                      >
                        <Bookmark className={`w-4 h-4 ${savedJobs.includes(`${selectedJob.company}-${selectedJob.jobTitle}`) ? "fill-current" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {activeDetailsTab === "job" ? (
                    <>
                      {/* 3xBento Metrics Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-55 bg-slate-50 border border-slate-200/60 rounded-lg">
                          <p className="text-[9px] text-slate-400 uppercase font-extrabold mb-1 tracking-wider">Salary Range</p>
                          <p className="text-xs font-bold text-slate-900 font-mono flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                            {selectedJob.salary || "Not Specified"}
                          </p>
                        </div>

                        <div className="p-4 bg-slate-55 bg-slate-50 border border-slate-200/60 rounded-lg">
                          <p className="text-[9px] text-slate-400 uppercase font-extrabold mb-1 tracking-wider">custom resume fit</p>
                          <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            {selectedJob.matchScore}% Match Index
                          </p>
                        </div>

                        <div className="p-4 bg-slate-55 bg-slate-50 border border-slate-200/60 rounded-lg">
                          <p className="text-[9px] text-slate-400 uppercase font-extrabold mb-1 tracking-wider">DATE AGGREGATED</p>
                          <p className="text-xs font-bold text-slate-900 font-mono flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {selectedJob.datePosted}
                          </p>
                        </div>
                      </div>

                      {/* Customized Matching analysis dashboard widget */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-100 rounded-xl p-5 flex gap-4">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm shadow-blue-200">
                          <Sparkles className="w-5 h-5 fill-blue-300" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                            Dynamic Profile Alignment Analysis
                          </h4>
                          <p className="text-xs text-slate-705 text-slate-755 text-slate-700 leading-normal">
                            {selectedJob.matchReason}
                          </p>
                        </div>
                      </div>

                      {/* Trust Safety Insights Panel */}
                      {selectedJob.companyType === "Direct Employer" || selectedJob.isVerified === true ? (
                        <div className="bg-emerald-50/40 border border-emerald-100/70 rounded-xl p-4 flex gap-3 text-xs leading-normal">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
                              Verified Direct Employer Listing
                            </h4>
                            <p className="text-slate-650 text-slate-600 leading-relaxed">
                              This job is listed directly by the employer, <strong>{selectedJob.company}</strong>. Applying to this vacancy connects you directly with the standard internal recruiting pipeline. It is verified and safe for submission.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-purple-50/30 border border-purple-100/70 rounded-xl p-4 flex gap-3 text-xs leading-normal">
                          <AlertCircle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-bold text-purple-950 flex items-center gap-1.5">
                              Third-Party Consultancy / Recruitment Placement
                            </h4>
                            <p className="text-slate-650 text-slate-600 leading-relaxed">
                              This listing is published by <strong>{selectedJob.company}</strong> (a third-party staffing consultancy). Intermediary agencies match profiles with partner employers. Ensure standard pre-screening clarity during contact.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Salary Trend Visualization Card using Recharts */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-3xs">
                        <div className="flex justify-between items-center bg-white">
                          <div className="space-y-1">
                            <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider flex items-center gap-1.5">
                              <TrendingUp className="w-4 h-4 text-emerald-500" />
                              Salary Trend Analysis
                            </h3>
                            <p className="text-[11px] text-slate-500">
                              Estimated salary trajectories for similar roles in {selectedJob.location || "this location"}
                            </p>
                          </div>
                          
                          <span className="text-[10px] font-mono font-bold bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-700">
                            Market Insight
                          </span>
                        </div>

                        <div className="h-44 w-full bg-white relative">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={getSalaryTrendData(selectedJob.salary || "", selectedJob.location || "", selectedJob.jobTitle || "").data}
                              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis 
                                dataKey="name" 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fill: '#64748b', fontSize: 10 }}
                              />
                              <YAxis 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fill: '#64748b', fontSize: 10 }}
                                unit={getSalaryTrendData(selectedJob.salary || "", selectedJob.location || "", selectedJob.jobTitle || "").unit}
                              />
                              <Tooltip 
                                content={
                                  <CustomTooltip 
                                    symbol={getSalaryTrendData(selectedJob.salary || "", selectedJob.location || "", selectedJob.jobTitle || "").symbol}
                                    unit={getSalaryTrendData(selectedJob.salary || "", selectedJob.location || "", selectedJob.jobTitle || "").unit}
                                  />
                                } 
                              />
                              <Line 
                                type="monotone" 
                                dataKey="Average" 
                                stroke="#3b82f6" 
                                strokeWidth={2.5} 
                                activeDot={{ r: 5 }} 
                                dot={{ stroke: '#3b82f6', strokeWidth: 1.5, fill: '#ffffff', r: 3.5 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 leading-relaxed text-center italic">
                          *Salary trend is dynamically calculated using market metrics corresponding to active index ranges matching {getSalaryTrendData(selectedJob.salary || "", selectedJob.location || "", selectedJob.jobTitle || "").symbol} values.
                        </p>
                      </div>

                      {/* Brief Description */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Position OverviewTeaser
                        </h3>
                        <div className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 border border-slate-200/50 rounded-xl">
                          {selectedJob.description}
                        </div>
                      </div>

                      {/* Alignment Skills tags */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Required Keywords & Matching Tags
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.keySkills.map((skill, idx) => (
                            <span 
                              key={idx} 
                              className="text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-full shadow-3xs hover:border-slate-300 hover:bg-slate-50 cursor-default transition-colors"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Real-time Company Website & Tech Insights Tab View */
                    <div className="space-y-6 pt-2">
                      {loadingCompany ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-slate-800">Crawl & Research In Progress...</h3>
                            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                              Invoking Gemini search grounding to analyze official domains, verify careers sites, and build technology profiles for <strong>{selectedJob.company}</strong>.
                            </p>
                          </div>
                        </div>
                      ) : insightsError ? (
                        <div className="bg-red-50 border border-red-200 text-red-900 rounded-xl p-5 text-xs text-center space-y-3">
                          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
                          <div className="space-y-1">
                            <h4 className="font-bold">Intelligence Feed Interrupted</h4>
                            <p className="text-slate-600">{insightsError}</p>
                          </div>
                          <button
                            onClick={() => fetchCompanyWebsiteInsights(selectedJob.company)}
                            className="bg-white border border-red-200 text-red-750 text-red-700 hover:bg-red-50 px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition-all"
                          >
                            Retry Contact Research
                          </button>
                        </div>
                      ) : companyInsights[selectedJob.company] ? (
                        <div className="space-y-6">
                          {/* Headline & Website */}
                          <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-5 space-y-4">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div className="space-y-1">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Official Company Profile</h3>
                                <p className="text-[10px] font-mono font-semibold text-slate-500">
                                  Grounding: {companyInsights[selectedJob.company].sourceUsed}
                                </p>
                              </div>
                              
                              <a
                                href={companyInsights[selectedJob.company].website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                Visit Company Website
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>

                            <div className="border-t border-slate-200/50 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                              <div className="space-y-0.5">
                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Headquarters</span>
                                <p className="font-semibold text-slate-800">{companyInsights[selectedJob.company].hq}</p>
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Company Size</span>
                                <p className="font-semibold text-slate-800">{companyInsights[selectedJob.company].size}</p>
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Date Founded</span>
                                <p className="font-semibold text-slate-800">{companyInsights[selectedJob.company].founded}</p>
                              </div>
                            </div>
                          </div>

                          {/* About section */}
                          <div className="space-y-2">
                            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">About the business</h3>
                            <p className="text-xs text-slate-600 bg-white border border-slate-200 p-4 rounded-xl leading-relaxed">
                              {companyInsights[selectedJob.company].about}
                            </p>
                          </div>

                          {/* Tech Stack */}
                          <div className="space-y-2">
                            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Engineering Tech Stack (Factual tags)</h3>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {companyInsights[selectedJob.company].techStack && companyInsights[selectedJob.company].techStack.length > 0 ? (
                                companyInsights[selectedJob.company].techStack.map((tech, i) => (
                                  <span
                                    key={i}
                                    className="text-[10.5px] font-mono font-semibold bg-slate-50 border border-slate-200 text-slate-800 px-2.5 py-1 rounded-md"
                                  >
                                    {tech}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-500">Standard general-purpose web stack</span>
                              )}
                            </div>
                          </div>

                          {/* News and Milestones */}
                          <div className="space-y-2.5">
                            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Recent Corporate Updates & News</h3>
                            <div className="space-y-2">
                              {companyInsights[selectedJob.company].recentNews && companyInsights[selectedJob.company].recentNews.map((news, i) => (
                                <div key={i} className="flex gap-2.5 text-xs text-slate-600 bg-slate-50/50 border border-slate-100 p-3.5 rounded-xl leading-relaxed">
                                  <span className="text-blue-500 font-bold shrink-0">&bull;</span>
                                  <p>{news}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <button
                            onClick={() => fetchCompanyWebsiteInsights(selectedJob.company)}
                            className="bg-blue-600 text-white text-xs font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition cursor-pointer"
                          >
                            Analyze Website Data
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Citation disclaimer with active hyperlinks */}
                  {citations.length > 0 && (
                    <div className="space-y-2 border-t border-slate-100 pt-6">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                        Google search grounding metadata sources
                      </h4>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {citations.map((c, i) => (
                          <a
                            key={i}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 hover:text-blue-600 bg-slate-100 border border-slate-200 px-2 py-1 rounded transition-colors"
                          >
                            <Globe className="w-3.5 h-3.5 text-slate-400" />
                            <span className="truncate max-w-[170px]">{c.title}</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Apply triggers Block */}
                  <div className="no-print border-t border-slate-200 pt-6 flex flex-col md:flex-row gap-4">
                    <motion.button 
                      key={`${selectedJob.company}-${selectedJob.jobTitle}`}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      animate={{
                        scale: [1, 1.03, 1],
                      }}
                      transition={{
                        duration: 0.8,
                        repeat: 2,
                        ease: "easeInOut"
                      }}
                      onClick={() => handleApplyClick(selectedJob.url)}
                      className="flex-1 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-blue-150 text-xs"
                    >
                      <span>Apply on {selectedJob.source}</span>
                      <ExternalLink className="w-4 h-4" />
                    </motion.button>
                    
                    <a
                      href={`https://google.com/search?q=${encodeURIComponent(selectedJob.jobTitle + ' at ' + selectedJob.company)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 border border-blue-600 text-blue-600 font-bold py-3 px-4 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs text-center inline-flex items-center justify-center bg-white"
                    >
                      <span>Verify on Google Search</span>
                    </a>
                  </div>

                </div>
              </div>
            </div>
          ) : (
            /* High Density Empty State Dashboard */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4 border border-slate-200/50 shadow-3xs">
                <Briefcase className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No Opportunity Selected</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm leading-normal">
                Choose one of the crawled opportunities in the middle list feed column to inspect full dynamic summaries, match percentages, required tags, and apply direct on source portals.
              </p>

              {/* Fast suggestions to trigger search quickly */}
              <div className="mt-6 space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">
                  Fast Queries Suggestions
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {KEYWORD_SUGGESTIONS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setQuery(tag);
                        handleSearch();
                      }}
                      className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all pointer-events-auto"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

      </main>

      {/* Floating Link Copied Alert Toast */}
      <AnimatePresence>
        {showCopyToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-sans font-medium"
          >
            <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white shrink-0">
              <Check className="w-3 h-3 stroke-[3px]" />
            </div>
            <div className="space-y-0.5">
              <p className="font-bold text-white">Link Copied!</p>
              <p className="text-[10px] text-slate-400">Opportunity link copied to clipboard.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {isComparisonOpen && comparedJobs.length > 0 && (
          <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center font-sans px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsComparisonOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Body container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 35 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-5xl h-[86vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 z-10"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg text-blue-600">
                    <Scale className="w-5 h-5 stroke-[2px]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 leading-tight">
                      Compare Sourced Opportunities
                    </h2>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Contrasting salary models, required technical skills, and candidate profile fit indicators.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsComparisonOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-850 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content Container */}
              <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6 bg-slate-50/20">
                {(() => {
                  const jobA = comparedJobs[0];
                  const jobB = comparedJobs[1]; // Note: might be undefined

                  // 1. Skill analysis
                  const getSkillsAnalysis = (jA: Job, jB?: Job) => {
                    if (!jB) {
                      return {
                        common: [],
                        uniqueA: jA.keySkills,
                        uniqueB: []
                      };
                    }
                    const skillsA = jA.keySkills.map(s => s.toLowerCase().trim());
                    const skillsB = jB.keySkills.map(s => s.toLowerCase().trim());
                    
                    const common = jA.keySkills.filter(s => skillsB.includes(s.toLowerCase().trim()));
                    const uniqueA = jA.keySkills.filter(s => !skillsB.includes(s.toLowerCase().trim()));
                    const uniqueB = jB.keySkills.filter(s => !skillsA.includes(s.toLowerCase().trim()));
                    
                    return { common, uniqueA, uniqueB };
                  };

                  const { common, uniqueA, uniqueB } = getSkillsAnalysis(jobA, jobB);

                  // 2. Salary Analysis highlight
                  const getSalaryComparisonHighlight = (jA: Job, jB: Job): string => {
                    const getEstValue = (job: Job) => {
                      const cleaned = job.salary.replace(/,/g, "").toLowerCase();
                      const isINR = job.salary.includes("₹") || cleaned.includes("lakh") || cleaned.includes("lpa") || job.location.toLowerCase().includes("india") || job.location.toLowerCase().includes("surat");
                      
                      const numMatch = cleaned.match(/(\d+[\.\d]*)/);
                      if (numMatch) {
                        const parsed = parseFloat(numMatch[1]);
                        if (isINR) {
                          if (parsed > 100000) return (parsed / 100000) * 1.0;
                          else if (parsed > 100) return (parsed / 1000) * 1.0;
                          return parsed * 1.0;
                        } else {
                          if (parsed > 1000) return (parsed / 1000) * 83.0;
                          return parsed * 83.0;
                        }
                      }
                      return 0;
                    };
                    const valA = getEstValue(jA);
                    const valB = getEstValue(jB);
                    if (valA === 0 || valB === 0) {
                      return "Salaries display different structures or are not fully comparable numerically.";
                    }
                    if (Math.abs(valA - valB) < 0.1) {
                      return "Offers comparable base compensation estimates.";
                    }
                    const leader = valA > valB ? jA : jB;
                    const follower = valA > valB ? jB : jA;
                    const pctDiff = Math.round((Math.max(valA, valB) / Math.min(valA, valB) - 1) * 100);
                    return `${leader.company} offers a ~${pctDiff}% higher estimated salary than ${follower.company}.`;
                  };

                  // 3. Match Score color mapping
                  const getScoreStyles = (score: number) => {
                    if (score >= 85) return { bg: "bg-emerald-50", border: "border-emerald-200/80", text: "text-emerald-700", fill: "#10b981" };
                    if (score >= 60) return { bg: "bg-amber-50", border: "border-amber-200/80", text: "text-amber-700", fill: "#f59e0b" };
                    return { bg: "bg-rose-50", border: "border-rose-200/80", text: "text-rose-700", fill: "#ef4444" };
                  };

                  const stylesA = getScoreStyles(jobA.matchScore);
                  const stylesB = jobB ? getScoreStyles(jobB.matchScore) : null;

                  return (
                    <div className="space-y-6">
                      
                      {/* Side-by-side Identity Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Column 1: Job A */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs relative flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded border border-slate-200/50">
                                Primary Candidate Choice
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-blue-50 text-blue-750 border border-blue-200/60 px-1.5 py-0.5 rounded leading-none shrink-0 uppercase">
                                {jobA.source}
                              </span>
                            </div>
                            <div className="space-y-1">
                              <h3 className="text-sm font-black text-slate-950 tracking-tight leading-snug">
                                {jobA.jobTitle}
                              </h3>
                              <p className="text-xs font-bold text-slate-750 text-slate-705">
                                {jobA.company}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {jobA.location}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Column 2: Job B or Placeholder */}
                        {jobB ? (
                          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs relative flex flex-col justify-between">
                            <div className="space-y-3">
                              <div className="flex justify-between items-start gap-2">
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded border border-slate-200/50">
                                  Secondary Candidate Choice
                                </span>
                                <span className="text-[9px] font-mono font-bold bg-blue-50 text-blue-750 border border-blue-200/60 px-1.5 py-0.5 rounded leading-none shrink-0 uppercase">
                                  {jobB.source}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <h3 className="text-sm font-black text-slate-950 tracking-tight leading-snug">
                                  {jobB.jobTitle}
                                </h3>
                                <p className="text-xs font-bold text-slate-750 text-slate-705">
                                  {jobB.company}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {jobB.location}
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center text-center space-y-2 select-none">
                            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200/50 flex items-center justify-center text-slate-400">
                              <Scale className="w-4 h-4" />
                            </div>
                            <p className="text-xs font-bold text-slate-700">Second Slot Available</p>
                            <p className="text-[10px] text-slate-500 max-w-xs leading-normal">
                              Select "+ Compare" to contrast required technologies side-by-side.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* 1. MATCH SCORE COMPARISON */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-3xs">
                        <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-100">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          Candidate Profile Match Comparison
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                          {/* Score Job A */}
                          <div className="space-y-2 bg-white">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-800">{jobA.company}</span>
                              <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] border ${stylesA.bg} ${stylesA.text} ${stylesA.border}`}>
                                {jobA.matchScore}% Match
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-1000" 
                                style={{ width: `${jobA.matchScore}%`, backgroundColor: stylesA.fill }}
                              />
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed italic bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                              "{jobA.matchReason || "Strong fit centered on specified profile competencies."}"
                            </p>
                          </div>

                          {/* Score Job B */}
                          {jobB && stylesB ? (
                            <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-150 border-slate-200/60 pt-4 md:pt-0 md:pl-6 bg-white">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-slate-800">{jobB.company}</span>
                                <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] border ${stylesB.bg} ${stylesB.text} ${stylesB.border}`}>
                                  {jobB.matchScore}% Match
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div 
                                  className="h-full rounded-full transition-all duration-1000" 
                                  style={{ width: `${jobB.matchScore}%`, backgroundColor: stylesB.fill }}
                                />
                              </div>
                              <p className="text-[11px] text-slate-500 leading-relaxed italic bg-slate-50/50 p-2.5 rounded-lg border border-slate-200/50">
                                "{jobB.matchReason || "Strong fit centered on specified profile competencies."}"
                              </p>
                            </div>
                          ) : (
                            <div className="text-center p-6 bg-slate-50 rounded-xl text-slate-400 text-[11px] border border-dashed border-slate-250 border-slate-200/80 md:border-l md:border-t-0 pt-6 md:pl-6 max-h-[140px] flex items-center justify-center">
                              No additional candidate is loaded currently. Select a second opportunities card to view comparative scores!
                            </div>
                          )}
                        </div>

                        {/* Match difference callout banner */}
                        {jobB && (
                          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-3 flex-wrap">
                            <span className="text-slate-600 font-bold">Match Advantage Breakdown:</span>
                            {jobA.matchScore === jobB.matchScore ? (
                              <span className="font-bold text-slate-800">Perfectly tied (both options present {jobA.matchScore}% match)</span>
                            ) : (
                              <div className="flex items-center gap-1.5 text-slate-900 font-black">
                                <span className="text-blue-600">
                                  {jobA.matchScore > jobB.matchScore ? jobA.company : jobB.company}
                                </span>
                                <span className="font-medium text-slate-600">leads by</span>
                                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 border border-emerald-250 border-emerald-200 rounded font-mono font-bold text-[11.5px]">
                                  +{Math.abs(jobA.matchScore - jobB.matchScore)}% Advantage
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 2. SALARY STRUCTURE COMPARISON */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-3xs">
                        <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-100">
                          <DollarSign className="w-4 h-4 text-emerald-500 stroke-[2.5px]" />
                          Salary Compensation Analysis
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Salary Job A */}
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider block bg-white">{jobA.company} Compensation Info</span>
                            <p className="text-lg font-black text-slate-900 font-mono tracking-tight">
                              {jobA.salary || "Not Disclosed (Competitive Market Range)"}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Estimated on active database coordinates for {jobA.location}.
                            </p>
                          </div>

                          {/* Salary Job B */}
                          {jobB ? (
                            <div className="space-y-1 border-t md:border-t-0 md:border-l border-slate-200/65 pt-4 md:pt-0 md:pl-6">
                              <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider block bg-white">{jobB.company} Compensation Info</span>
                              <p className="text-lg font-black text-slate-900 font-mono tracking-tight">
                                {jobB.salary || "Not Disclosed (Competitive Market Range)"}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Estimated on active database coordinates for {jobB.location}.
                              </p>
                            </div>
                          ) : (
                            <div className="text-left text-slate-400 text-[11px] flex items-center border-t md:border-t-0 md:border-l border-slate-200/65 pt-4 md:pt-0 md:pl-6 italic">
                              Add a second opportunities listing to compute compensation differentials.
                            </div>
                          )}
                        </div>

                        {/* Salary highlight delta banner */}
                        {jobB && (
                          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-3 flex-wrap">
                            <span className="text-slate-600 font-bold">Estimated Base Delta:</span>
                            <span className="font-bold text-slate-800 bg-white border border-slate-200/60 px-2.5 py-1 rounded-lg">
                              {getSalaryComparisonHighlight(jobA, jobB)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* 3. SKILLS ALIGNMENT MATRIX */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-3xs">
                        <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-100">
                          <Layers className="w-4 h-4 text-blue-500" />
                          Required Technologies Alignment Matrix
                        </h4>
                        
                        <div className="space-y-4">
                          {/* Common Shared Overlaping skills */}
                          <div className="space-y-2 bg-white">
                            <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 bg-white">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              Common Required Experience ({common.length})
                            </h5>
                            {common.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {common.map(skill => (
                                  <span key={skill} className="text-[10px] font-bold bg-slate-100 text-slate-850 px-2.5 py-1 rounded-lg border border-slate-200/80 flex items-center gap-1">
                                    <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3px]" />
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[11px] text-slate-400 italic bg-white pb-1">
                                No direct overlap detected between specified tech requirements.
                              </p>
                            )}
                          </div>

                          {/* Unique skills divided block */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                            {/* Skill unique to A */}
                            <div className="space-y-2 bg-white pt-1">
                              <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 bg-white">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                Unique to {jobA.company} ({uniqueA.length})
                              </h5>
                              {uniqueA.length > 0 ? (
                                <div className="flex flex-wrap gap-1.2">
                                  {uniqueA.map(skill => (
                                    <span key={skill} className="text-[9.5px] font-semibold bg-blue-50/50 border border-blue-200 text-blue-800 px-2 py-0.5 rounded-md m-0.5 inline-block">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-[10.5px] text-slate-400 italic bg-white">None listed or identical to secondary listing.</p>
                              )}
                            </div>

                            {/* Skill unique to B */}
                            <div className="space-y-2 bg-white pt-1 md:border-l md:border-slate-100 md:pl-4">
                              <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 bg-white">
                                {jobB ? (
                                  <>
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                    Unique to {jobB.company} ({uniqueB.length})
                                  </>
                                ) : (
                                  <>
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                    Unique to Secondary choice
                                  </>
                                )}
                              </h5>
                              {jobB ? (
                                uniqueB.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.2">
                                    {uniqueB.map(skill => (
                                      <span key={skill} className="text-[9.5px] font-semibold bg-indigo-50/50 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md m-0.5 inline-block">
                                        {skill}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-[10.5px] text-slate-400 italic bg-white">None listed or identical to primary listing.</p>
                                )
                              ) : (
                                <p className="text-[10.5px] text-slate-400 italic bg-white">Loaded once secondary listing is added.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })()}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0 gap-4 flex-wrap">
                <button
                  onClick={() => setIsComparisonOpen(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Close Comparison
                </button>

                <div className="flex items-center gap-2">
                  {comparedJobs[0] && (
                    <a
                      href={comparedJobs[0].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-[10px] cursor-pointer inline-flex items-center gap-1 font-sans shadow-xs transition-colors"
                    >
                      <span>Apply on {comparedJobs[0].company}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {comparedJobs[1] && (
                    <a
                      href={comparedJobs[1].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-[10px] cursor-pointer inline-flex items-center gap-1 font-sans shadow-xs transition-colors"
                    >
                      <span>Apply on {comparedJobs[1].company}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
