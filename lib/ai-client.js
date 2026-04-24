import { loadEnv } from './loadenv.js';
import { getGitDiff, isGitProject } from './git-utils.js';
import ora from 'ora';
loadEnv();

export function getAIConfig() {
  return {
    apiKey: process.env.AI_COMMIT_API_KEY,
    baseURL: process.env.AI_COMMIT_BASE_URL,
    model: process.env.AI_COMMIT_MODEL || 'minimax-m2.5-free'
  };
}

async function callAI(messages, options = {}) {
  const config = getAIConfig();
  
  if (!config.apiKey || !config.baseURL) {
    throw new Error('Missing AI_COMMIT_API_KEY or AI_COMMIT_BASE_URL');
  }

  const endpoint = `${config.baseURL}${config.baseURL.endsWith('/v1') ? '' : '/v1'}/chat/completions`;
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
      'User-Agent': 'AI-Commit/1.0'
    },
    body: JSON.stringify({
      model: options.model || config.model,
      messages,
      temperature: options.temperature ?? 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

function extractContent(data) {
  if (data.choices && data.choices[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  }
  throw new Error('Invalid response format');
}

function extractCommitMessage(content) {
  if (!content) return '';
  
  let cleaned = content.trim()
    .replace(/^```\w*\s*\n?/g, '')
    .replace(/\n?```$/g, '')
    .trim();
  
  const commitPattern = /^(feat|fix|docs|style|refactor|test|chore|perf)(?::\s*.+)$/m;
  const match = cleaned.match(commitPattern);
  
  if (match) return match[0].trim();
  
  return cleaned.split('\n')[0].trim();
}


export async function getCommitMessage() {
      const spinner = ora('Generating commit message...').start();
      if (!isGitProject()) {
        spinner.fail('Error: Not a Git project');
        process.exit(1);
      }
  try {
    const diff = getGitDiff();
    if (!diff) {
      console.log('No changes detected');
      return;
    }

    const messages = [
      {
        role: 'system',
        content: 'Generate a concise git commit message. Output only the message in format "type: description", following conventional commits. No code blocks, no explanations.'
      },
      {
        role: 'user',
        content: `Generate a commit message for this diff:\n${diff}`
      }
    ];

    const data = await callAI(messages);
    const content = extractContent(data);
    const commitMessage = extractCommitMessage(content);
    spinner.succeed('Commit message generated successfully');
    return commitMessage;
 } catch (error) {
    console.error('Error:', error.message);
    spinner.fail('Error generating commit message');
  }
}