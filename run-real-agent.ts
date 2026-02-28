/**
 * REAL Bug Fix Agent — runs the actual Claude API to fix and verify a bug.
 * This is NOT a simulation. Every API call is real.
 */

import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = 'claude-sonnet-4-5-20250929';
const WORKSPACE = '/Users/saitejteratipally/Desktop/extesion/test-react-app';
const BUG_DESC = 'Counter reset button does not reset the count to zero. After incrementing to 5 and clicking reset, the counter stays at 5.';

const client = new Anthropic({ apiKey: API_KEY });

function log(msg: string) {
  console.log(msg);
}

async function main() {
  log('');
  log('╔══════════════════════════════════════════════════════════════╗');
  log('║   🤖 Bug Fix Agent v2.0 — REAL Two-Agent System            ║');
  log('║   This is NOT a simulation. All API calls are real.         ║');
  log('╚══════════════════════════════════════════════════════════════╝');
  log('');
  log(`  Bug: ${BUG_DESC}`);
  log(`  Model: ${MODEL}`);
  log('');

  // ═══ AGENT 1: BUG FIXER ═══
  log('══════════════════════════════════════════════════════════════');
  log('  🔧 AGENT 1: BUG FIXER');
  log('══════════════════════════════════════════════════════════════');
  log('');

  // Phase 0: Read context
  log('  📖 Reading codebase context...');
  const contextCandidates = [
    path.join(WORKSPACE, 'codebase-context.md'),
    path.join(WORKSPACE, 'test-context.md'),
    path.join(WORKSPACE, 'ARCHITECTURE.md'),
  ];
  let contextContent = '';
  let contextPath = '';
  for (const candidate of contextCandidates) {
    if (fs.existsSync(candidate)) {
      contextContent = fs.readFileSync(candidate, 'utf-8');
      contextPath = candidate;
      break;
    }
  }
  if (contextPath) {
    log(`  ✅ Found: ${path.basename(contextPath)}`);
    log(`  📄 Context: ${contextContent.split('\n').length} lines`);
  } else {
    log('  ⚠️  No context file found, proceeding without it.');
  }

  // Phase 0.5: Read the bugged file
  log('');
  log('  🔍 Reading source file...');
  const buggedFile = path.join(WORKSPACE, 'public', 'index.html');
  const buggedContent = fs.readFileSync(buggedFile, 'utf-8');
  log(`  ✅ Read: public/index.html (${buggedContent.length} chars)`);
  log('');

  // Phase 1: Ask Claude to generate a fix
  log('  🧠 Asking Claude to analyze the bug and generate a fix...');
  log('  ⏳ Calling Claude API (this is a REAL API call)...');

  const fixResponse = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: `You are an expert software engineer. Fix this bug.

## Bug Description
${BUG_DESC}

## Codebase Context
${contextContent || 'No context file available.'}

## Source File: public/index.html
\`\`\`html
${buggedContent}
\`\`\`

## Instructions
1. Find the root cause of the bug
2. Produce the MINIMAL fix
3. Return a JSON object:
{
  "explanation": "explanation of root cause and fix",
  "approach": "one-sentence summary",
  "diff": "show the specific lines changed in diff format",
  "modifiedContent": "...COMPLETE file content with fix applied..."
}
Output ONLY the JSON object.`
    }],
  });

  const fixText = fixResponse.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map(b => b.text).join('\n');

  log(`  ✅ Claude responded! (${fixResponse.usage.output_tokens} tokens)`);
  log('');

  // Parse the fix
  let fixData: any;
  try {
    const jsonMatch = fixText.match(/\{[\s\S]*\}/);
    fixData = JSON.parse(jsonMatch![0]);
  } catch (e) {
    log('  ❌ Failed to parse Claude response. Raw response:');
    log(fixText.substring(0, 500));
    process.exit(1);
  }

  log(`  💡 Root cause: ${fixData.explanation.substring(0, 200)}`);
  log(`  🔧 Approach: ${fixData.approach}`);
  log('');
  log('  ┌─ Diff ────────────────────────────────────────────────────');
  const diffLines = (fixData.diff || '').split('\n').slice(0, 10);
  for (const line of diffLines) {
    log(`  │ ${line}`);
  }
  log('  └──────────────────────────────────────────────────────────');
  log('');

  // Phase 2: Apply the fix
  log('  📝 Applying fix to public/index.html...');
  const fixedFilePath = path.join(WORKSPACE, 'public', 'index.html');

  // Backup
  const backupContent = fs.readFileSync(fixedFilePath, 'utf-8');

  // Write the fixed content
  if (fixData.modifiedContent) {
    fs.writeFileSync(fixedFilePath, fixData.modifiedContent, 'utf-8');
    log('  ✅ Fix applied!');
  } else {
    log('  ⚠️  No modified content in response, using existing fixed file');
  }
  log('');

  // ═══ HANDOFF ═══
  log('  ─── Handing off to Verification Agent ───');
  log('');

  // ═══ AGENT 2: VERIFIER ═══
  log('══════════════════════════════════════════════════════════════');
  log('  🔬 AGENT 2: VERIFICATION');
  log('══════════════════════════════════════════════════════════════');
  log('');

  // Phase 3a: Generate a Playwright test using Claude
  log('  📝 Asking Claude to generate a Playwright test...');
  log('  ⏳ Calling Claude API (REAL)...');

  const testResponse = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `Generate a Playwright test that verifies this bug fix:

Bug: ${BUG_DESC}

The app runs at http://localhost:3000. The counter has these data-testid attributes:
- counter-increment: increment button
- counter-decrement: decrement button
- counter-reset: reset button
- counter-value: displays the count

Write a Playwright test using @playwright/test that:
1. Goes to http://localhost:3000
2. Clicks increment 5 times
3. Verifies counter shows "5"
4. Clicks reset
5. Verifies counter shows "0"

Output ONLY the TypeScript code, no explanation.`
    }],
  });

  const testCode = testResponse.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map(b => b.text).join('\n');

  log(`  ✅ Test generated! (${testResponse.usage.output_tokens} tokens)`);
  log('');

  // Extract code from response
  let cleanTestCode = testCode;
  const codeMatch = testCode.match(/```(?:typescript|ts)?\s*([\s\S]*?)```/);
  if (codeMatch) {
    cleanTestCode = codeMatch[1].trim();
  }

  // Write the test
  const testDir = path.join(WORKSPACE, 'tests', 'generated');
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }
  const testPath = path.join(testDir, 'real-fix-verification.spec.ts');
  fs.writeFileSync(testPath, cleanTestCode, 'utf-8');

  // Show first few lines
  const testLines = cleanTestCode.split('\n').slice(0, 12);
  log('  ┌─ tests/generated/real-fix-verification.spec.ts ────────');
  for (const line of testLines) {
    log(`  │ ${line}`);
  }
  log('  │ ...');
  log('  └──────────────────────────────────────────────────────────');
  log('');

  // Phase 3b: Run the test with Playwright
  log('  🎬 Running Playwright test with video recording...');
  log('  ⏳ This is a REAL browser test...');
  log('');

  try {
    const output = execSync(
      `npx playwright test tests/generated/real-fix-verification.spec.ts --reporter=list`,
      {
        cwd: WORKSPACE,
        encoding: 'utf-8',
        timeout: 30000,
        env: { ...process.env, ANTHROPIC_API_KEY: API_KEY },
      }
    );
    log(output);
    log('  ✅ Test PASSED!');
  } catch (err: any) {
    log('  ❌ Test output:');
    log(err.stdout || '');
    log(err.stderr || '');

    // Restore backup
    fs.writeFileSync(fixedFilePath, backupContent, 'utf-8');
    log('  🔄 Rolled back fix.');
  }

  log('');

  // Collect artifacts
  log('  ━━━ Artifacts ━━━');
  const resultsDir = path.join(WORKSPACE, 'test-results');
  if (fs.existsSync(resultsDir)) {
    const videos = findFiles(resultsDir, ['.webm', '.mp4']);
    const screenshots = findFiles(resultsDir, ['.png', '.jpg']);
    for (const v of videos.slice(0, 3)) {
      const size = (fs.statSync(v).size / 1024).toFixed(0);
      log(`  📹 ${path.relative(WORKSPACE, v)} (${size} KB)`);
    }
    for (const s of screenshots.slice(0, 3)) {
      const size = (fs.statSync(s).size / 1024).toFixed(0);
      log(`  📸 ${path.relative(WORKSPACE, s)} (${size} KB)`);
    }
  }

  log('');
  log('╔══════════════════════════════════════════════════════════════╗');
  log('║   ✅ REAL Bug Fix Agent — Complete                          ║');
  log('║   All API calls were real. All tests ran in a real browser. ║');
  log('╚══════════════════════════════════════════════════════════════╝');
}

function findFiles(dir: string, extensions: string[]): string[] {
  const results: string[] = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...findFiles(full, extensions));
      } else if (extensions.some(ext => entry.name.endsWith(ext))) {
        results.push(full);
      }
    }
  } catch { /* ignore */ }
  return results;
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
