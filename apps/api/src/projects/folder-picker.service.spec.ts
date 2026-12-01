import * as childProcess from 'child_process';
import * as os from 'os';
import { FolderPickerService } from './folder-picker.service';

describe('Native folder picker', () => {
  afterEach(() => jest.restoreAllMocks());

  function reply(stdout: string, error: Error | null = null) {
    return jest.spyOn(childProcess, 'execFile').mockImplementation(((
      command,
      args,
      options,
      callback,
    ) => {
      callback(error, stdout, '');
      return {};
    }) as typeof childProcess.execFile);
  }

  it('returns the selected macOS folder without interpreting its name as a command', async () => {
    jest.spyOn(os, 'platform').mockReturnValue('darwin');
    const execute = reply('/Users/test/Developer with spaces/\n');
    await expect(new FolderPickerService().pick()).resolves.toEqual({
      path: '/Users/test/Developer with spaces/',
    });
    expect(execute.mock.calls[0][0]).toBe('/usr/bin/osascript');
  });

  it('returns null when the user cancels', async () => {
    jest.spyOn(os, 'platform').mockReturnValue('darwin');
    reply('\n');
    await expect(new FolderPickerService().pick()).resolves.toEqual({
      path: null,
    });
  });

  it('rejects concurrent pickers and releases the lock after the first closes', async () => {
    jest.spyOn(os, 'platform').mockReturnValue('darwin');
    let finish: (error: null, stdout: string) => void;
    jest.spyOn(childProcess, 'execFile').mockImplementation(((
      command,
      args,
      options,
      callback,
    ) => {
      finish = callback;
      return {};
    }) as typeof childProcess.execFile);
    const service = new FolderPickerService();
    const first = service.pick();
    await expect(service.pick()).rejects.toThrow('already open');
    finish(null, '');
    await first;
    const second = service.pick();
    finish(null, '/Users/test');
    await expect(second).resolves.toEqual({ path: '/Users/test' });
  });

  it('provides a manual-path fallback if the native helper fails', async () => {
    jest.spyOn(os, 'platform').mockReturnValue('win32');
    reply('', new Error('Unavailable'));
    await expect(new FolderPickerService().pick()).rejects.toThrow(
      'enter a folder path',
    );
  });
});
