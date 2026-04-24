import { readFileSync, existsSync } from 'fs';

/**
 * 加载环境变量（最简版）
 * 逻辑：优先用系统的，没有就找 .env.local 或 .env
 */
export function loadEnv() {
  // 要查找的文件
  const envFiles = ['.env.local', '.env'];
  
  for (const file of envFiles) {
    if (!existsSync(file)) continue;
    
    try {
      const content = readFileSync(file, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach(line => {
        if (!line.trim() || line.startsWith('#')) return;
        
        const eqIndex = line.indexOf('=');
        if (eqIndex === -1) return;
        
        const key = line.substring(0, eqIndex).trim();
        let value = line.substring(eqIndex + 1).trim();
        
        // 如果系统已有，跳过
        if (process.env[key]) return;
        
        // 去掉引号
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.substring(1, value.length - 1);
        }
        
        process.env[key] = value;
      });
      
    //   console.log(`✓ 从 ${file} 加载了环境变量`);
      return;
    } catch (err) {
      console.warn(`⚠️  ${file} 读取失败:`, err.message);
    }
  }
}