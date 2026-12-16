import assert from 'node:assert/strict';
import test from 'node:test';
import { createDockerWorkspace } from '../../src/providers/docker/index.ts';

test('a disabled workspace still opens a chat session', async () => {
  const workspace = createDockerWorkspace({ container: 'none', workspaceRoot: '/tmp/chat-test' });
  const session = workspace.open({
    threadId: '123e4567-e89b-12d3-a456-426614174000',
    workspacePath: '/tmp/chat-test/thread',
    signal: new AbortController().signal,
  });

  assert.equal(workspace.available?.(), false);
  assert.match(session.instructions, /ordinary conversation/);
  assert.deepEqual(await session.exec('pwd'), { exitCode: 127 });
});

test('file access fails clearly when the workspace is disabled', async () => {
  const workspace = createDockerWorkspace({ container: 'none', workspaceRoot: '/tmp/chat-test' });
  await assert.rejects(workspace.readArtifact('thread', 'file.txt', 100), /Workspace not available/);
  await assert.rejects(workspace.writeArtifact('thread', 'file.txt', new Uint8Array()), /Workspace not available/);
});
