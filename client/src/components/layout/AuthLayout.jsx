
/**
 * AuthLayout — shared wrapper for all auth pages (login, register, etc.)
 * Uses the CareerCraft AI image as the full-page background.
 */
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles , FileText } from 'lucide-react';

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut' },
};

export const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div
      className="min-h-screen relative flex bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/login-hero2.png')" }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-[#142D24]/45" />

      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#10B981] rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="text-white text-xl font-bold tracking-tight">
            CareerCraft AI
          </span>
        </Link>

        {/* Testimonial */}
        <div className="space-y-6 max-w-lg">
          <blockquote className="text-3xl font-semibold text-white leading-relaxed">
            "Build a resume that represents your skills and moves your career forward."
          </blockquote>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#10B981]/20 flex items-center justify-center">
              <span className="text-[#34D399] font-semibold text-sm">AI</span>
            </div>
            <div>
              <p className="text-white text-sm font-medium">CareerCraft AI</p>
              <p className="text-white/70 text-xs">
                AI-powered resume builder · Built for job seekers
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { value: '10x', label: 'Faster resumes' },
            { value: 'ATS', label: 'Optimized' },
            { value: '8+', label: 'Templates' },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-4"
            >
              <p className="text-[#34D399] text-2xl font-bold">{value}</p>
              <p className="text-white/70 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col justify-center px-5 py-10 sm:px-12 lg:px-16 relative z-10">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#10B981] rounded-xl flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-white text-lg font-bold">
              CareerCraft AI
            </span>
          </Link>
        </div>

        <motion.div
          className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/30 p-6 sm:p-8"
          {...fadeUp}
        >
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#142D24]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-[#718078] text-sm">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
