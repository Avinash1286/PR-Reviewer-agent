// This file can be expanded with more specific types as needed.
export interface GitHubUser {
  login: string;
  id: number;
}

export interface PullRequest {
  number: number;
  title: string;
  user: GitHubUser;
  body: string;
  state: 'open' | 'closed';
  created_at: string;
  updated_at: string;
  head: {
    sha: string;
  };
  base: {
    sha: string;
    repo: {
      name: string;
      owner: {
        login: string;
      };
    };
  };
}