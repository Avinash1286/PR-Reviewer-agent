import Image from "next/image";

// IMPORTANT: Replace this with the URL-friendly name of your GitHub App.
// You can find it in the URL of your app's public page: https://github.com/apps/YOUR_APP_NAME
const GITHUB_APP_NAME = "codewise-ai-reviewer"; 
const GITHUB_APP_URL = `https://github.com/apps/${GITHUB_APP_NAME}/installations/new`;

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50 text-gray-800">
      <div className="text-center p-10 border border-gray-200 rounded-xl shadow-2xl bg-white">
        <h1 className="text-5xl font-bold">AI PR Reviewer</h1>
        <p className="mt-4 text-xl text-gray-600">
          Automated, intelligent code reviews powered by OpenAI.
        </p>
        <div className="my-10">
          <Image
            src="https://raw.githubusercontent.com/actions/checkout/main/app/assets/github-mark.svg"
            alt="GitHub Logo"
            width={80}
            height={80}
            className="inline-block"
          />
        </div>
        <a 
          href={GITHUB_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-8 py-4 font-semibold text-white bg-gray-800 rounded-lg hover:bg-black transition-colors"
        >
          Install GitHub App
        </a>
        <p className="mt-6 text-sm text-gray-500">
          Install the app on your repositories to begin receiving AI-powered reviews.
        </p>
      </div>
    </main>
  );
}