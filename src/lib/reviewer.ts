import { getInstallationOctokit } from './github-app';
import { getPullRequest, getDiff, findPreviousReviewComment, postComment, updateComment, addLabel } from './github';
// Import the new agentic workflow functions
import { generateAgenticReview, answerQuestion } from './openai';

export async function reviewPullRequest(payload: any) {
  const installationId = payload.installation.id;
  const octokit = await getInstallationOctokit(installationId);

  const pr = payload.pull_request;
  const owner = payload.repository.owner.login;
  const repo = payload.repository.name;
  const pull_number = pr.number;
  const headSha = pr.head.sha;

  console.log(`Starting AGENTIC review for PR #${pull_number} in ${owner}/${repo}`);

  const previousComment = await findPreviousReviewComment(octokit, owner, repo, pull_number);
  const lastReviewedSha = previousComment?.body?.match(/Last Reviewed Commit: `(.*)`/)?.[1];
  const baseSha = lastReviewedSha || pr.base.sha;

  const diffFiles = await getDiff(octokit, owner, repo, baseSha, headSha);
  const fullDiffText = diffFiles.map(file => file.patch || '').join('\n');

  if (!fullDiffText.trim()) {
    console.log("No new diff found since last review. Skipping review.");
    return;
  }
  
  // --- CALL THE NEW AGENTIC WORKFLOW ---
  const detailedReview = await generateAgenticReview(fullDiffText, pr.title, pr.body || "");

  // Post or Update the review comment
  if (previousComment) {
    await updateComment(octokit, owner, repo, previousComment.id, detailedReview, headSha);
  } else {
    await postComment(octokit, owner, repo, pull_number, detailedReview, headSha);
  }

  await addLabel(octokit, owner, repo, pull_number);

  console.log(`Finished AGENTIC review for PR #${pull_number}`);
}

export async function handleMention(payload: any) {
    const installationId = payload.installation.id;
    const octokit = await getInstallationOctokit(installationId);

    const owner = payload.repository.owner.login;
    const repo = payload.repository.name;
    const issue_number = payload.issue.number;

    const pr = await getPullRequest(octokit, owner, repo, issue_number);
    const diffFiles = await getDiff(octokit, owner, repo, pr.base.sha, pr.head.sha);
    const context = diffFiles.map(file => `File: ${file.filename}\n${file.patch}`).join('\n\n');

    const question = payload.comment.body.replace('@ai-reviewer', '').trim();
    
    // Call the new agentic Q&A function
    const answer = await answerQuestion(question, context);
    
    const replyBody = `> ${question}\n\n${answer}`;
    await octokit.issues.createComment({ owner, repo, issue_number, body: replyBody });
}