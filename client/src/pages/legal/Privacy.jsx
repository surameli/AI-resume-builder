
/**
 * Privacy Policy — CareerCraft AI
 * Explains how CareerCraft AI collects, uses, stores,
 * and protects users' personal information.
 */

import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Database,
  BrainCircuit,
  UserCheck,
  Mail,
} from 'lucide-react';

const Privacy = () => {
  const sections = [
    {
      title: '1. Introduction',
      content: (
        <>
          <p>
            Welcome to CareerCraft AI. Your privacy is important to us.
            This Privacy Policy explains how CareerCraft AI collects,
            uses, stores, and protects your personal information when
            you access or use our platform.
          </p>
          <p>
            By using CareerCraft AI, you acknowledge that you have
            read and understood this Privacy Policy.
          </p>
        </>
      ),
    },
    {
      title: '2. Information We Collect',
      content: (
        <>
          <p>
            We collect information that you provide directly when
            creating an account and using our services.
          </p>

          <h3 className="font-semibold mt-4 mb-2">
            Personal Information
          </h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>First and last name.</li>
            <li>Email address.</li>
            <li>Account authentication information.</li>
          </ul>

          <h3 className="font-semibold mt-4 mb-2">
            Professional Information
          </h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>Resume and CV information.</li>
            <li>Education and academic qualifications.</li>
            <li>Employment history and work experience.</li>
            <li>Professional skills and certifications.</li>
            <li>Projects, achievements, and career objectives.</li>
          </ul>

          <h3 className="font-semibold mt-4 mb-2">
            Job Application Information
          </h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>Job descriptions and vacancy information.</li>
            <li>Cover letters and generated resumes.</li>
            <li>Job application status and tracking information.</li>
          </ul>

          <h3 className="font-semibold mt-4 mb-2">
            Technical Information
          </h3>
          <p>
            Depending on the features you use, we may collect
            information such as browser type, device information,
            application activity, and technical logs to maintain
            and improve our services.
          </p>
        </>
      ),
    },
    {
      title: '3. How We Use Your Information',
      content: (
        <>
          <p>
            We use collected information to operate, maintain,
            and improve CareerCraft AI.
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>Create and manage your account.</li>
            <li>Generate professional resumes and CVs.</li>
            <li>Create personalized cover letters.</li>
            <li>Analyze resumes against job descriptions.</li>
            <li>Provide ATS compatibility analysis.</li>
            <li>Manage and track job applications.</li>
            <li>Provide AI-powered career assistance.</li>
            <li>Improve platform performance and security.</li>
            <li>Communicate important account-related updates.</li>
            <li>Prevent fraud, abuse, and unauthorized access.</li>
          </ul>
        </>
      ),
    },
    {
      title: '4. Artificial Intelligence and Third-Party AI Services',
      content: (
        <>
          <p>
            CareerCraft AI uses artificial intelligence to provide
            features such as resume generation, cover letter creation,
            ATS analysis, and career assistance.
          </p>

          <p>
            Information you submit for these features may be processed
            by third-party AI service providers, such as Groq, to
            generate responses and provide requested functionality.
          </p>

          <p>
            These providers may process submitted information according
            to their own privacy policies and applicable data-processing
            terms. We encourage users to review the relevant providers'
            privacy practices.
          </p>

          <p>
            AI-generated results may contain errors or inaccuracies.
            Users should review generated content before using it.
          </p>
        </>
      ),
    },
    {
      title: '5. How We Store and Protect Your Information',
      content: (
        <>
          <p>
            We take reasonable technical and organizational measures
            to protect your personal information against unauthorized
            access, alteration, disclosure, or destruction.
          </p>

          <p>
            CareerCraft AI uses database and authentication
            technologies to manage account information and application
            data securely.
          </p>

          <p>
            However, no internet transmission or electronic storage
            system can be guaranteed to be completely secure.
          </p>
        </>
      ),
    },
    {
      title: '6. Sharing Your Information',
      content: (
        <>
          <p>
            We do not sell your personal information to third parties.
          </p>

          <p>
            We may share or process information with trusted service
            providers when necessary to operate CareerCraft AI,
            including:
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>AI service providers for AI-powered features.</li>
            <li>Database and hosting providers.</li>
            <li>Authentication and email service providers.</li>
            <li>Technical service providers supporting our platform.</li>
          </ul>

          <p>
            We may also disclose information when required by
            applicable law or when necessary to protect our legal
            rights, users, or platform security.
          </p>
        </>
      ),
    },
    {
      title: '7. Cookies and Authentication',
      content: (
        <>
          <p>
            CareerCraft AI may use cookies or similar technologies
            to support authentication, maintain user sessions,
            improve security, and provide essential platform
            functionality.
          </p>

          <p>
            Authentication cookies may be used to keep you securely
            signed in. You can manage cookies through your browser
            settings, although disabling essential cookies may
            affect some platform features.
          </p>
        </>
      ),
    },
    {
      title: '8. Data Retention',
      content: (
        <>
          <p>
            We retain personal information for as long as necessary
            to provide our services, maintain your account, meet
            legitimate operational requirements, and comply with
            applicable legal obligations.
          </p>

          <p>
            When information is no longer needed, we will take
            reasonable steps to delete or anonymize it, subject
            to applicable retention requirements.
          </p>
        </>
      ),
    },
    {
      title: '9. Your Privacy Rights',
      content: (
        <>
          <p>
            Depending on applicable law, you may have the right to:
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>Access your personal information.</li>
            <li>Request correction of inaccurate information.</li>
            <li>Request deletion of your personal information.</li>
            <li>Request information about how your data is used.</li>
            <li>Withdraw consent where processing is based on consent.</li>
            <li>Object to or restrict certain processing activities.</li>
          </ul>

          <p>
            You may contact us to exercise applicable privacy rights.
            We may need to verify your identity before processing
            certain requests.
          </p>
        </>
      ),
    },
    {
      title: "10. Children's Privacy",
      content: (
        <p>
          CareerCraft AI is not intended for children below the
          minimum age permitted to use the service under applicable
          law. We do not knowingly collect personal information
          from children in violation of applicable legal requirements.
        </p>
      ),
    },
    {
      title: '11. Changes to This Privacy Policy',
      content: (
        <p>
          We may update this Privacy Policy from time to time to
          reflect changes in our services, technologies, or legal
          requirements. Updated versions will be published on this
          page with a revised effective date. Where required, we
          will notify users or request renewed consent.
        </p>
      ),
    },
    {
      title: '12. Contact Us',
      content: (
        <>
          <p>
            If you have questions, concerns, or requests regarding
            this Privacy Policy or the handling of your personal
            information, please contact the CareerCraft AI team.
          </p>
          <p>
            Email: Add your official support email address here.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text">

      {/* Header */}
      <header className="border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#142D24] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
            </div>
            <span className="text-lg font-bold">
              CareerCraft <span className="text-[#10B981]">AI</span>
            </span>
          </Link>

          <Link
            to="/register"
            className="text-sm text-brand-muted hover:text-[#10B981] transition-colors"
          >
            Back to Register
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-14">

        {/* Page heading */}
        <div className="mb-12">
          <div className="w-14 h-14 bg-[#10B981]/10 flex items-center justify-center mb-6">
            <Lock className="w-7 h-7 text-[#10B981]" />
          </div>

          <p className="text-sm font-semibold text-[#10B981] mb-3 uppercase tracking-wider">
            Your Privacy Matters
          </p>

          <h1 className="text-4xl sm:text-5xl font-bold mb-5 tracking-tight">
            Privacy Policy
          </h1>

          <p className="text-brand-muted text-lg leading-8 max-w-2xl">
            This policy explains how CareerCraft AI collects,
            uses, stores, and protects your personal information
            when you use our AI-powered career development platform.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6 text-sm text-brand-muted">
            <span>Effective date: December 19, 2026</span>
            <span>•</span>
            <span>Version 1.0</span>
          </div>
        </div>

        {/* Privacy highlights */}
        <div className="grid sm:grid-cols-2 gap-4 mb-12">

          <div className="border border-brand-border p-5">
            <Database className="w-6 h-6 text-[#10B981] mb-3" />
            <h3 className="font-semibold mb-2">Your Data</h3>
            <p className="text-sm text-brand-muted leading-6">
              We collect information needed to provide
              your career-building tools.
            </p>
          </div>

          <div className="border border-brand-border p-5">
            <BrainCircuit className="w-6 h-6 text-[#10B981] mb-3" />
            <h3 className="font-semibold mb-2">AI Processing</h3>
            <p className="text-sm text-brand-muted leading-6">
              Your submitted information may be processed
              by AI providers to deliver requested features.
            </p>
          </div>

          <div className="border border-brand-border p-5">
            <ShieldCheck className="w-6 h-6 text-[#10B981] mb-3" />
            <h3 className="font-semibold mb-2">Data Protection</h3>
            <p className="text-sm text-brand-muted leading-6">
              We use reasonable security measures to
              protect your information.
            </p>
          </div>

          <div className="border border-brand-border p-5">
            <UserCheck className="w-6 h-6 text-[#10B981] mb-3" />
            <h3 className="font-semibold mb-2">Your Rights</h3>
            <p className="text-sm text-brand-muted leading-6">
              You can request access, correction, or
              deletion of your information, subject to applicable law.
            </p>
          </div>

        </div>

        {/* Policy sections */}
        <div className="space-y-10">
          {sections.map((section, index) => (
            <section
              key={index}
              className="border-b border-brand-border pb-8 last:border-0"
            >
              <h2 className="text-xl sm:text-2xl font-bold mb-4">
                {section.title}
              </h2>

              <div className="text-brand-muted leading-7 space-y-4">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        {/* Contact card */}
        <div className="mt-8 bg-[#142D24] text-white p-7 sm:p-9">
          <Mail className="w-7 h-7 text-[#10B981] mb-4" />

          <h2 className="text-xl font-bold mb-3">
            Have questions about your privacy?
          </h2>

          <p className="text-white/70 leading-7 mb-5">
            We care about the privacy of our users. Contact
            our team if you have questions about how your
            information is handled.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#10B981] font-semibold hover:underline"
          >
            <ArrowLeft size={16} />
            Back to CareerCraft AI
          </Link>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border">
        <div className="max-w-6xl mx-auto px-6 py-7 flex flex-col sm:flex-row justify-between gap-4">
          <p className="text-sm text-brand-muted">
            © 2026 CareerCraft AI. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm">
            <Link
              to="/terms"
              className="text-brand-muted hover:text-[#10B981]"
            >
              Terms of Service
            </Link>

            <Link
              to="/privacy"
              className="text-[#10B981]"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Privacy;
