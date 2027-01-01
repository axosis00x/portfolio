"use client";

import { useRef, useState } from "react";
import {
  Check,
  ArrowRight,
  Send,
  AlertCircle,
} from "lucide-react";
import {
  FiGithub as Github,
  FiLinkedin as Linkedin,
  FiInstagram as Instagram,
} from "react-icons/fi";
import PaperPlane, {
  type PaperPlaneHandle,
} from "./paper-plane";
import RollingText from "@/components/shared/rolling-text";
import { GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/data/links";

const Contact = () => {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const submissionIdRef = useRef<string | null>(null);
  const planeRef = useRef<PaperPlaneHandle>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const finish = (next: "success" | "error", message = "") => {
    setStatus(next);
    setErrorMessage(message);
    resetTimer.current = setTimeout(
      () => setStatus("idle"),
      next === "success" ? 3000 : 4000,
    );
  };

  const handleSubmit = async (e: React.ChangeEvent) => {
    e.preventDefault();
    // a reset left over from the last try would re-enable the button mid-send
    clearTimeout(resetTimer.current);
    setErrorMessage("");

    if (formState.message.trim().length < 10) {
      finish("error", "Message must be at least 10 characters.");
      return;
    }

    setStatus("sending");
    submissionIdRef.current ??= crypto.randomUUID();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formState,
          submissionId: submissionIdRef.current,
        }),
      });

      if (response.ok) {
        finish("success");
        planeRef.current?.launch();
        setFormState({ name: "", email: "", message: "", website: "" });
        submissionIdRef.current = null;
      } else {
        const data = await response.json().catch(() => null);
        finish("error", data?.error || "Error sending message.");
      }
    } catch {
      finish(
        "error",
        "Unable to send your message right now. Please try again.",
      );
    }
  };

  const SOCIALS = [
    {
      icon: Github,
      href: GITHUB_URL,
      label: "GitHub",
      handle: "@axosis00x",
    },
    {
      icon: Instagram,
      href: INSTAGRAM_URL,
      label: "Instagram",
      handle: "@axosis00x",
    },
    {
      icon: Linkedin,
      href: LINKEDIN_URL,
      label: "LinkedIn",
      handle: "in/subash-lama-tamang",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12">
      <div className="mb-12">
        <h1 className="font-pixel text-4xl leading-none text-black dark:text-[#e4e4e4] mb-3">
          <RollingText text="Let's Connect" />
        </h1>
        <p className="font-mono text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
          got a project in mind, a question about my work, or just wanna yap?
          slide in, my inbox is always open.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        <div>
          <h2 className="font-pixel text-2xl leading-none text-gray-500 mb-4">
            Socials
          </h2>
          <ul className="flex flex-col">
            {SOCIALS.map(({ icon: Icon, href, label, handle }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2 sm:gap-3 py-2.5 text-sm"
                >
                  <Icon
                    size={16}
                    className="shrink-0 text-gray-500 dark:text-gray-400 transition-colors group-hover:text-(--accent-brand)"
                  />
                  <span className="font-semibold text-black dark:text-[#e4e4e4]">
                    {label}
                  </span>
                  <span
                    className="leader text-gray-300 dark:text-gray-700"
                    aria-hidden="true"
                  />
                  <span className="shrink-0 text-xs sm:text-sm text-gray-600 dark:text-gray-400 underline-offset-4 decoration-(--accent-brand) group-hover:text-black dark:group-hover:text-white group-hover:underline">
                    {handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-pixel text-2xl leading-none text-gray-500 mb-4">
            Send a message
          </h2>
          <form
            onSubmit={handleSubmit}
            className="relative isolate flex flex-col gap-4"
          >
            <PaperPlane
              ref={planeRef}
              className="absolute -top-6 right-5 -z-10"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={formState.name}
                onChange={(e) => {
                  setErrorMessage("");
                  setFormState({ ...formState, name: e.target.value });
                }}
                className="w-full px-4 py-3 rounded-md bg-white dark:bg-[#0a0a0a] border border-gray-300 dark:border-[#3a3a3c] focus:border-black dark:focus:border-[#e4e4e4] outline-none transition-all text-base sm:text-sm"
              />
              <input
                type="email"
                required
                placeholder="your@email.com"
                value={formState.email}
                onChange={(e) => {
                  setErrorMessage("");
                  setFormState({ ...formState, email: e.target.value });
                }}
                className="w-full px-4 py-3 rounded-md bg-white dark:bg-[#0a0a0a] border border-gray-300 dark:border-[#3a3a3c] focus:border-black dark:focus:border-[#e4e4e4] outline-none transition-all text-base sm:text-sm"
              />
            </div>
            <textarea
              required
              rows={5}
              placeholder="How can I help you?"
              value={formState.message}
              onChange={(e) => {
                setErrorMessage("");
                setFormState({ ...formState, message: e.target.value });
              }}
              className="w-full px-4 py-3 rounded-md bg-white dark:bg-[#0a0a0a] border border-gray-300 dark:border-[#3a3a3c] focus:border-black dark:focus:border-[#e4e4e4] outline-none transition-all resize-none text-base sm:text-sm"
            />
            <input
              type="text"
              name="website"
              value={formState.website}
              onChange={(e) =>
                setFormState({ ...formState, website: e.target.value })
              }
              tabIndex={-1}
              autoComplete="off"
              className="sr-only"
              aria-hidden="true"
            />

            <div className="relative flex flex-col items-end gap-2">
              <button
                type="submit"
                disabled={status === "sending" || status === "success"}
                className="px-8 py-3 rounded-md bg-black dark:bg-[#e4e4e4] text-white dark:text-black text-sm font-semibold hover:opacity-80 transition-opacity disabled:opacity-70 flex items-center gap-2"
              >
                {status === "idle" && (
                  <>
                    <p>Send Message</p> <ArrowRight size={16} />
                  </>
                )}
                {status === "sending" && (
                  <>
                    <p>Sending...</p>{" "}
                    <Send size={16} className="animate-pulse" />
                  </>
                )}
                {status === "success" && (
                  <>
                    <p>Sent!</p> <Check size={16} />
                  </>
                )}
                {status === "error" && (
                  <>
                    <p>Try Again</p> <ArrowRight size={16} />
                  </>
                )}
              </button>

              {status === "sending" && (
                <span className="text-[10px] text-gray-400">
                  Sending your message...
                </span>
              )}
              {status === "error" && (
                <span className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={14} />{" "}
                  {errorMessage}
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
