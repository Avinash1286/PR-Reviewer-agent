# 🎉 AI PR Reviewer - A Complete Guide

Welcome to the AI PR Reviewer! This fully functional application uses OpenAI's GPT-4o models to automatically review GitHub Pull Requests, providing summaries, line-by-line feedback, and interactive Q&A.

## ✅ Core Features

-   **Automated PR Summaries**: Generates a high-level summary, file-by-file breakdown, and release notes using GPT-4o-mini.
-   **Intelligent Line-by-Line Review**: Uses GPT-4o to analyze code for logic, security, performance, and best practices, posting inline comments.
-   **Incremental Reviews**: The bot is stateful. It only reviews new changes on subsequent pushes, saving on API costs and reducing noise.
-   **Interactive Q&A**: Mention `@ai-reviewer` in a PR comment to ask questions about the code.
-   **Secure & Scalable**: Built as a proper GitHub App, ensuring secure authentication and the ability to install on any repository you choose.
-   **Configurable**: Ignore specific file paths (e.g., lockfiles, markdown) via an environment variable.
-   **Ready to Deploy**: Optimized for a seamless deployment experience on Vercel.

## 🛠️ Tech Stack

-   **Framework**: Next.js 15 (App Router)
-   **Language**: TypeScript
-   **AI Models**: GPT-4o-mini & GPT-4o (OpenAI)
-   **APIs**: GitHub REST API via `@octokit/app`
-   **Deployment**: Vercel

---

## 🚀 Setup and Deployment Guide

Follow these steps carefully to get your AI Reviewer operational.

### **Step 1: Create Your GitHub App**

This app authenticates using a GitHub App, which is more secure than a personal token.

1.  **Navigate to GitHub App Settings**:
    *   Go to your GitHub **Settings**.
    *   Click on **Developer settings** in the left sidebar.
    *   Click on **GitHub Apps**, then click the **New GitHub App** button.

2.  **Fill in App Details**:
    *   **GitHub App name**: Give it a unique name (e.g., "CodeWise AI Reviewer"). Note this name, especially the URL-friendly version.
    *   **Homepage URL**: You can use your repository URL for now.
    *   **Webhook URL**: For now, you can use a placeholder like `https://example.com`. We will update this with your actual deployment URL later.
    *   **Webhook secret**: Click **Generate a secret**. Copy this secret and save it immediately. You will need it for your environment variables.

3.  **Set Repository Permissions**:
    *   Scroll down to the "Permissions" section.
    *   Grant the following permissions:
        *   **Pull requests**: `Read & write` (To read PRs, post comments, and create reviews).
        *   **Contents**: `Read-only` (To read the files in the PR).

4.  **Subscribe to Events**:
    *   Scroll down to the "Subscribe to events" section.
    *   Check the following events:
        *   **Pull request**
        *   **Issue comment**

5.  **Create and Save App**:
    *   Click **Create GitHub App**.
    *   You will be redirected to your app's page. You'll see your **App ID**. Copy and save it.

6.  **Generate a Private Key**:
    *   On your app's page, scroll down and click **Generate a private key**.
    *   A `.pem` file will be downloaded. **Treat this file like a password**. You will need its contents for your environment variables.

### **Step 2: Set Up the Project Locally**

1.  **Clone the Repository**:
    ```bash
    # Create the project directory and navigate into it
    mkdir theavibot && cd theavibot
    ```

2.  **Create Project Files**: Create all the files listed in "Part 2" and "Part 3" of this document.

3.  **Install Dependencies**:
    ```bash
    npm install
    ```

4.  **Configure Environment Variables**:
    *   Create a new file named `.env.local` in the root of your project.
    *   Copy the content from `.env.example` and fill it in with the values you saved from Step 1.

    ```
    GITHUB_APP_ID=YOUR_APP_ID
    GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nYOUR_PRIVATE_KEY_CONTENT\n-----END RSA PRIVATE KEY-----\n"
    WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET
    OPENAI_API_KEY=YOUR_OPENAI_API_KEY
    PATH_IGNORE_PATTERNS=*.lock,*.md,dist/*
    ```

    **Important**: For the `GITHUB_PRIVATE_KEY`, open the `.pem` file you downloaded, copy its entire content, and paste it inside the double quotes. Make sure it is a single line with `\n` representing the newlines.

### **Step 3: Deploy to Vercel**

1.  **Push to a Git Repository**: Push your project to a GitHub repository.
2.  **Import Project on Vercel**:
    *   Log in to your Vercel account.
    *   Click **Add New...** > **Project**.
    *   Import your GitHub repository.
3.  **Configure Environment Variables on Vercel**:
    *   In the project settings, navigate to the **Environment Variables** section.
    *   Add all the variables from your `.env.local` file. **Crucially**, ensure you copy the multi-line private key correctly.
4.  **Deploy**: Click the **Deploy** button. Once the deployment is complete, Vercel will give you a public URL (e.g., `https://your-app.vercel.app`).

### **Step 4: Finalize GitHub App Configuration**

1.  **Update Webhook URL**:
    *   Go back to your GitHub App's settings page.
    *   Update the **Webhook URL** with your Vercel deployment URL, making sure to add `/api/webhook` at the end.
    *   Example: `https://your-app.vercel.app/api/webhook`
    *   Save your changes.

### **Step 5: Install and Use the App**

1.  **Install the App**:
    *   Navigate to your GitHub App's public page.
    *   Click the **Install** button.
    *   Choose the account or organization to install it on.
    *   Select which repositories the app should have access to (**All repositories** or **Select repositories**).
2.  **Usage**:
    *   Open a new pull request in one of the enabled repositories. The review process will start automatically.
    *   To ask a question, add a comment on the PR that includes `@ai-reviewer`.

You are all set! Your AI-powered reviewer is now active.