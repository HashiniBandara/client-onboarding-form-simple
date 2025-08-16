"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import {
  FaUser,
  FaEnvelope,
  FaBuilding,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";

const Services = ["UI/UX", "Branding", "Web Dev", "Mobile App"] as const;

const schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be at most 80 characters")
    .regex(/^[A-Za-z\s'’-]+$/u, "Only letters, spaces, apostrophes and dashes"),
  email: z.string().email("Enter a valid email"),
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be at most 100 characters"),
  services: z
    .array(z.enum(Services))
    .min(1, "Select at least one service"),
  budgetUsd: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z
      .number({ invalid_type_error: "Budget must be a number" })
      .int("Budget must be an integer")
      .min(100, "Budget must be at least 100")
      .max(1_000_000, "Budget must be at most 1,000,000")
      .optional()
  ),
  projectStartDate: z
    .coerce.date()
    .refine((d) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return d >= today;
    }, "Start date must be today or later"),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms" }),
  }),
});

type FormData = z.infer<typeof schema>;

export default function Page() {
  const searchParams = useSearchParams();
  const prefilledServices = React.useMemo(() => {
    const s = searchParams?.get("service");
    if (!s) return [];
    const decoded = decodeURIComponent(s);
    return Services.includes(decoded as any)
      ? [decoded as (typeof Services)[number]]
      : [];
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      services: prefilledServices,
      acceptTerms: false,
    },
    mode: "onBlur",
  });

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<FormData | null>(null);
  const [showModal, setShowModal] = React.useState(false);

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    setSuccess(null);

    try {
      const res = await fetch(process.env.NEXT_PUBLIC_ONBOARD_URL!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          projectStartDate: data.projectStartDate.toISOString().slice(0, 10),
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with status ${res.status}`);
      }

      setSuccess(data);
      setShowModal(true); // Show popup modal
      reset({ ...data, acceptTerms: false });
    } catch (err: any) {
      setServerError(err?.message || "Network error");
    }
  };

  const todayStr = React.useMemo(() => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-gray-100 p-8 transition-all duration-300 hover:shadow-2xl">
        {/* Header */}
        <h1 className="text-3xl font-bold text-[#008080] mb-2">
          Client Onboarding
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Please fill out the form below. Fields marked{" "}
          <span className="text-red-500">*</span> are required.
        </p>

        {/* Error */}
        {serverError && (
          <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 animate-fadeIn">
            <FaExclamationTriangle className="text-red-500 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6"
        >
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              Full name <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 relative">
              <FaUser className="absolute top-3 left-3 text-gray-400" />
              <input
                id="fullName"
                {...register("fullName")}
                placeholder="Ada Lovelace"
                className="pl-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition"
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 relative">
              <FaEnvelope className="absolute top-3 left-3 text-gray-400" />
              <input
                id="email"
                type="email"
                {...register("email")}
                placeholder="ada@example.com"
                className="pl-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Company Name */}
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
              Company name <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 relative">
              <FaBuilding className="absolute top-3 left-3 text-gray-400" />
              <input
                id="companyName"
                {...register("companyName")}
                placeholder="Analytical Engines Ltd"
                className="pl-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition"
              />
            </div>
            {errors.companyName && (
              <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
            )}
          </div>

          {/* Services */}
          <fieldset>
            <legend className="text-sm font-medium text-gray-700">
              Services interested in <span className="text-red-500">*</span>
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {Services.map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 bg-white hover:bg-indigo-50 transition cursor-pointer"
                >
                  <input
                    type="checkbox"
                    value={s}
                    {...register("services")}
                    className="accent-[#008080] w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">{s}</span>
                </label>
              ))}
            </div>
            {errors.services && (
              <p className="mt-1 text-xs text-red-600">
                {errors.services.message as string}
              </p>
            )}
          </fieldset>

          {/* Budget */}
          <div>
            <label htmlFor="budgetUsd" className="block text-sm font-medium text-gray-700">
              Budget (USD) <span className="text-gray-500 text-xs">(optional)</span>
            </label>
            <div className="mt-1 relative">
              <FaMoneyBillWave className="absolute top-3 left-3 text-gray-400" />
              <input
                id="budgetUsd"
                type="number"
                min={100}
                max={1000000}
                placeholder="50000"
                {...register("budgetUsd")}
                className="pl-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition"
              />
            </div>
            {errors.budgetUsd && (
              <p className="mt-1 text-xs text-red-600">{errors.budgetUsd.message}</p>
            )}
          </div>

          {/* Project Start Date */}
          <div>
            <label htmlFor="projectStartDate" className="block text-sm font-medium text-gray-700">
              Project start date <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 relative">
              <FaCalendarAlt className="absolute top-3 left-3 text-gray-400" />
              <input
                id="projectStartDate"
                type="date"
                min={todayStr}
                {...register("projectStartDate")}
                className="pl-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition"
              />
            </div>
            {errors.projectStartDate && (
              <p className="mt-1 text-xs text-red-600">{errors.projectStartDate.message}</p>
            )}
          </div>

          {/* Accept Terms */}
          <div className="flex items-center gap-2">
            <input
              id="acceptTerms"
              type="checkbox"
              {...register("acceptTerms")}
              className="h-4 w-4 accent-indigo-600"
            />
            <label htmlFor="acceptTerms" className="text-sm text-gray-700">
              I accept the terms <span className="text-red-500">*</span>
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="text-xs text-red-600 -mt-3">{errors.acceptTerms.message}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#008080] hover:bg-[#40826D] text-white py-3 rounded-lg font-semibold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting && (
              <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4"></span>
            )}
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>

    

{/* Success Modal */}
{showModal && success && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-[#ECFFDC] backdrop-blur-md rounded-2xl shadow-lg max-w-lg w-full p-6 relative animate-fadeIn">
      {/* Close(X) button */}
      <button
        onClick={() => setShowModal(false)}
        className="absolute top-3 right-3 text-gray-500 hover:text-red-800"
      >
        <FaTimes />
      </button>

      <div className="flex items-center gap-2 text-[#009E60] mb-3">
        <FaCheckCircle className="text-2xl" />
        <h2 className="text-xl font-semibold">Submitted successfully!</h2>
      </div>

      <pre className="mt-2 text-xs bg-[#C1E1C1] text-[#2E8B57] p-3 rounded-md border border-gray-200 overflow-auto max-h-60">
        {JSON.stringify(
          {
            fullName: success.fullName,
            email: success.email,
            companyName: success.companyName,
            services: success.services,
            budgetUsd: success.budgetUsd,
            projectStartDate: success.projectStartDate
              .toISOString()
              .slice(0, 10),
            acceptTerms: success.acceptTerms,
          },
          null,
          2
        )}
      </pre>

      <div className="mt-4 flex justify-end">
        {/* Close button */}
        <button
          onClick={() => setShowModal(false)}
          className="bg-[#008080] hover:bg-[#40826D] text-white px-4 py-2 rounded-lg shadow-md"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}


    </main>
  );
}
