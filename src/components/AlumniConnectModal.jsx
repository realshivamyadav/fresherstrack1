import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Calendar,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  Copy,
  Check,
  MessageSquare,
  Award,
  Clock,
  MapPin
} from 'lucide-react';
import { generateColdReferralPitch } from '../services/geminiService';

export default function AlumniConnectModal({
  alumnus,
  isOpen,
  onClose,
  studentProfile = { name: "Prateek Yadav", branch: "CSE", cgpa: 8.64, batch: "2026" },
  isConnected = false,
  onSendRequest
}) {
  const [purpose, setPurpose] = useState("Job Referral Request");
  const [selectedSlot, setSelectedSlot] = useState("This Saturday • 5:00 PM IST");
  const [message, setMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!isOpen || !alumnus) return null;

  const purposes = [
    "Job Referral Request",
    "Resume & ATS Review",
    "Career & Prep Guidance"
  ];

  const timeSlots = [
    "This Saturday • 5:00 PM IST",
    "This Sunday • 11:30 AM IST",
    "Next Wednesday • 7:30 PM IST",
    "Async Chat / Campus Email"
  ];

  const defaultMessageTemplate = `Hi ${alumnus.name.split(" ")[0]},\n\nI'm ${studentProfile.name}, a ${studentProfile.batch} batch B.Tech ${studentProfile.branch} student (${studentProfile.cgpa} CGPA) from campus. Your journey to ${alumnus.company} (${alumnus.role}) is truly inspiring!\n\nI'm reaching out for ${purpose.toLowerCase()} as I prepare for upcoming ${alumnus.company} and Super Dream placement drives. Would love to connect for a quick 15-minute chat (${selectedSlot}) if your schedule permits.\n\nWarm regards,\n${studentProfile.name}`;

  const activeMessage = message || defaultMessageTemplate;

  const handleGenerateAiPitch = async () => {
    setIsGenerating(true);
    try {
      const generated = await generateColdReferralPitch(studentProfile, {
        company: alumnus.company,
        title: alumnus.role,
        skills: alumnus.skills || ["DSA", "System Design", "Software Engineering"]
      });
      if (generated && generated.trim()) {
        setMessage(generated.trim());
      } else {
        setMessage(defaultMessageTemplate);
      }
    } catch {
      setMessage(
        `Hi ${alumnus.name.split(" ")[0]},\n\nI am ${studentProfile.name}, a final-year ${studentProfile.branch} undergraduate (${studentProfile.cgpa} CGPA, ${studentProfile.batch} Batch) from our campus. Seeing your milestone at ${alumnus.company} in the Alumni Connect network motivated me to reach out.\n\nI have built strong foundations in ${(alumnus.skills || ["DSA", "System Design"]).slice(0, 3).join(", ")} and full-stack engineering, and I am targeting ${alumnus.company}'s upcoming hiring loop. Could you share quick insights or consider my profile for a ${purpose.toLowerCase()}?\n\nBest regards,\n${studentProfile.name}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(activeMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSendRequest({
      alumnus,
      purpose,
      slot: selectedSlot,
      note: activeMessage
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div className="p-6 bg-gradient-to-r from-[#0b1437] via-[#162760] to-[#1e1b4b] text-white relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              {!imgError && alumnus.usePhoto ? (
                <img
                  src={alumnus.usePhoto}
                  alt={alumnus.name}
                  onError={() => setImgError(true)}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/80 shadow-lg shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-xl flex items-center justify-center border-2 border-white/40 shrink-0">
                  {alumnus.initials}
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                    CTC {alumnus.ctc}
                  </span>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-blue-100 border border-white/20">
                    {alumnus.batch} • {alumnus.branch}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold mt-1 leading-tight">{alumnus.name}</h2>
                <p className="text-xs text-blue-200 flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <Briefcase className="w-3.5 h-3.5 text-amber-300" />
                  <span>{alumnus.role} at <strong>{alumnus.company}</strong></span>
                  <span>•</span>
                  <MapPin className="w-3 h-3 text-blue-300" />
                  <span>{alumnus.location}</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Alumnus Quick Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>{alumnus.responseTime}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <Award className="w-4 h-4 text-blue-600" />
              <span>{alumnus.sessionsCompleted}+ Juniors Mentored</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified Campus Alumnus</span>
            </div>
          </div>

          {/* Step 1: Purpose */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              1. Select Mentorship / Connection Goal
            </label>
            <div className="grid grid-cols-2 gap-2">
              {purposes.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPurpose(item)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left transition flex items-center justify-between ${
                    purpose === item
                      ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300'
                  }`}
                >
                  <span>{item}</span>
                  {purpose === item && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Preferred Slot */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              2. Preferred 15-Min Coffee Chat Slot
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition ${
                    selectedSlot === slot
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-800 font-bold'
                      : 'bg-gray-50/70 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Personalized Note + Gemini AI Generator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                3. Outreach Note from {studentProfile.name}
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateAiPitch}
                  disabled={isGenerating}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition disabled:opacity-60"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? "Drafting with AI..." : "AI Tailor Referral Pitch"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 text-[11px] font-semibold flex items-center gap-1 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            <textarea
              rows={5}
              value={activeMessage}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full text-xs text-slate-800 p-3.5 rounded-2xl border border-gray-300 focus:outline-none focus:border-blue-600 bg-slate-50/50 leading-relaxed"
            />
            <p className="text-[11px] text-gray-500 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
              Your verified campus profile (<strong>{studentProfile.name} • {studentProfile.branch} • {studentProfile.cgpa} CGPA</strong>) will be attached automatically.
            </p>
          </div>

          {/* Submit Footer */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition transform active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isConnected ? "Send Follow-Up Request" : "Send Alumni Connect Request"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
