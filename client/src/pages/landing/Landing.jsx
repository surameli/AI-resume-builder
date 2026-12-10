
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
    
{/* Navigation */}
<nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 sm:px-12 py-5 bg-[#142D24] border-b border-white/10 shadow-md">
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
   
<section className="relative overflow-hidden bg-[#F5F7F2] text-[#142D24] pt-10 sm:pt-20 pb-20 sm:pb-28">
  {/* Soft background decoration */}
  <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-[#10B981]/5 blur-3xl" />
  <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-[#34D399]/10 blur-3xl" />

  <div className="relative max-w-7xl mx-auto px-6 py-20 sm:py-28">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">

    

      {/* RIGHT SIDE — Hero content */}
      <div className="text-center lg:text-left">
        
     <div className="flex items-center justify-center lg:justify-start gap-3 mb-7">
     <span className="w-8 h-[2px] bg-[#10B981]"></span>
     <span className="text-sm font-bold tracking-[0.18em] uppercase text-[#059669]">
        AI-powered resume builder
     </span>
     <span className="w-8 h-[2px] bg-[#10B981]"></span>
     </div>


        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-6 text-[#142D24]">
          Build resumes that
          <br />
          <span className="text-[#10B981]">
            land interviews
          </span>
        </h1>

        <p className="text-[#718078] text-base sm:text-lg max-w-xl mx-auto lg:mx-0 mb-9 leading-relaxed">
          Turn your experience and skills into a professional resume.
          Create tailored applications, analyze job requirements, and
          take the next step in your career with AI.
        </p>

        <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold bg-[#10B981] text-white hover:bg-[#059669] shadow-lg shadow-emerald-900/15 transition-all hover:-translate-y-0.5"
          >
            Build my resume
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-base font-semibold border border-[#E1E8E1] text-[#142D24] hover:bg-white transition-all"
          >
            Sign in
          </Link>
        </div>

        <p className="text-[#718078] text-xs mt-6">
          Free plan available · No credit card required
        </p>
      </div>
        {/* LEFT SIDE — Resume visuals */}
      <div className="relative max-w-xl mx-auto w-full">
        {/* Main image */}
        <div className="relative z-10 rounded-3xl overflow-hidden shadow-xl shadow-[#142D24]/10 border border-white">
          <img
            src="/images/resume-hero.png"
            alt="Professional resume template preview"
            className="w-full h-[320px] sm:h-[430px] object-cover"
          />
        </div>

        {/* Floating AI card */}
        <div className="absolute -right-3 sm:-right-8 top-10 z-20 bg-white rounded-2xl shadow-lg border border-[#E1E8E1] p-4 max-w-[190px]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#10B981]" />
            </div>
            <span className="text-sm font-semibold text-[#142D24]">AI Powered</span>
          </div>
          <p className="text-xs text-[#718078]">
            Your resume is optimized for the job you want.
          </p>
          <div className="mt-3 h-2 rounded-full bg-[#E1E8E1] overflow-hidden">
            <div className="w-[90%] h-full bg-[#10B981] rounded-full" />
          </div>
          <p className="text-xs text-[#059669] font-semibold mt-2">ATS Ready</p>
        </div>

        {/* Floating resume card */}
        <div className="absolute -left-3 sm:-left-8 bottom-8 z-20 bg-white rounded-2xl shadow-lg border border-[#E1E8E1] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#142D24] flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#142D24]">Your next opportunity</p>
            <p className="text-xs text-[#718078]">Starts with a great resume</p>
          </div>
        </div>
      </div>

    </div>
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
