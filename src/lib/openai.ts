import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================================================
// AGENTIC ARCHITECTURE: Multi-step reasoning with specialized agents
// ============================================================================

interface AnalysisContext {
  diff: string;
  prTitle: string;
  prBody: string;
  codeComplexity?: 'simple' | 'moderate' | 'complex';
  hasSequenceLogic?: boolean;
  keyComponents?: string[];
  primaryChangeType?: 'feature' | 'bugfix' | 'refactor' | 'docs' | 'dependencies';
}

interface ReviewResult {
  walkthrough: string;
  changes: string;
  effort: string;
  premergeChecks: string;
  poem: string;
}

// ============================================================================
// AGENT 1: Analysis Agent - Understands the PR context
// ============================================================================

async function analyzeCodeContext(context: AnalysisContext): Promise<AnalysisContext> {
  console.log("Agent 1: Analyzing code context...");
  const prompt = `
You are an expert code analyst. Analyze this pull request and provide structured insights.

PR Title: ${context.prTitle}
PR Description: ${context.prBody}

Diff (first 2000 chars):
${context.diff.substring(0, 2000)}

Provide a JSON response with:
{
  "codeComplexity": "simple" | "moderate" | "complex",
  "hasSequenceLogic": boolean (true if there are API calls, service interactions, or multi-step workflows),
  "keyComponents": ["component1", "component2"],
  "primaryChangeType": "feature" | "bugfix" | "refactor" | "docs" | "dependencies"
}
`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a code analysis expert. Respond only with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    console.log("Agent 1: Analysis complete.", analysis);
    
    return {
      ...context,
      codeComplexity: analysis.codeComplexity,
      hasSequenceLogic: analysis.hasSequenceLogic,
      keyComponents: analysis.keyComponents,
      primaryChangeType: analysis.primaryChangeType
    };
  } catch (error) {
    console.error("Error in Agent 1 (analyzeCodeContext):", error);
    // Return original context on error to allow other agents to proceed
    return context;
  }
}

// ============================================================================
// AGENT 2: Review Generator with Self-Reflection
// ============================================================================

async function generateInitialReview(context: AnalysisContext): Promise<string> {
    console.log("Agent 2 (Step 1): Generating initial review...");
    const complexityGuidance = {
        simple: 'Keep the review concise and focused on key changes.',
        moderate: 'Provide moderate detail with emphasis on architectural decisions.',
        complex: 'Provide comprehensive analysis with deep technical insights.'
    };

    const prompt = `
You are an expert AI code reviewer. Generate a structured review for this pull request.

Context Analysis:
- Complexity: ${context.codeComplexity || 'unknown'}
- Primary Change Type: ${context.primaryChangeType || 'unknown'}
- Key components: ${context.keyComponents?.join(', ') || 'N/A'}

Guidance: ${complexityGuidance[context.codeComplexity || 'moderate']}

PR Title: ${context.prTitle}
PR Body: ${context.prBody}

Diff:
\`\`\`diff
${context.diff}
\`\`\`

Generate a review with these sections:
1. **## Walkthrough** - High-level summary of the change's purpose and impact.
2. **## Changes** - A markdown table detailing changes file-by-file.
3. **## Estimated code review effort** - Score (1-5), time estimate, and a strong justification.
4. **## Pre-merge checks** - Analyze PR title/description quality and provide actionable feedback.
5. **## Poem** - A creative 4-line poem about the changes.

Focus on actionable insights, not just a description of the diff.
`;

    const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
    });

    return response.choices[0].message.content || '';
}

async function critiqueAndImprove(initialReview: string, context: AnalysisContext): Promise<ReviewResult> {
    console.log("Agent 2 (Step 2): Critiquing the initial review...");
    const critiquePrompt = `
You are a senior code review auditor. Critique this AI-generated review based on the provided code context. Identify missing security considerations, performance implications, potential edge cases, and unclear explanations.

Original Review:
${initialReview}

Code Context:
- Complexity: ${context.codeComplexity}
- Change Type: ${context.primaryChangeType}
- Key components: ${context.keyComponents?.join(', ')}

Provide specific improvements as JSON. If no improvements are needed, provide empty arrays.
{
  "missingSecurityIssues": ["e.g., Lack of input sanitization for XYZ"],
  "performanceConsiderations": ["e.g., Potential N+1 query in the new loop"],
  "edgeCases": ["e.g., What happens if the input array is empty?"],
  "clarificationsNeeded": ["e.g., The 'Changes' section for file.js is too vague"]
}
`;

    const critiqueResponse = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'system', content: 'You are a code review quality auditor. Respond with valid JSON.' }, { role: 'user', content: critiquePrompt }],
        temperature: 0.2,
        response_format: { type: 'json_object' }
    });

    const critique = JSON.parse(critiqueResponse.choices[0].message.content || '{}');
    console.log("Agent 2 (Step 2): Critique complete.", critique);

    const improvePrompt = `
You are an expert AI code reviewer. An initial review has been drafted and then critiqued. Your task is to generate a final, improved version of the review that incorporates all the feedback from the critique.

Critique:
${JSON.stringify(critique, null, 2)}

Original Review:
${initialReview}

Generate the final, improved version. Ensure you seamlessly integrate the feedback into the relevant sections (e.g., security issues into 'Pre-merge checks'). Maintain the original structure:
1. ## Walkthrough
2. ## Changes
3. ## Estimated code review effort
4. ## Pre-merge checks
5. ## Poem
`;

    const improvedResponse = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: improvePrompt }],
        temperature: 0.5,
    });

    const improvedContent = improvedResponse.choices[0].message.content || initialReview;
    return parseReviewSections(improvedContent);
}

function parseReviewSections(content: string): ReviewResult {
    // This simple parsing is usually sufficient for LLM-generated markdown
    const sections: ReviewResult = { walkthrough: '', changes: '', effort: '', premergeChecks: '', poem: '' };
    sections.walkthrough = content.split('## Walkthrough')[1]?.split('## Changes')[0]?.trim() || '';
    sections.changes = content.split('## Changes')[1]?.split('## Estimated code review effort')[0]?.trim() || '';
    sections.effort = content.split('## Estimated code review effort')[1]?.split('## Pre-merge checks')[0]?.trim() || '';
    sections.premergeChecks = content.split('## Pre-merge checks')[1]?.split('## Poem')[0]?.trim() || '';
    sections.poem = content.split('## Poem')[1]?.trim() || '';
    return sections;
}

// ============================================================================
// AGENT 3: Diagram Generator with Validation
// ============================================================================

async function generateSequenceDiagram(context: AnalysisContext): Promise<string> {
  console.log("Agent 3: Evaluating and generating sequence diagram...");
  if (!context.hasSequenceLogic) {
    console.log("Agent 3: Skipping diagram (no sequence logic).");
    return 'NO_DIAGRAM';
  }

  const prompt = `
You are an expert in Mermaid sequence diagrams. Analyze this diff.
If the changes introduce a clear sequence of events (e.g., API calls, function call chains), generate the Mermaid syntax.
If a diagram is NOT applicable, respond ONLY with the string "NO_DIAGRAM".
Otherwise, provide ONLY the Mermaid sequence diagram syntax, starting with \`sequenceDiagram\`. Do not include explanations or markdown formatting.

Diff:
\`\`\`diff
${context.diff}
\`\`\`
`;

  const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
  });

  const diagram = response.choices[0].message.content?.trim() || 'NO_DIAGRAM';
  console.log(`Agent 3: Diagram generation result: ${diagram === 'NO_DIAGRAM' ? 'Not applicable' : 'Generated'}`);
  return diagram;
}

// ============================================================================
// AGENT 4: Question Answering Agent
// ============================================================================
export async function answerQuestion(question: string, diff: string): Promise<string> {
    console.log("Agent 4: Answering question...");
    const context: AnalysisContext = { diff, prTitle: '', prBody: '' }; // Create minimal context

    const relevantContextPrompt = `
Extract only the parts of this diff that are relevant to answering the question: "${question}"
Respond with only the relevant code excerpts.

Diff:
${diff.substring(0, 4000)}
`;
    const contextResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: relevantContextPrompt }],
    });
    const relevantContext = contextResponse.choices[0].message.content || diff.substring(0, 2000);

    const answerPrompt = `
You are a helpful code review assistant. Answer the following question based on the provided context.

Question: ${question}

Relevant Code Context:
${relevantContext}

Provide a clear, technical answer.
`;
    const answerResponse = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: answerPrompt }],
    });

    return answerResponse.choices[0].message.content || "I couldn't answer the question with the provided context.";
}

// ============================================================================
// MAIN ORCHESTRATOR - Combines all agents
// ============================================================================
export async function generateAgenticReview(diff: string, prTitle: string, prBody: string): Promise<string> {
  try {
    // Step 1: Analysis Agent provides initial context
    const context = await analyzeCodeContext({ diff, prTitle, prBody });
    
    // Step 2 & 3: Run Review and Diagram agents in parallel
    const [reviewResult, diagramResult] = await Promise.all([
      critiqueAndImprove(await generateInitialReview(context), context),
      generateSequenceDiagram(context),
    ]);
    
    // Step 4: Assemble the final markdown
    let finalReview = `## Walkthrough\n${reviewResult.walkthrough}\n\n`;
    finalReview += `## Changes\n${reviewResult.changes}\n\n`;
    
    if (diagramResult !== 'NO_DIAGRAM') {
      finalReview += `## Sequence Diagram\n\`\`\`mermaid\n${diagramResult}\n\`\`\`\n\n`;
    }
    
    finalReview += `## Estimated code review effort\n${reviewResult.effort}\n\n`;
    finalReview += `## Pre-merge checks\n${reviewResult.premergeChecks}\n\n`;
    finalReview += `## Poem\n${reviewResult.poem}\n`;
    
    return finalReview;
  } catch (error) {
    console.error("Error in agentic review generation orchestrator:", error);
    return "Error: Could not generate a detailed agentic review.";
  }
}