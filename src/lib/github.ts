import { Octokit } from "@octokit/rest";
import { Endpoints } from "@octokit/types";

export type PullRequest = Endpoints["GET /repos/{owner}/{repo}/pulls/{pull_number}"]["response"]["data"];
type IssueComment = Endpoints["GET /repos/{owner}/{repo}/issues/comments/{comment_id}"]["response"]["data"];

const AI_REVIEWER_COMMENT_TAG = "<!-- AI_REVIEWER_SUMMARY -->";

export const getAITag = (commitSha: string) => `${AI_REVIEWER_COMMENT_TAG}\n**Last Reviewed Commit:** \`${commitSha}\``;

export async function getPullRequest(octokit: Octokit, owner: string, repo: string, pull_number: number): Promise<PullRequest> {
  const { data } = await octokit.pulls.get({ owner, repo, pull_number });
  return data;
}

export async function getChangedFiles(octokit: Octokit, owner: string, repo: string, pull_number: number) {
    const { data } = await octokit.pulls.listFiles({ owner, repo, pull_number, per_page: 100 });
    return data;
}

export async function getDiff(octokit: Octokit, owner: string, repo: string, base_sha: string, head_sha: string) {
    const { data } = await octokit.repos.compareCommits({ owner, repo, base: base_sha, head: head_sha });
    // Return an array of file diffs, not one giant string
    return data.files || [];
}

export async function findPreviousReviewComment(octokit: Octokit, owner: string, repo: string, issue_number: number): Promise<IssueComment | undefined> {
    const { data: comments } = await octokit.issues.listComments({ owner, repo, issue_number });
    return comments.find(comment => comment.body?.includes(AI_REVIEWER_COMMENT_TAG));
}

export async function postComment(octokit: Octokit, owner: string, repo: string, issue_number: number, body: string, commitSha: string) {
    const taggedBody = `${body}\n\n${getAITag(commitSha)}`;
    await octokit.issues.createComment({ owner, repo, issue_number, body: taggedBody });
}

export async function updateComment(octokit: Octokit, owner: string, repo: string, comment_id: number, body: string, commitSha: string) {
    const taggedBody = `${body}\n\n${getAITag(commitSha)}`;
    await octokit.issues.updateComment({ owner, repo, comment_id, body: taggedBody });
}

export async function postReviewComments(octokit: Octokit, owner: string, repo: string, pull_number: number, comments: any[]) {
  if (comments.length > 0) {
    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number,
      comments,
      event: 'COMMENT'
    });
  }
}

export async function addLabel(octokit: Octokit, owner: string, repo: string, issue_number: number) {
    try {
        await octokit.issues.addLabels({
            owner,
            repo,
            issue_number,
            labels: ['ai-reviewed'],
        });
    } catch (error) {
        console.warn("Could not add label. Ensure the 'ai-reviewed' label exists in the repository.", error);
    }
}