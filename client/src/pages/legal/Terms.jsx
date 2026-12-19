
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-brand-bg text-brand-text">
      <div className="max-w-4xl mx-auto px-6 py-12">

        <Link
          to="/register"
          className="inline-flex items-center gap-2 text-brand-muted hover:text-brand-orange mb-10"
        >
          <ArrowLeft size={18} />
          Back to Register
        </Link>

        <h1 className="text-4xl font-bold mb-3">
          Terms of Service
        </h1>

        <p className="text-sm text-brand-muted mb-10">
          Last updated: December 19, 2026
        </p>

        <div className="space-y-8 leading-7">

          <section>
            <h2 className="text-xl font-semibold mb-3">
              1. Introduction
            </h2>
            <p>
              Welcome to CareerCraft AI. These Terms of Service
              govern your access to and use of the CareerCraft AI
              platform, including its AI-powered resume builder,
              cover letter generator, ATS analysis, and career
              assistance features.
            </p>
            <p>
              By creating an account or using our services, you
              agree to these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              2. Account Registration
            </h2>
            <p>
              You must provide accurate information when creating
              an account. You are responsible for maintaining
              the confidentiality of your login credentials and
              all activities under your account.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              3. Our Services
            </h2>
            <p>
              CareerCraft AI provides tools to help users:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li>Create and manage professional resumes.</li>
              <li>Generate AI-powered cover letters.</li>
              <li>Analyze resumes against job descriptions.</li>
              <li>Evaluate ATS compatibility.</li>
              <li>Track job applications.</li>
              <li>Receive AI-powered career assistance.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              4. AI-Generated Content
            </h2>
            <p>
              CareerCraft AI uses artificial intelligence to
              generate suggestions, resumes, cover letters, and
              career-related recommendations.
            </p>
            <p>
              AI-generated content may contain errors or
              inaccuracies. You are responsible for reviewing
              and verifying all generated content before using
              or submitting it to employers.
            </p>
            <p>
              We do not guarantee employment, interviews, or
              successful job applications.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              5. User Responsibilities
            </h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li>Provide false or misleading information.</li>
              <li>Use the platform for illegal activities.</li>
              <li>Attempt unauthorized access to the platform.</li>
              <li>Distribute malicious software.</li>
              <li>Abuse or disrupt platform services.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              6. User Content and Ownership
            </h2>
            <p>
              You retain ownership of the information and
              documents you provide to CareerCraft AI, subject
              to any rights you grant us to process that content
              to operate the services.
            </p>
            <p>
              You are responsible for ensuring that you have
              permission to upload any content you provide.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              7. Privacy
            </h2>
            <p>
              Your use of CareerCraft AI is also governed by
              our Privacy Policy, which explains how we collect,
              use, and protect your personal information.
            </p>
            <Link
              to="/privacy"
              className="text-brand-orange hover:underline"
            >
              Read our Privacy Policy
            </Link>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              8. Service Availability
            </h2>
            <p>
              We aim to keep CareerCraft AI available and
              reliable, but we cannot guarantee uninterrupted
              service. Features may change or become unavailable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              9. Account Suspension and Termination
            </h2>
            <p>
              We may restrict or terminate access when users
              violate these Terms or misuse the platform.
              Users may request account deletion through
              the appropriate account support process.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              10. Changes to These Terms
            </h2>
            <p>
              We may update these Terms from time to time.
              Updated versions will be published on this page
              with a revised update date.
            </p>
            <p>
              Where required, we will request renewed acceptance
              of material changes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">
              11. Contact Us
            </h2>
            <p>
              If you have questions about these Terms, contact
              the CareerCraft AI team through our designated
              support contact.
            </p>
          </section>

        </div>

        <div className="border-t border-brand-border mt-12 pt-6">
          <p className="text-sm text-brand-muted">
            © 2026 CareerCraft AI. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
};

export default Terms;
