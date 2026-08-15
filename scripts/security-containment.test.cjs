const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

function source(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

test('certificate errors always fail closed', () => {
  const code = source('packages/main/src/services/cert-handler.ts');
  assert.doesNotMatch(code, /callback\(true\)/);
  assert.doesNotMatch(code, /endsWith\('\.(?:gov|mil|edu)\.gh'\)/);
  assert.match(code, /event\.preventDefault\(\)/);
  assert.match(code, /callback\(false\)/);
});

test('global permission and response-header weakening is absent', () => {
  const code = source('packages/main/src/main.ts');
  assert.doesNotMatch(code, /keysToRemove[\s\S]*cross-origin-opener-policy/i);
  assert.doesNotMatch(code, /ALLOWED_PERMISSIONS/);
  assert.doesNotMatch(code, /callback\(true\)/);
  assert.match(code, /setPermissionCheckHandler\(\(\) => false\)/);
});

test('agent workflows are absent from the production registration graph', () => {
  const handlers = source('packages/main/src/ipc/handlers.ts');
  assert.doesNotMatch(handlers, /registerAgentWorkflowHandlers/);
});

test('private browsing entry point is disabled at the main-process boundary', () => {
  const code = source('packages/main/src/ipc/handlers.ts');
  assert.match(code, /Private browsing is disabled pending isolation verification/);
  assert.doesNotMatch(code, /partition: 'private-' \+ Date\.now\(\)/);
});

test('legacy identity and shared-secret administration fail closed', () => {
  const govchat = source('worker/src/routes/govchat.ts');
  const messaging = source('worker/src/routes/messaging.ts');
  const health = source('worker/src/routes/health.ts');
  const downloads = source('worker/src/routes/downloads.ts');
  const workerIndex = source('worker/src/index.ts');

  assert.match(govchat, /GOVCHAT_IDENTITY_NOT_CONFIGURED/);
  assert.match(messaging, /MESSAGING_IDENTITY_NOT_CONFIGURED/);
  assert.match(health, /DEVICE_ENROLLMENT_NOT_CONFIGURED/);
  assert.match(downloads, /ADMIN_RESET_DISABLED/);
  assert.match(workerIndex, /GOVCHAT_IDENTITY_NOT_CONFIGURED/);
  assert.doesNotMatch(health, /DEVICE_REGISTRATION_SECRET/);
  assert.doesNotMatch(downloads, /DEVICE_REGISTRATION_SECRET/);
});

test('football data credential is environment-only and fails closed', () => {
  const govchat = source('worker/src/routes/govchat.ts');
  const env = source('worker/src/types.ts');

  assert.match(env, /FOOTBALL_API_KEY\?: string/);
  assert.doesNotMatch(env, /DEVICE_REGISTRATION_SECRET/);
  assert.match(govchat, /c\.env\.FOOTBALL_API_KEY/);
  assert.match(govchat, /Football data is not configured/);
  assert.doesNotMatch(govchat, /const FOOTBALL_API_KEY\s*=/);
});

test('unverified alpha features have no active UI entry points', () => {
  const menu = source('packages/renderer/src/components/Browser/BrowserMenu.tsx');
  const navigation = source('packages/renderer/src/components/Browser/NavigationBar.tsx');
  const commands = source('packages/renderer/src/hooks/useChromeCommand.ts');
  const tabs = source('packages/main/src/ipc/tabs.ts');
  const offline = source('packages/renderer/src/features/definitions/offline-library.ts');
  const dataMeter = source('packages/renderer/src/features/definitions/data-saver.ts');

  assert.doesNotMatch(menu, /newPrivateWindow|Save Page Offline/);
  assert.doesNotMatch(navigation, /newPrivateWindow/);
  assert.doesNotMatch(commands, /newPrivateWindow/);
  assert.doesNotMatch(tabs, /sendCmd\('new-private-window'\)/);
  assert.match(offline, /defaultEnabled: false/);
  assert.match(offline, /Offline page capture is unavailable/);
  assert.doesNotMatch(dataMeter, /toggleLiteMode|Toggle lite mode/);
});
test('sensitive alpha features are absent from the active renderer graph', () => {
  const features = source('packages/renderer/src/features/index.ts');
  const content = source('packages/renderer/src/components/Content/ContentArea.tsx');
  const app = source('packages/renderer/src/App.tsx');
  const tabs = source('packages/main/src/ipc/tabs.ts');

  assert.doesNotMatch(features, /definitions\/(?:ghana-card|messenger|mobile-money)/);
  assert.doesNotMatch(app, /GovChatPanel|IdentityPanel|MobileMoneyPanel|PasswordSavePrompt/);
  assert.match(content, /tabUrl === 'os-browser:\/\/offline'[\s\S]*return <HelpPage/);
  assert.match(content, /tabUrl === 'os-browser:\/\/passwords'[\s\S]*return <HelpPage/);
  assert.match(tabs, /Password storage and autofill are disabled/);
  assert.doesNotMatch(tabs, /ipcMain\.handle\('password:autofill'[\s\S]{0,500}executeJavaScript/);
});

test('packaging preserves notices and rejects unsigned releases', () => {
  const config = source('electron-builder.yml');
  const afterPack = source('scripts/afterPack.js');
  const workflow = source('.github/workflows/desktop-ci.yml');
  const mobileWorkflow = source('.github/workflows/mobile-ci.yml');
  const verifier = source('scripts/verify-windows-package.cjs');

  assert.match(config, /forceCodeSigning: true/);
  assert.match(config, /verifyUpdateCodeSignature: true/);
  assert.doesNotMatch(config, /!\*\*\/LICENSE/);
  assert.doesNotMatch(afterPack, /unlinkSync\(licensesFile\)/);
  assert.match(afterPack, /Preserve LICENSES\.chromium\.html/);
  assert.match(workflow, /EXPECTED_WINDOWS_SIGNER_SUBJECT/);
  assert.match(workflow, /EXPECTED_WINDOWS_SIGNER_THUMBPRINT/);
  assert.match(verifier, /TimeStamperCertificate/);
  assert.match(verifier, /Expected signer subject/);
  assert.match(verifier, /Expected signer thumbprint/);

  for (const workflowSource of [workflow, mobileWorkflow]) {
    const actionRefs = [...workflowSource.matchAll(/uses:\s+([^\s#]+)/g)].map((match) => match[1]);
    assert.ok(actionRefs.length > 0, 'workflow must use at least one external Action');
    for (const actionRef of actionRefs) {
      assert.match(actionRef, /@[a-f0-9]{40}$/i, `Action must be pinned to an immutable commit: ${actionRef}`);
    }
  }
});
test('legacy tokens, Vault capture, and agent workflows are disabled at boundaries', () => {
  const auth = source('worker/src/middleware/auth.ts');
  const handlers = source('packages/main/src/ipc/handlers.ts');
  const tabs = source('packages/main/src/ipc/tabs.ts');
  const features = source('packages/renderer/src/features/index.ts');
  const app = source('packages/renderer/src/App.tsx');
  const main = source('packages/main/src/main.ts');

  assert.match(auth, /AI_DEVICE_IDENTITY_NOT_CONFIGURED/);
  assert.doesNotMatch(auth, /SESSIONS\.get|device:\$\{token\}/);
  assert.doesNotMatch(handlers, /registerVaultHandlers|registerAgentWorkflowHandlers/);
  assert.match(tabs, /INTERACTION_VAULT_ENABLED = false/);
  assert.doesNotMatch(features, /definitions\/vault/);
  assert.doesNotMatch(app, /useVaultStore|vaultAutoCleanup/);
  assert.ok(main.indexOf('setPermissionRequestHandler') < main.indexOf('createWindow();'));
});
test('desktop and mobile clients contain no reusable enrollment secret', () => {
  const desktop = source('packages/main/src/net/cloudflare.ts');
  const mobile = source('os-browser-mobile/src/screens/AskOzzyScreen.tsx');
  const formerSecret = ['os', 'mini', 'device', 'reg', '2026'].join('-');

  assert.doesNotMatch(desktop, new RegExp(formerSecret));
  assert.doesNotMatch(mobile, new RegExp(formerSecret));
  assert.doesNotMatch(desktop, /DEVICE_SECRET/);
  assert.doesNotMatch(mobile, /DEVICE_SECRET/);
  assert.match(desktop, /Device enrollment is not configured/);
  assert.match(mobile, /secure device enrollment is being configured/);
});
