import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Clock,
  Heart,
  Bookmark,
  Share2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  PenSquare,
  X,
  Eye,
  Calendar,
  FileText
} from 'lucide-react';
import { INITIAL_BLOG_POSTS } from '../data/alumniAndBlogs';

export default function BlogPage({
  studentProfile = { name: "Prateek Yadav", branch: "CSE", batch: "2026" },
  onShowToast
}) {
  const [posts, setPosts] = useState(INITIAL_BLOG_POSTS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activePost, setActivePost] = useState(() => {
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts[0] === 'blog' && parts[1]) {
        return INITIAL_BLOG_POSTS.find((p) => p.slug === parts[1]) || null;
      }
    }
    return null;
  });

  const handleOpenPost = (post) => {
    setActivePost(post);
    if (typeof window !== 'undefined' && post?.slug) {
      window.history.pushState({ slug: post.slug }, '', `/blog/${post.slug}`);
    }
  };

  const handleClosePost = () => {
    setActivePost(null);
    if (typeof window !== 'undefined' && window.location.pathname !== '/blog') {
      window.history.pushState({ tab: 'blog' }, '', '/blog');
    }
  };

  useEffect(() => {
    const onPopState = () => {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts[0] === 'blog' && parts[1]) {
        const match = posts.find((p) => p.slug === parts[1]);
        setActivePost(match || null);
      } else {
        setActivePost(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [posts]);
  const [likedPostIds, setLikedPostIds] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);

  // New Blog Post Form State
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Interview Preparation");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState("Campus Drive, 2026 Batch, DSA");

  const categories = [
    "All",
    "DSA & System Design",
    "Resume & ATS Tips",
    "Coding Assessments",
    "Interview Preparation"
  ];

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== "All" && post.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = post.title.toLowerCase().includes(q);
        const inExcerpt = post.excerpt.toLowerCase().includes(q);
        const inTags = post.tags.some((t) => t.toLowerCase().includes(q));
        if (!inTitle && !inExcerpt && !inTags) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, searchQuery]);

  const featuredPost = posts.find((p) => p.featured) || posts[0];

  const toggleLike = (e, postId) => {
    e.stopPropagation();
    setLikedPostIds((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
  };

  const toggleBookmark = (e, postId) => {
    e.stopPropagation();
    const isSaved = bookmarkedIds.includes(postId);
    setBookmarkedIds((prev) =>
      isSaved ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    if (onShowToast) {
      onShowToast(isSaved ? "Removed article from reading list" : "Saved article to reading list");
    }
  };

  const handlePublishPost = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const initials = studentProfile.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const created = {
      id: `blog-${Date.now()}`,
      title: newTitle.trim(),
      slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: newCategory,
      readTime: "4 min read",
      publishedAt: "Just Now",
      featured: false,
      author: {
        name: studentProfile.name,
        role: `B.Tech ${studentProfile.branch} • ${studentProfile.batch} Batch`,
        initials
      },
      excerpt: newExcerpt.trim() || newContent.trim().slice(0, 150) + "...",
      tags: newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      likes: 1,
      views: "12",
      sections: [
        {
          heading: "Key Preparation Notes & Strategy",
          body: newContent.trim()
        }
      ],
      keyTakeaways: [
        "Focus on clear fundamentals and structured problem solving during technical rounds.",
        "Practice timed coding assessments and keep your resume concise and metric-driven."
      ]
    };

    setPosts((prev) => [created, ...prev]);
    setNewTitle("");
    setNewExcerpt("");
    setNewContent("");
    setIsWriteModalOpen(false);
    if (onShowToast) {
      onShowToast(`Published article by ${studentProfile.name}!`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fd] pb-16">
      {/* Editorial Hero Header */}
      <div className="bg-gradient-to-b from-[#0b1437] via-[#132257] to-[#1b2b65] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Campus Career Guides & Preparation Playbooks</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Placement Preparation <span className="text-amber-300">Guides, Roadmaps</span> & Articles
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/85 leading-relaxed">
              Practical preparation articles covering Data Structures & Algorithms, System Design, ATS Resume optimization, Online Coding Assessments, and Technical Interview strategies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => setIsWriteModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#d91f26] to-[#f05537] hover:from-red-700 hover:to-orange-600 text-white font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition transform active:scale-95"
            >
              <PenSquare className="w-4 h-4" />
              <span>Write Placement Article</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        {/* Search & Category Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#e7e7f1] p-4 shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, DSA, resume tips..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:border-blue-600 text-xs font-medium"
            />
          </div>
        </div>

        {/* Featured Guide Card (Clean Typography Layout — No Images or Alumni Mentions) */}
        {selectedCategory === "All" && !searchQuery.trim() && featuredPost && (
          <div
            onClick={() => handleOpenPost(featuredPost)}
            className="bg-white rounded-3xl border border-[#e7e7f1] p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer group"
          >
            <div className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                    Featured Preparation Guide
                  </span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                    {featuredPost.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {featuredPost.readTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {featuredPost.publishedAt}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-[#121224] group-hover:text-blue-600 transition-colors leading-snug">
                  {featuredPost.title}
                </h2>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-4xl">
                  {featuredPost.excerpt}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {featuredPost.tags.map((tag, i) => (
                    <span key={i} className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">{featuredPost.author.name}</div>
                    <div className="text-[11px] text-gray-500">{featuredPost.author.role}</div>
                  </div>
                </div>

                <span className="text-xs font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read Full Guide <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Blog Articles Grid (Clean Text Cards without Images) */}
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#e7e7f1] p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-blue-500 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No articles match your search</h3>
            <p className="text-xs text-gray-500">Try another keyword or explore all categories.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
            >
              View All Articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => {
              const isLiked = likedPostIds.includes(post.id);
              const isBookmarked = bookmarkedIds.includes(post.id);

              return (
                <article
                  key={post.id}
                  onClick={() => handleOpenPost(post)}
                  className="bg-white rounded-3xl border border-[#e7e7f1] p-6 hover:shadow-[0_14px_32px_rgba(39,93,245,0.1)] hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-3.5">
                    {/* Top Meta Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-extrabold uppercase tracking-wide">
                        {post.category}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => toggleBookmark(e, post.id)}
                        className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 flex items-center justify-center transition border border-gray-200"
                        title="Save article"
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-500' : ''}`} />
                      </button>
                    </div>

                    {/* Reading Time & Date */}
                    <div className="flex items-center gap-3 text-[11px] text-gray-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" /> {post.readTime}
                      </span>
                      <span>•</span>
                      <span>{post.publishedAt}</span>
                    </div>

                    {/* Title & Excerpt */}
                    <h3 className="font-extrabold text-base text-[#121224] group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold bg-[#f5f6fa] text-gray-600 px-2 py-0.5 rounded"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Editorial Footer */}
                  <div className="pt-4 mt-5 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-gray-900 truncate">{post.author.name}</div>
                      <div className="text-[10px] text-gray-500 truncate">{post.author.role}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => toggleLike(e, post.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition ${
                          isLiked
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-rose-600'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{post.likes + (isLiked ? 1 : 0)}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Full Article Reader Modal (General — No Images or Alumni Callouts) */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
          onClick={handleClosePost}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Article Header */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-[#0b1437] via-[#132257] to-[#1e293b] text-white relative">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                  {activePost.category}
                </span>
                <button
                  onClick={handleClosePost}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h2 className="text-xl sm:text-3xl font-black leading-tight">
                {activePost.title}
              </h2>

              <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold">{activePost.author.name}</div>
                  <div className="text-xs text-blue-200">{activePost.author.role}</div>
                </div>

                <div className="flex items-center gap-3 text-xs text-blue-200">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {activePost.readTime}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {activePost.views} reads</span>
                  <span>•</span>
                  <span>{activePost.publishedAt}</span>
                </div>
              </div>
            </div>

            {/* Article Content */}
            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed border-l-4 border-blue-600 pl-4 bg-blue-50/40 py-2 rounded-r-xl">
                {activePost.excerpt}
              </p>

              <div className="space-y-5">
                {activePost.sections?.map((sec, idx) => (
                  <div key={idx} className="space-y-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#121224]">
                      {sec.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Actionable Key Takeaways */}
              {activePost.keyTakeaways && activePost.keyTakeaways.length > 0 && (
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Key Actionable Takeaways
                  </h4>
                  <ul className="space-y-2">
                    {activePost.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-emerald-950">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Reader Footer */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {activePost.tags.map((t, idx) => (
                    <span key={idx} className="text-[11px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg">
                      #{t}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    if (onShowToast) onShowToast("Article link copied to clipboard!");
                  }}
                  className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Article</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write / Publish Blog Article Modal */}
      {isWriteModalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
          onClick={() => setIsWriteModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-200 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#121224]">
                  Publish Campus Preparation Article
                </h3>
                <p className="text-xs text-gray-500">
                  Posting as <strong>{studentProfile.name}</strong> (B.Tech {studentProfile.branch} • {studentProfile.batch})
                </p>
              </div>
              <button
                onClick={() => setIsWriteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Article Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Top 15 Dynamic Programming Patterns for Coding Rounds"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 focus:outline-none focus:border-blue-600"
                  >
                    {categories.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Short Summary</label>
                <input
                  type="text"
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  placeholder="1-2 sentence overview of the guide..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Article Content *</label>
                <textarea
                  rows={5}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write your preparation guide, coding tips, or study roadmap..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:outline-none focus:border-blue-600 leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWriteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
