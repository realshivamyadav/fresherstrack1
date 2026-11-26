import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSearch from './components/HeroSearch';
import TopRecruiters from './components/TopRecruiters';
import StudentSuccessSpotlight from './components/StudentSuccessSpotlight';
import AlumniConnectModal from './components/AlumniConnectModal';
import JobFilters from './components/JobFilters';
import JobCard from './components/JobCard';
import JobDetailModal from './components/JobDetailModal';
import AppliedDrawer from './components/AppliedDrawer';
import CampusDashboard from './components/CampusDashboard';
import PlacementCopilotChat from './components/PlacementCopilotChat';
import AiResumeAnalyzerModal from './components/AiResumeAnalyzerModal';
import AiMockInterviewModal from './components/AiMockInterviewModal';
import AlumniNetworkPage from './pages/AlumniNetworkPage';
import BlogPage from './pages/BlogPage';
import { INITIAL_JOBS } from './data/initialJobs';
import { INITIAL_BLOG_POSTS } from './data/alumniAndBlogs';
import {
  Briefcase,
  ArrowUpDown,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Clock
} from 'lucide-react';

const getTabFromLocation = () => {
  if (typeof window === 'undefined') return 'jobs';
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/blog')) return 'blog';
  if (path.startsWith('/alumni')) return 'alumni';
  if (path.startsWith('/analytics') || path.startsWith('/insights')) return 'analytics';
  return 'jobs';
};

const getPathForTab = (tab) => {
  if (tab === 'blog') return '/blog';
  if (tab === 'alumni') return '/alumni';
  if (tab === 'analytics') return '/analytics';
  return '/';
};

export default function App() {
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(["job-nk-103"]); // Default 1 applied (TCS)
  const [selectedJob, setSelectedJob] = useState(null);
  const [analyzingJob, setAnalyzingJob] = useState(null);
  const [mockInterviewJob, setMockInterviewJob] = useState(null);
  const [isAppliedDrawerOpen, setIsAppliedDrawerOpen] = useState(false);
  const [currentTab, setCurrentTabState] = useState(getTabFromLocation); // 'jobs' | 'alumni' | 'blog' | 'analytics'
  const [isTpoMode, setIsTpoMode] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const setCurrentTab = (tab) => {
    setCurrentTabState(tab);
    if (typeof window !== 'undefined') {
      const targetPath = getPathForTab(tab);
      if (window.location.pathname !== targetPath && !(tab === 'blog' && window.location.pathname.startsWith('/blog/'))) {
        window.history.pushState({ tab }, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentTabState(getTabFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Alumni Connect State
  const [connectingAlumnus, setConnectingAlumnus] = useState(null);
  const [connectedAlumniIds, setConnectedAlumniIds] = useState([]);
  const [connectionRequests, setConnectionRequests] = useState([]);

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("relevance"); // 'relevance' | 'salary-high' | 'recent'
  const [filters, setFilters] = useState({
    workModes: [],
    salaryRanges: [],
    driveTypes: [],
    departments: [],
    branches: []
  });

  const studentProfile = {
    name: "Prateek Yadav",
    branch: "CSE",
    cgpa: 8.64,
    backlogs: 0,
    batch: "2026"
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSendAlumniRequest = (payload) => {
    setConnectedAlumniIds((prev) =>
      prev.includes(payload.alumnus.id) ? prev : [...prev, payload.alumnus.id]
    );
    setConnectionRequests((prev) => [payload, ...prev]);
    showToast(`Mentorship & ${payload.purpose} sent to ${payload.alumnus.name} (${payload.alumnus.company})!`);
  };

  const handleToggleSave = (jobId) => {
    setSavedJobIds((prev) => {
      const isSaved = prev.includes(jobId);
      const updated = isSaved ? prev.filter((id) => id !== jobId) : [...prev, jobId];
      showToast(isSaved ? "Drive removed from saved list" : "Drive saved to your bookmarks");
      return updated;
    });
  };

  const handleApplyJob = (job) => {
    if (!appliedJobIds.includes(job.id)) {
      setAppliedJobIds((prev) => [...prev, job.id]);
      showToast(`Successfully applied to ${job.company} (${job.title})!`);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      workModes: [],
      salaryRanges: [],
      driveTypes: [],
      departments: [],
      branches: []
    });
    setSearchQuery("");
    setExperienceFilter("all");
    setLocationFilter("all");
  };

  // Helper to parse numerical CTC for sorting & filtering
  const getMinMaxCtc = (salaryStr) => {
    if (!salaryStr) return { min: 0, max: 0 };
    const numbers = salaryStr.match(/(\d+(\.\d+)?)/g);
    if (!numbers) return { min: 0, max: 0 };
    const parsed = numbers.map(Number);
    return {
      min: parsed[0] || 0,
      max: parsed[parsed.length - 1] || parsed[0] || 0
    };
  };

  // Filtered and Sorted Jobs
  const filteredJobs = useMemo(() => {
    return jobs
      .filter((job) => {
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const inTitle = job.title.toLowerCase().includes(query);
          const inCompany = job.company.toLowerCase().includes(query);
          const inSkills = job.skills.some((s) => s.toLowerCase().includes(query));
          const inDesc = job.description.toLowerCase().includes(query);
          if (!inTitle && !inCompany && !inSkills && !inDesc) {
            return false;
          }
        }

        if (experienceFilter !== "all") {
          if (!job.experience.toLowerCase().includes(experienceFilter.toLowerCase())) {
            return false;
          }
        }

        if (locationFilter !== "all") {
          if (!job.location.toLowerCase().includes(locationFilter.toLowerCase())) {
            return false;
          }
        }

        if (filters.workModes.length > 0 && !filters.workModes.includes(job.workMode)) {
          return false;
        }

        if (filters.driveTypes.length > 0 && !filters.driveTypes.includes(job.driveType)) {
          return false;
        }

        if (filters.departments.length > 0 && !filters.departments.includes(job.department)) {
          return false;
        }

        if (filters.branches.length > 0) {
          const matchesBranch = filters.branches.some((br) =>
            job.eligibility?.branches.some(
              (b) => b.toLowerCase().includes(br.toLowerCase()) || b.toLowerCase().includes("all")
            )
          );
          if (!matchesBranch) return false;
        }

        if (filters.salaryRanges.length > 0) {
          const { min, max } = getMinMaxCtc(job.salary);
          const matchesRange = filters.salaryRanges.some((range) => {
            if (range === "0-6 LPA") return min <= 6;
            if (range === "6-10 LPA") return max >= 6 && min <= 10;
            if (range === "10-15 LPA") return max >= 10 && min <= 15;
            if (range === "15+ LPA") return max >= 15;
            return false;
          });
          if (!matchesRange) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'salary-high') {
          const ctcA = getMinMaxCtc(a.salary).max;
          const ctcB = getMinMaxCtc(b.salary).max;
          return ctcB - ctcA;
        }
        if (sortBy === 'recent') {
          return a.postedDays.includes("Just") ? -1 : 1;
        }
        return 0;
      });
  }, [jobs, searchQuery, experienceFilter, locationFilter, filters, sortBy]);

  const appliedJobsList = useMemo(() => {
    return jobs.filter((j) => appliedJobIds.includes(j.id));
  }, [jobs, appliedJobIds]);

  const navigateToTab = (tab) => {
    setIsTpoMode(false);
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fd] text-[#121224] flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#121224] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-fadeInUp border border-slate-700 max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        savedCount={savedJobIds.length}
        appliedCount={appliedJobIds.length}
        connectedCount={connectedAlumniIds.length}
        onOpenApplied={() => setIsAppliedDrawerOpen(true)}
        isTpoMode={isTpoMode}
        setIsTpoMode={setIsTpoMode}
        studentProfile={studentProfile}
      />

      {/* Render Active View */}
      {isTpoMode || currentTab === 'analytics' ? (
        <CampusDashboard totalJobsInSystem={jobs.length} />
      ) : currentTab === 'alumni' ? (
        <AlumniNetworkPage
          connectedAlumniIds={connectedAlumniIds}
          connectionRequests={connectionRequests}
          onSelectAlumnus={(alum) => setConnectingAlumnus(alum)}
          studentProfile={studentProfile}
        />
      ) : currentTab === 'blog' ? (
        <BlogPage
          studentProfile={studentProfile}
          onConnectAuthor={(alum) => setConnectingAlumnus(alum)}
          onShowToast={showToast}
        />
      ) : (
        <main className="flex-1">
          {/* Hero Search */}
          <HeroSearch
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            experienceFilter={experienceFilter}
            setExperienceFilter={setExperienceFilter}
            locationFilter={locationFilter}
            setLocationFilter={setLocationFilter}
            onSearch={() => {
              document.getElementById('job-drives-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            totalJobsCount={jobs.length}
          />

          {/* Top Companies Carousel */}
          <div id="top-recruiters">
            <TopRecruiters
              onSelectCompany={(compName) => {
                setSearchQuery(compName);
                document.getElementById('job-drives-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </div>

          {/* Bennett-Inspired Student Success Spotlight & Connect with Alumni Section */}
          <StudentSuccessSpotlight
            connectedAlumniIds={connectedAlumniIds}
            onSelectAlumnus={(alum) => setConnectingAlumnus(alum)}
            onExploreAlumniPage={() => navigateToTab('alumni')}
            showExploreBanner={true}
          />

          {/* Core Content: Left Sidebar Filters + Center Job List */}
          <div id="job-drives-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {/* Left Sidebar Filter */}
              <div className="w-full lg:w-72 shrink-0">
                <JobFilters
                  filters={filters}
                  setFilters={setFilters}
                  onReset={handleResetFilters}
                  totalResults={filteredJobs.length}
                />
              </div>

              {/* Center Job Listings */}
              <div className="flex-1 w-full space-y-4">
                {/* Result header & Sort */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#e7e7f1]">
                  <div>
                    <h2 className="text-base font-bold text-[#121224]">
                      Showing {filteredJobs.length} {filteredJobs.length === 1 ? "Job Drive" : "Job Drives"}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Matched for {studentProfile.name} ({studentProfile.branch} • {studentProfile.batch} Batch) & Verified Corporate Drives
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                      <ArrowUpDown className="w-3.5 h-3.5" /> Sort by:
                    </span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
                    >
                      <option value="relevance">Relevance</option>
                      <option value="salary-high">Salary: High to Low</option>
                      <option value="recent">Latest / Freshly Added</option>
                    </select>
                  </div>
                </div>

                {/* Job Cards */}
                {filteredJobs.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#e7e7f1] p-12 text-center space-y-4">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                      <Briefcase className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">No drives match your filters</h3>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                        Try adjusting your search criteria or reset your filters to see all campus recruitment drives.
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <button
                        onClick={handleResetFilters}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </div>
                ) : (
                  filteredJobs.map((job, idx) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      index={idx}
                      onSelect={(j) => setSelectedJob(j)}
                      isSaved={savedJobIds.includes(job.id)}
                      onToggleSave={handleToggleSave}
                      isApplied={appliedJobIds.includes(job.id)}
                      onAiAnalyze={(j) => setAnalyzingJob(j)}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Latest Campus Placement Blogs Teaser Section */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-3xl border border-[#e7e7f1] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <BookOpen className="w-3.5 h-3.5" />
                    Campus Career Blog
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#121224] mt-1.5">
                    Latest Interview Experiences & Prep Playbooks
                  </h2>
                </div>

                <button
                  onClick={() => navigateToTab('blog')}
                  className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto transition"
                >
                  <span>Read All Blog Articles</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {INITIAL_BLOG_POSTS.slice(0, 3).map((post) => (
                  <div
                    key={post.id}
                    onClick={() => navigateToTab('blog')}
                    className="p-5 rounded-2xl border border-gray-200/80 hover:border-blue-300 hover:shadow-md transition cursor-pointer flex flex-col justify-between bg-[#fafbff] group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-gray-500">
                        <span className="font-bold text-blue-600">{post.category}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {post.readTime}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#121224] group-hover:text-blue-600 transition line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 mt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-800 truncate">{post.author.name}</span>
                      <span className="text-blue-600 font-bold shrink-0">Read →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Alumni Connect & Referral Pitch Modal */}
      {connectingAlumnus && (
        <AlumniConnectModal
          alumnus={connectingAlumnus}
          isOpen={!!connectingAlumnus}
          onClose={() => setConnectingAlumnus(null)}
          studentProfile={studentProfile}
          isConnected={connectedAlumniIds.includes(connectingAlumnus.id)}
          onSendRequest={handleSendAlumniRequest}
        />
      )}

      {/* Detail Slide-over / Modal */}
      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={handleApplyJob}
          isApplied={appliedJobIds.includes(selectedJob.id)}
          studentProfile={studentProfile}
          onAiAnalyze={(j) => setAnalyzingJob(j)}
          onAiMockInterview={(j) => setMockInterviewJob(j)}
        />
      )}

      {/* AI Resume Analyzer & ATS Audit Modal */}
      {analyzingJob && (
        <AiResumeAnalyzerModal
          job={analyzingJob}
          isOpen={!!analyzingJob}
          onClose={() => setAnalyzingJob(null)}
          studentProfile={studentProfile}
        />
      )}

      {/* AI Mock Technical & HR Interview Simulator */}
      {mockInterviewJob && (
        <AiMockInterviewModal
          job={mockInterviewJob}
          isOpen={!!mockInterviewJob}
          onClose={() => setMockInterviewJob(null)}
        />
      )}

      {/* Applied Drives Drawer */}
      <AppliedDrawer
        isOpen={isAppliedDrawerOpen}
        onClose={() => setIsAppliedDrawerOpen(false)}
        appliedJobs={appliedJobsList}
        onSelectJob={(job) => {
          setIsAppliedDrawerOpen(false);
          setSelectedJob(job);
        }}
      />

      {/* 24/7 Gemini Campus AI Copilot Chat */}
      <PlacementCopilotChat activeJobs={jobs} />

      {/* Detailed Footer */}
      <footer className="bg-white border-t border-[#e7e7f1] mt-12 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-gray-900 mb-3 uppercase tracking-wider text-[11px]">Campus Placement</h4>
              <ul className="space-y-2">
                <li><button onClick={() => navigateToTab('jobs')} className="hover:text-blue-600">On-Campus Drives 2025-26</button></li>
                <li><button onClick={() => navigateToTab('alumni')} className="hover:text-blue-600">Alumni Connect Directory</button></li>
                <li><button onClick={() => navigateToTab('alumni')} className="hover:text-blue-600">Connect with Placed Alumni</button></li>
                <li><button onClick={() => navigateToTab('analytics')} className="hover:text-blue-600">Super Dream Offers (&gt;15 LPA)</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-3 uppercase tracking-wider text-[11px]">Blog & Prep Playbooks</h4>
              <ul className="space-y-2">
                <li><button onClick={() => navigateToTab('blog')} className="hover:text-blue-600">Campus Placement Blog</button></li>
                <li><button onClick={() => navigateToTab('blog')} className="hover:text-blue-600">FAANG Interview Experiences</button></li>
                <li><button onClick={() => navigateToTab('blog')} className="hover:text-blue-600">ATS Resume & LaTeX Guide</button></li>
                <li><button onClick={() => navigateToTab('blog')} className="hover:text-blue-600">DSA & System Design Roadmaps</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-3 uppercase tracking-wider text-[11px]">Alumni & Network</h4>
              <ul className="space-y-2">
                <li><button onClick={() => navigateToTab('alumni')} className="hover:text-blue-600">1:1 Alumni Coffee Chats</button></li>
                <li><button onClick={() => navigateToTab('alumni')} className="hover:text-blue-600">Employee Referral Portal</button></li>
                <li><button onClick={() => navigateToTab('jobs')} className="hover:text-blue-600">Verified Recruiter Badges</button></li>
                <li><button onClick={() => navigateToTab('analytics')} className="hover:text-blue-600">Department Placement Stats</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-3 uppercase tracking-wider text-[11px]">TPO Cell Contact</h4>
              <ul className="space-y-2">
                <li>Email: <strong>E23CSEU1770@bennett.edu.in, e23cseu1764@bennett.edu.in</strong></li>
                <li>Support: <strong>+91 63920 10084</strong></li>
                <li>Plot Nos. 8–11, TechZone II, Greater Noida – 201310, Uttar Pradesh, India</li>
                <li>Timings: Mon - Sat 9:00 AM - 6:00 PM</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-gray-800 text-sm">FreshersTrack</span>
              <span>• Official Campus Career, Alumni & Training Portal</span>
            </div>
            <span>© 2026 FreshersTrack Campus Career Portal. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
