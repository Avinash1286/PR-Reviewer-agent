import { reviewPullRequest, handleMention } from '../../../lib/reviewer';
import { verifyWebhookSignature } from '../../../lib/github-app';

export async function POST(req: Request) {
  const signature = req.headers.get('x-hub-signature-256');
  if (!signature) {
    return new Response('No signature found', { status: 401 });
  }

  const payloadText = await req.text();
  
  // Verify the webhook signature to ensure the request is from GitHub
  try {
    if (!await verifyWebhookSignature(payloadText, signature)) {
      return new Response('Invalid signature', { status: 401 });
    }
  } catch (error) {
    return new Response('Invalid signature format', { status: 400 });
  }

  const payload = JSON.parse(payloadText);
  const event = req.headers.get('x-github-event');
  
  console.log(`Received event: ${event}`);

  try {
    if (event === 'pull_request' && ['opened', 'synchronize', 'reopened'].includes(payload.action)) {
        await reviewPullRequest(payload);
    } else if (event === 'issue_comment' && payload.action === 'created' && payload.comment.body.includes('@ai-reviewer')) {
        await handleMention(payload);
    }
  } catch (error) {
    console.error(`Error handling event: ${event}`, error);
    return new Response('Internal Server Error', { status: 500 });
  }

  return new Response('OK', { status: 200 });
}

export async function GET() {
  return new Response('Webhook is active. Ready to receive POST requests from GitHub.', { status: 200 });
}