import { getCommitMessage, getAIConfig } from './lib/ai-client.js';
import { loadEnv } from './lib/loadenv.js';
import { isGitProject } from './lib/git-utils.js';
import clipboard from 'clipboardy';
loadEnv();

const config = getAIConfig();
if (!config.apiKey || !config.baseURL) {
  console.error('❌ Error: Missing AI_COMMIT_API_KEY or AI_COMMIT_BASE_URL');
  process.exit(1);
}





function copyCommitMessage(commitMessage) {
    // 复制到剪贴板 需要适配windows/linux所以说不能使execSync
    clipboard.writeSync(commitMessage);
    console.log('Commit message copied to clipboard');
}

async function main() {
  if (!isGitProject()) {
    console.error('Error: Not a Git project');
    process.exit(1);
  }

  console.log('Calling AI...');
  console.log('Endpoint:', config.baseURL);
  console.log('Model:', config.model);
  // 循环 生成完后询问是否再次生成，或者直接接受本次
  while (true) {
    const commitMessage = await getCommitMessage();
    if (!commitMessage) break;
    console.log('\nCommit message:');
    console.log('📝', commitMessage);
    const response = await prompt('Are you satisfied with this commit message? (y/n)');
    if (response.toLowerCase() === 'y') copyCommitMessage(commitMessage);
  }
  console.log("\n希望再次与你相见");
  process.exit(0);
}   


main();