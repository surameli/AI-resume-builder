
/**
 * Register page — creates a new CareerCraft AI account.
 * Uses react-hook-form + Zod for client-side validation.
 * Requires users to accept the Terms of Service and Privacy Policy.
 * On success: redirects to /login with a success message.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';

import AuthLayout from '../../components/layout/AuthLayout.jsx';
import FormField from '../../components/forms/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

// ─── Validation schema ────────────────────────────────────────
const schema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50),

  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50),

  email: z.string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),

  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),

  confirmPassword: z.string(),

  // Terms and Privacy Policy acceptance
  termsAccepted: z.boolean().refine(
    (value) => value === true,
    'You must accept the Terms of Service and Privacy Policy.'
  ),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const Register = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();

  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      termsAccepted: false,
    },
  });

  // ─── Submit registration ────────────────────────────────────
  const onSubmit = async (data) => {
    setServerError('');

    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });

      navigate('/login', {
        state: {
          successMessage:
            'Account created! Please check your email to verify your account, then log in.',
        },
        replace: true,
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Registration failed. Please try again.';

      setServerError(msg);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start building AI-powered resumes in minutes. Free to get started."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
      >
        {serverError && (
          <Alert
            type="error"
            message={serverError}
            dismissible
          />
        )}

        {/* Name row */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="First name"
            name="firstName"
            placeholder="Daniel"
            register={register}
            error={errors.firstName}
            required
            autoComplete="given-name"
          />

          <FormField
            label="Last name"
            name="lastName"
            placeholder="Smith"
            register={register}
            error={errors.lastName}
            required
            autoComplete="family-name"
          />
        </div>

        {/* Email */}
        <FormField
          label="Email address"
          name="email"
          type="email"
          placeholder="Enter your email"
          register={register}
          error={errors.email}
          required
          autoComplete="email"
        />

        {/* Password */}
        <div className="space-y-1">
          <label htmlFor="password" className="form-label">
            Password{' '}
            <span className="text-red-500 ml-0.5" aria-hidden="true">
              *
            </span>
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              className={`form-input pr-10 ${
                errors.password ? 'form-input-error' : ''
              }`}
              {...register('password')}
            />

            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text transition-colors"
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {errors.password && (
            <p className="form-error" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm password */}
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter your password"
          register={register}
          error={errors.confirmPassword}
          required
          autoComplete="new-password"
        />

        {/* Terms and Conditions */}
        <div className="space-y-2 pt-1">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              {...register('termsAccepted')}
              aria-invalid={!!errors.termsAccepted}
              className="mt-1 h-4 w-4 shrink-0 rounded border-brand-border accent-brand-orange cursor-pointer"
            />

            <span className="text-sm text-brand-muted leading-6">
              I agree to the{' '}
              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-orange font-medium hover:underline"
              >
                Terms of Service
              </Link>
              {' '}and{' '}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-orange font-medium hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {errors.termsAccepted && (
            <p className="form-error ml-7" role="alert">
              {errors.termsAccepted.message}
            </p>
          )}
        </div>

        {/* Create Account */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSubmitting}
          className="w-full mt-2"
        >
          Create account
        </Button>

        {/* Login link */}
        <p className="text-center text-sm text-brand-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-brand-orange font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
