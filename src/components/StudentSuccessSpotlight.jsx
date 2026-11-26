import React, { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  MessageSquarePlus,
  ExternalLink
} from 'lucide-react';
import { SPOTLIGHT_ACHIEVERS } from '../data/alumniAndBlogs';

function AlumniCard({ achiever, isConnected, onConnect }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="snap-start shrink-0 w-[265px] sm:w-[285px] bg-white rounded-2xl border border-gray-200/90 p-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.07)] hover:shadow-[0_12px_28px_rgba(0,86,156,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-center group">
      <div>
        {/* Exact Bennett Placements Framed Portrait Box */}
        <div className="w-full h-60 rounded-xl overflow-hidden bg-[#e8edf3] border border-gray-100">
          {!imgFailed && achiever.usePhoto ? (
            <img
              src={achiever.usePhoto}
              alt={achiever.name}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#00569c] to-[#0b1437] text-white font-black text-3xl">
              {achiever.initials}
            </div>
          )}
        </div>

        {/* Centered Name, CTC & Official Company Logo */}
        <div className="pt-4 pb-2 px-1 space-y-1.5">
          <h3 className="text-[17px] font-bold text-[#1f2937] leading-snug">
            {achiever.name}
          </h3>

          <div className="text-sm font-medium text-gray-800">
            CTC{" "}
            <span className="font-extrabold text-[#00569c] text-base">
              ₹ {achiever.ctc}
            </span>
          </div>

          {/* Official Company Logo from Bennett CDN */}
          <div className="h-9 flex items-center justify-center pt-1">
            {!logoFailed && achiever.companyLogoImg ? (
              <img
                src={achiever.companyLogoImg}
                alt={achiever.company}
                onError={() => setLogoFailed(true)}
                className="h-6 sm:h-7 w-auto object-contain mx-auto"
              />
            ) : (
              <span className="text-xs font-black uppercase tracking-wider text-[#00569c]">
                {achiever.company}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Direct Alumni Connect Action Bar */}
      <div className="pt-3 mt-1 border-t border-gray-100 flex items-center gap-2">
        {isConnected ? (
          <button
            onClick={() => onConnect(achiever)}
            className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Connected • Message</span>
          </button>
        ) : (
          <button
            onClick={() => onConnect(achiever)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#00569c] hover:bg-[#b31b1b] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors duration-200"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Connect with Alumni</span>
          </button>
        )}

        <a
          href={achiever.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          title={`Connect with ${achiever.name} on LinkedIn`}
          className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-[#00569c] hover:border-[#00569c] hover:bg-blue-50 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

export default function StudentSuccessSpotlight({
  connectedAlumniIds = [],
  onSelectAlumnus,
  onExploreAlumniPage,
  showExploreBanner = true
}) {
  const scrollContainerRef = useRef(null);

  const handleScroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const offset = direction === "left" ? -310 : 310;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="py-12 bg-[#f3f5f8] border-b border-[#e7e7f1] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Centered Heading: Alumni Connect */}
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-[34px] font-semibold text-[#00569c] tracking-tight">
            Alumni Connect
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-2xl mx-auto">
            Connect directly with our placed graduates at Meta, Microsoft, and Google for career guidance, resume reviews, and job referrals.
          </p>
        </div>

        {/* Carousel Wrapper with Left/Right Circular Arrow Buttons */}
        <div className="relative flex items-center">
          {/* Left Floating Arrow */}
          <button
            type="button"
            onClick={() => handleScroll("left")}
            aria-label="Previous alumni"
            className="hidden sm:flex w-10 h-10 rounded-full bg-white hover:bg-[#00569c] text-gray-700 hover:text-white shadow-md border border-gray-200 items-center justify-center transition absolute -left-4 z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Horizontal Cards Strip */}
          <div
            ref={scrollContainerRef}
            className="flex gap-5 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory scroll-smooth no-scrollbar w-full justify-start lg:justify-center"
          >
            {SPOTLIGHT_ACHIEVERS.map((achiever) => (
              <AlumniCard
                key={achiever.id}
                achiever={achiever}
                isConnected={connectedAlumniIds.includes(achiever.id)}
                onConnect={onSelectAlumnus}
              />
            ))}
          </div>

          {/* Right Floating Arrow */}
          <button
            type="button"
            onClick={() => handleScroll("right")}
            aria-label="Next alumni"
            className="hidden sm:flex w-10 h-10 rounded-full bg-white hover:bg-[#00569c] text-gray-700 hover:text-white shadow-md border border-gray-200 items-center justify-center transition absolute -right-4 z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Scroll Arrows */}
        <div className="flex sm:hidden justify-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => handleScroll("left")}
            className="w-9 h-9 rounded-full bg-white text-gray-700 shadow border border-gray-200 flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll("right")}
            className="w-9 h-9 rounded-full bg-white text-gray-700 shadow border border-gray-200 flex items-center justify-center"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Alumni Connect CTA Banner */}
        {showExploreBanner && (
          <div className="mt-8 bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00569c] text-white flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#121224]">
                  Looking for Career Guidance or a Direct Referral from Placed Seniors?
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Browse the complete Alumni Connect directory to request referrals, resume reviews, and career chats.
                </p>
              </div>
            </div>

            <button
              onClick={onExploreAlumniPage}
              className="w-full md:w-auto px-5 py-3 rounded-xl bg-[#b31b1b] hover:bg-red-800 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Open Alumni Connect Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
