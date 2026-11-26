import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Briefcase,
  MapPin,
  CheckCircle2,
  Sparkles,
  Award,
  Clock,
  MessageSquarePlus,
  ExternalLink,
  Filter,
  GraduationCap,
  CalendarCheck
} from 'lucide-react';
import StudentSuccessSpotlight from '../components/StudentSuccessSpotlight';
import { SPOTLIGHT_ACHIEVERS } from '../data/alumniAndBlogs';

export default function AlumniNetworkPage({
  connectedAlumniIds = [],
  connectionRequests = [],
  onSelectAlumnus,
  studentProfile
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [domainFilter, setDomainFilter] = useState("All");
  const [onlyReferralOpen, setOnlyReferralOpen] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const companies = ["All", "Meta", "Microsoft", "Google"];
  const domains = ["All", "Software Engineering", "Cloud & AI"];

  const filteredAlumni = useMemo(() => {
    return SPOTLIGHT_ACHIEVERS.filter((alum) => {
      if (onlyReferralOpen && !alum.openForReferral) return false;
      if (companyFilter !== "All" && alum.company !== companyFilter) return false;
      if (domainFilter !== "All" && alum.domain !== domainFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inName = alum.name.toLowerCase().includes(q);
        const inCompany = alum.company.toLowerCase().includes(q);
        const inRole = alum.role.toLowerCase().includes(q);
        const inSkills = alum.skills.some((s) => s.toLowerCase().includes(q));
        if (!inName && !inCompany && !inRole && !inSkills) return false;
      }
      return true;
    });
  }, [searchQuery, companyFilter, domainFilter, onlyReferralOpen]);

  return (
    <div className="min-h-screen bg-[#f8f9fd]">
      {/* Top Student Success Spotlight Showcase */}
      <StudentSuccessSpotlight
        connectedAlumniIds={connectedAlumniIds}
        onSelectAlumnus={onSelectAlumnus}
        showExploreBanner={false}
      />

      {/* Main Alumni Mentorship & Referral Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Active Mentorship Connections Tracker (shows when user connects) */}
        {connectionRequests.length > 0 && (
          <div className="bg-emerald-50/90 border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm animate-fadeIn">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-emerald-950">
                    {studentProfile?.name || "Prateek Yadav"}'s Active Alumni Mentorship Requests ({connectionRequests.length})
                  </h3>
                  <p className="text-xs text-emerald-700">
                    Alumni notifications are delivered via campus email & LinkedIn integration
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {connectionRequests.map((req, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-3.5 border border-emerald-200/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{req.alumnus.name} ({req.alumnus.company})</div>
                    <div className="text-emerald-700 font-semibold mt-0.5">{req.purpose}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">{req.slot}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0">
                    Sent ✓
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Directory Search & Filter Bar */}
        <div className="bg-white rounded-3xl border border-[#e7e7f1] p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                Campus Alumni Mentorship & Referral Network
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#121224] mt-1">
                Connect with Placed Seniors & Industry Mentors
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Book 1:1 mock interviews, request employee referrals, or get your resume audited by alumni from your branch.
              </p>
            </div>

            {/* Open for Referrals Toggle */}
            <button
              type="button"
              onClick={() => setOnlyReferralOpen(!onlyReferralOpen)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition self-start md:self-auto ${
                onlyReferralOpen
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                  : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${onlyReferralOpen ? 'text-emerald-600' : 'text-gray-400'}`} />
              <span>Open for Referrals Only</span>
            </button>
          </div>

          {/* Search Input + Dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search alumni by name, company (Google, Meta...), skill, or role"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:outline-none focus:border-blue-600 text-xs font-medium"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 text-xs font-semibold text-gray-700 focus:outline-none focus:border-blue-600"
              >
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Companies" : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 text-xs font-semibold text-gray-700 focus:outline-none focus:border-blue-600"
              >
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "All Domains" : d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Alumni Cards Grid */}
        {filteredAlumni.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#e7e7f1] p-12 text-center space-y-3">
            <Users className="w-10 h-10 text-blue-500 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No alumni match your current filters</h3>
            <p className="text-xs text-gray-500">Try clearing the company or referral filter to view all campus mentors.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setCompanyFilter("All");
                setDomainFilter("All");
                setOnlyReferralOpen(false);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
            >
              Reset Alumni Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlumni.map((alum) => {
              const isConnected = connectedAlumniIds.includes(alum.id);
              const imgError = failedImages[alum.id];

              return (
                <div
                  key={alum.id}
                  className="bg-white rounded-3xl border border-[#e7e7f1] p-6 hover:shadow-[0_14px_34px_rgba(39,93,245,0.1)] hover:border-blue-300 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {!imgError && alum.usePhoto ? (
                          <img
                            src={alum.usePhoto}
                            alt={alum.name}
                            onError={() => setFailedImages((prev) => ({ ...prev, [alum.id]: true }))}
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 font-black text-base flex items-center justify-center shrink-0">
                            {alum.initials}
                          </div>
                        )}

                        <div>
                          <h3 className="font-extrabold text-base text-[#121224] leading-snug">
                            {alum.name}
                          </h3>
                          <p className="text-xs font-semibold text-gray-700 mt-0.5">
                            {alum.role}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${alum.companyBadgeBg}`}>
                              {alum.company}
                            </span>
                            <span className="text-[10px] font-extrabold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md">
                              CTC {alum.ctc}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Batch & Location */}
                    <div className="flex items-center justify-between text-[11px] text-gray-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        {alum.branch} • {alum.batch}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {alum.location}
                      </span>
                    </div>

                    {/* Quote */}
                    <p className="text-xs text-gray-600 leading-relaxed italic">
                      "{alum.quote}"
                    </p>

                    {/* Expertise Skills */}
                    <div className="flex flex-wrap gap-1.5">
                      {alum.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold bg-[#f5f6fa] text-gray-700 px-2.5 py-1 rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Mentorship Offerings */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span className="flex items-center gap-1 font-medium text-emerald-700">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        {alum.responseTime}
                      </span>
                      <span className="font-semibold text-gray-700">
                        {alum.sessionsCompleted} Mentorships
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center gap-2">
                    <button
                      onClick={() => onSelectAlumnus(alum)}
                      className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                        isConnected
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                      }`}
                    >
                      {isConnected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Connected • Message</span>
                        </>
                      ) : (
                        <>
                          <MessageSquarePlus className="w-4 h-4" />
                          <span>Connect & Mentorship</span>
                        </>
                      )}
                    </button>

                    <a
                      href={alum.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-300 transition"
                      title="LinkedIn Profile"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
