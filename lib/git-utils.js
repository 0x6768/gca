import { execSync } from 'child_process';

export function getGitDiff() {
  return execSync('git -c core.safecrlf=false -c color.ui=never --no-pager diff', {
    encoding: 'utf8'
  }).toString().trim();
}
// 检测是否是Git项目
export function isGitProject() {
  try {
    execSync('git rev-parse --git-dir', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore']  // 忽略 stderr
    });
    return true;
  } catch (error) {
    return false;
  }
}