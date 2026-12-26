import { useEffect } from "react";
import { Link } from "react-router-dom";

export function PolicyLinks() {
  return (
    <nav aria-label="Privacy and account information" className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-600">
      <Link className="underline hover:text-blue-600" to="/privacy-policy">Privacy policy</Link>
      <Link className="underline hover:text-blue-600" to="/delete-account">Delete account</Link>
      <Link className="underline hover:text-blue-600" to="/terms-of-service">Terms of service</Link>
    </nav>
  );
}

const contact = <Link className="text-blue-600 underline" to="/contact">Contact Us</Link>;
const policies = {
  privacy: {
    title: "ChaptrView Privacy Policy",
    sections: [
      ["About this policy", <>This policy describes data handled by ChaptrView and its ChaptrView website. For privacy questions or requests, contact the ChaptrView team through {contact}.</>],
      ["Information you provide", "Account information includes your name, email address, and authentication information. Password-based accounts store a password hash. If you choose Google sign-in, Google supplies identity information used to authenticate your account. Support requests include your name, email, subject, and message."],
      ["Learning activity and storage", "ChaptrView processes test answers, scores, attempts, learning progress, and candidate names to provide assessments and progress views. Feature interactions may be recorded to evaluate features. Cookies and local storage keep sign-in information and learning preferences on your device. Hosting and service infrastructure may process technical request information such as IP addresses and diagnostic logs."],
      ["How information is used", "Information is used to operate accounts, provide learning features and progress reports, respond to support requests, evaluate features, and maintain service security. Authorised administrators can access information needed to operate these features."],
      ["Service providers and external sites", "Hosting, database, authentication, and email providers process information needed to deliver the service. Google processes sign-in information when you use Google sign-in. AI-assisted test features may send learning content and generation instructions to an AI service, including OpenAI where configured. External news and blog links lead to separate services governed by their own privacy policies."],
      ["Security", "The Android app loads the website over HTTPS and blocks cleartext network traffic. Password-based authentication uses password hashing. Keep your login details private and do not include passwords or verification codes in support messages. No method of storage or transmission guarantees absolute security."],
      ["Retention and deletion", <>Account and learning records are stored to provide the service; they do not have an automatic expiry in the current application. Support requests are stored for handling and follow-up. You can request deletion of your account and associated data using the <Link className="text-blue-600 underline" to="/delete-account">account deletion page</Link>. Requests require manual handling and identity verification; submitting a request does not immediately erase data. Ask the team about applicable retention, backup handling, and completion timing for your request.</>],
      ["Your choices", <>You can contact the team to request access, correction, or deletion of your information. Clearing device storage removes local preferences and sign-in state, but does not delete server-side records. For questions about a student's information, a parent or guardian can use {contact} without sending sensitive identity documents in the initial message.</>],
      ["Policy updates", "Changes to this policy will be published on this page. Review it when deciding how to use ChaptrView."],
    ],
  },
  deletion: {
    title: "Delete your ChaptrView account",
    sections: [
      ["Request account and data deletion", <>You can request deletion without signing in or reinstalling ChaptrView. Open {contact}, enter the email address associated with your account, use the subject “ChaptrView account deletion”, and state that you want your account and associated data deleted. The form's “Complaint” field can be used for this request.</>],
      ["What to include", "Include your name and account email. If you used a different name or email for test submissions or support messages, mention it so the team can locate those records. Do not send your password, one-time codes, payment details, or identity documents."],
      ["What happens next", "The request is sent through the existing support channel for manual review. The team needs to verify that you control the account before deleting information. Submission is not confirmation that deletion has been completed. Request confirmation of the completion date and any retained information from the team."],
      ["Data covered by your request", "Specify that the request covers your account profile and authentication records, associated test submissions and learning progress, and identifiable usage or support records. You can also request deletion of particular data without requesting account deletion. Uninstalling the app or logging out does not delete these server-side records."],
      ["Retention and timing", "There is no automatic account-deletion process or fixed deletion deadline implemented in the current app. The team must confirm processing time, any necessary retention and its reason, and how backups are handled. This page provides a request pathway; it does not perform database deletion."],
    ],
  },
  terms: {
    title: "ChaptrView Terms of Service",
    sections: [
      ["Using ChaptrView", "ChaptrView provides educational content, practice assessments, and learning-progress features. Use the service lawfully and do not attempt to access another person's account, bypass access controls, or disrupt the service."],
      ["Accounts", "Provide accurate account information and keep your credentials secure. Contact the team if you suspect unauthorised access to your account."],
      ["Educational and AI-assisted content", "Learning materials and AI-assisted questions or explanations may contain mistakes. Check important information against your course materials and teacher guidance. ChaptrView does not guarantee examination results. Report inaccurate or inappropriate content through Contact Us, including the chapter or question concerned."],
      ["Content and external services", "Use or upload only material you have permission to use. Access to the service does not transfer ownership of educational materials or third-party content. External sites and sign-in services have their own terms."],
      ["Availability and privacy", <>Features may change or become temporarily unavailable. Information about personal data and account deletion is provided in the <Link className="text-blue-600 underline" to="/privacy-policy">Privacy Policy</Link>.</>],
      ["Contact", <>For service questions, content concerns, or account requests, use {contact}.</>],
    ],
  },
};

export default function PolicyPage({ kind }) {
  const policy = policies[kind];
  useEffect(() => {
    const previousTitle = document.title;
    document.title = policy.title;
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, [policy.title]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-4 sm:py-6">
      <article className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{policy.title}</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: 27 November 2026</p>
        {policy.sections.map(([heading, content]) => (
          <section key={heading} className="mt-6">
            <h2 className="text-lg font-semibold text-slate-900">{heading}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{content}</p>
          </section>
        ))}
        <PolicyLinks />
        <p className="mt-5 text-center text-sm">{contact}</p>
      </article>
    </main>
  );
}
