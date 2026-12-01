import {
  ConflictException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import * as childProcess from 'child_process';
import * as os from 'os';

@Injectable()
export class FolderPickerService {
  private active = false;

  async pick(): Promise<{ path: string | null }> {
    if (this.active)
      throw new ConflictException('A folder picker is already open');
    this.active = true;
    try {
      let selected: string;
      switch (os.platform()) {
        case 'darwin':
          selected = await this.run('/usr/bin/osascript', [
            '-e',
            [
              'try',
              'tell application "Finder"',
              'activate',
              'set selectedFolder to choose folder with prompt "Select a folder for NodeSweep to discover projects"',
              'return POSIX path of selectedFolder',
              'end tell',
              'on error number -128',
              'return ""',
              'end try',
            ].join('\n'),
          ]);
          break;
        case 'win32':
          selected = await this.run('powershell.exe', [
            '-NoProfile',
            '-STA',
            '-NonInteractive',
            '-Command',
            [
              'Add-Type -AssemblyName System.Windows.Forms',
              '$dialog = New-Object System.Windows.Forms.FolderBrowserDialog',
              '$dialog.Description = "Select a folder for NodeSweep to discover projects"',
              '$dialog.ShowNewFolderButton = $false',
              'try { if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8; [Console]::Write($dialog.SelectedPath) } } finally { $dialog.Dispose() }',
            ].join('; '),
          ]);
          break;
        case 'linux':
          try {
            selected = await this.run('zenity', [
              '--file-selection',
              '--directory',
              '--title=Select a folder for NodeSweep',
            ]);
          } catch (error) {
            if (error.code === 1) return { path: null };
            if (error.code !== 'ENOENT') throw error;
            try {
              selected = await this.run('kdialog', [
                '--getexistingdirectory',
                os.homedir(),
                '--title',
                'Select a folder for NodeSweep',
              ]);
            } catch (fallbackError) {
              if (fallbackError.code === 1) return { path: null };
              throw fallbackError;
            }
          }
          break;
        default:
          throw new Error('Unsupported platform');
      }
      return { path: selected || null };
    } catch {
      throw new ServiceUnavailableException(
        'Could not open the native folder picker. You can enter a folder path instead.',
      );
    } finally {
      this.active = false;
    }
  }

  private run(command: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      childProcess.execFile(
        command,
        args,
        { encoding: 'utf8', timeout: 90_000, maxBuffer: 16_384 },
        (error, stdout) => {
          if (error) reject(error);
          else resolve(stdout.trim());
        },
      );
    });
  }
}
