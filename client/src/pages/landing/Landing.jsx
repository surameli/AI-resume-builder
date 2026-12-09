
/**
 * Public landing page — CareerCraft AI.
 */
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  FileText,
  BarChart2,
  MessageSquare,
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'AI Resume Builder',
    desc: 'Generate tailored resumes for each job using your real experience. No invented facts.',
  },
  {
    icon: BarChart2,
    title: 'ATS Checker',
    desc: "Score your resume against the job description and fix what's missing before you apply.",
  },
  {
    icon: MessageSquare,
    title: 'Career Assistant',
    desc: 'Chat with an AI that knows your profile and helps you prepare for interviews.',
  },
];

const Landing = () => (
  <div className="min-h-screen bg-[#F5F7F2] text-[#142D24]">

    {/* Navigation */}
    <nav className="flex items-center justify-between px-6 sm:px-12 py-5 bg-[#142D24] border-b border-white/10">
      <Link to="/" className="flex items-center gap-2.5">
        <div className="w-9 h-9 bg-[#10B981] rounded-xl flex items-center justify-center shadow-lg">
          <Sparkles className="w-5 h-5 text-white" />
        </div>

        <span className="font-bold text-lg text-white tracking-tight">
          CareerCraft <span className="text-[#34D399]">AI</span>
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <Link
          to="/login"
          className="text-white/70 hover:text-white text-sm font-medium transition-colors"
        >
          Sign in
        </Link>

        <Link
          to="/register"
          className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold bg-[#10B981] text-white hover:bg-[#059669] transition-all"
        >
          Get started free
        </Link>
      </div>
    </nav>

    {/* Hero */}
    <section className="relative overflow-hidden bg-gradient-to-br from-[#142D24] via-[#193B2D] to-[#0D2019] text-white">
      
      {/* Decorative circles */}
      <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-[#10B981]/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 w-96 h-96 rounded-full bg-[#34D399]/10 blur-3xl" />

      <div className="relative flex flex-col items-center text-center px-6 pt-24 sm:pt-32 pb-24 sm:pb-32 max-w-4xl mx-auto">

        <div className="inline-flex items-center gap-2 bg-[#10B981]/15 border border-[#10B981]/30 text-[#6EE7B7] mb-7 text-sm px-4 py-2 rounded-full">
          <Sparkles className="w-4 h-4" />
          Powered by Groq AI
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6">
          Build resumes that
          <br />
          <span className="text-[#34D399]">
            land interviews
          </span>
        </h1>

        <p className="text-white/65 text-base sm:text-lg max-w-2xl mb-10 leading-relaxed">
          CareerCraft AI tailors every resume to the exact job you're applying for —
          ATS-optimized, professionally written, and ready in minutes.
        </p>

        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold bg-[#10B981] text-white hover:bg-[#059669] shadow-lg shadow-emerald-950/30 transition-all hover:-translate-y-0.5"
          >
            Build my resume
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-base font-semibold border border-white/20 text-white hover:bg-white/10 transition-all"
          >
            Sign in
          </Link>
        </div>

        <p className="text-white/40 text-xs mt-6">
          Free plan available · No credit card required
        </p>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 sm:py-24 px-6 sm:px-12 max-w-6xl mx-auto">

      <div className="text-center mb-14">
        <span className="text-[#059669] text-sm font-bold uppercase tracking-widest">
          Powerful features
        </span>

        <h2 className="text-3xl sm:text-4xl font-bold text-[#142D24] mt-3">
          Everything you need to get hired
        </h2>

        <p className="text-[#718078] mt-4 max-w-xl mx-auto text-sm sm:text-base">
          Smart tools to help you build your resume, improve your applications,
          and move forward in your career.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {features.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-white rounded-2xl p-7 border border-[#E1E8E1] shadow-sm hover:shadow-lg hover:border-[#10B981]/40 transition-all duration-300 group"
          >
            <div className="w-12 h-12 bg-[#ECFDF5] rounded-xl flex items-center justify-center mb-5 group-hover:bg-[#10B981] transition-colors">
              <Icon className="w-6 h-6 text-[#059669] group-hover:text-white transition-colors" />
            </div>

            <h3 className="font-bold text-lg text-[#142D24] mb-3">
              {title}
            </h3>

            <p className="text-[#718078] text-sm leading-relaxed">
              {desc}
            </p>
          </div>
        ))}
      </div>
    </section>

    {/* Call to Action */}
    <section className="px-6 py-20 sm:py-24">
      <div className="relative overflow-hidden max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-[#142D24] to-[#1E4937] px-6 py-16 sm:px-12 text-center text-white">

        <div className="absolute -right-20 -top-24 w-72 h-72 rounded-full bg-[#10B981]/10" />
        <div className="absolute -left-20 -bottom-28 w-72 h-72 rounded-full bg-[#34D399]/10" />

        <div className="relative z-10">
          <Sparkles className="w-9 h-9 text-[#34D399] mx-auto mb-5" />

          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to start?
          </h2>

          <p className="text-white/65 mb-8 max-w-md mx-auto">
            Take the next step in your career with AI-powered resume tools.
            Free plan available. No credit card required.
          </p>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 bg-[#10B981] text-white font-semibold hover:bg-[#059669] transition-all shadow-lg"
          >
            Create your free account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-[#142D24] border-t border-white/10 py-8 px-6 text-center">
      <div className="flex items-center justify-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-[#34D399]" />
        <span className="font-semibold text-white">
          CareerCraft <span className="text-[#34D399]">AI</span>
        </span>
      </div>

      <p className="text-white/40 text-sm">
        © {new Date().getFullYear()} CareerCraft AI. All rights reserved.
      </p>
    </footer>

  </div>
);

export default Landing;
