# Open in Brave - Chrome Extension

## Project Overview

A Chrome browser extension that adds a context menu option to open any hyperlink in the Brave web browser. This project solves the challenge of launching external browsers from Chrome extensions by using a custom Windows protocol handler.

## Architecture

### Problem Statement
Chrome extensions cannot directly launch external applications due to security restrictions. The Web Extensions API doesn't provide a method to execute external programs or pass URLs to other browsers.

### Solution
The solution uses a two-part architecture:

1. **Chrome Extension**: Adds context menu and creates custom protocol URLs
2. **Windows Protocol Handler**: Registered in the Windows Registry to intercept custom protocol URLs and launch Brave

### How It Works

```
User right-clicks link → Context menu "Open in Brave"
→ Extension creates URL: openbrave:https://example.com
→ Chrome attempts to open the protocol URL in a new tab
→ Chrome shows security prompt (first time only)
→ Windows catches the openbrave: protocol
→ Registry redirects to batch file
→ Batch file strips protocol prefix and launches Brave with URL
→ Extension closes the protocol tab after 3 seconds
```

### Key Technical Decisions

**3-second timeout**: The extension waits 3 seconds before closing the protocol handler tab. This gives users time to click "Always allow" on Chrome's security prompt. After the first approval, the protocol works instantly, but the 3-second delay remains to ensure reliability.

**Custom protocol**: Uses `openbrave:` instead of attempting direct browser launching, which is blocked by Chrome's security model.

**Batch file intermediary**: The registry points to a batch file rather than directly to brave.exe because the protocol prefix needs to be stripped before passing the URL to Brave.

**Logging**: The batch file logs all execution details to `%TEMP%\open-in-brave-log.txt` for debugging.

**Fallback mechanism**: If the protocol handler fails, the extension downloads a .url shortcut file that users can manually open with Brave.

## File Structure

```
open-in-brave/
├── manifest.json           # Extension configuration (Manifest V3)
├── background.js          # Service worker with context menu logic
├── open-in-brave.bat      # Batch file that launches Brave (with logging)
├── install-protocol.reg   # Registry file to register openbrave: protocol
├── test-protocol.html     # Test page to verify protocol handler
├── README.md             # User documentation
└── claude.md             # This file - AI assistant documentation
```

### manifest.json
- Manifest V3 format (required for modern Chrome extensions)
- Requires `contextMenus` permission for right-click menu
- Requires `downloads` permission for fallback .url file generation
- Uses service worker instead of background page (V3 requirement)

### background.js
- Creates context menu item on installation
- Handles context menu clicks
- Generates `openbrave:` protocol URLs
- Manages tab lifecycle (3-second delay before closing)
- Implements fallback .url file download

### open-in-brave.bat
- Receives full protocol URL as %1 parameter (e.g., `openbrave:https://example.com`)
- Strips `openbrave:` prefix using string replacement
- Logs execution details to temp directory
- Launches Brave with cleaned URL
- Returns error level for debugging

### install-protocol.reg
- Registers `openbrave:` in `HKEY_CLASSES_ROOT`
- Sets protocol handler flag
- Points to batch file location: `C:\Program Files\OpenInBrave\open-in-brave.bat`
- Includes icon reference to Brave executable

## Setup Requirements

### System Requirements
- Windows OS (protocol handler is Windows-specific)
- Chrome or Chromium-based browser
- Brave browser installed
- Administrator privileges (one-time, for protocol registration)

### Installation Steps

1. Create directory: `C:\Program Files\OpenInBrave\`
2. Copy `open-in-brave.bat` to that directory
3. Edit batch file if Brave is in non-default location
4. Edit `install-protocol.reg` if paths differ
5. Run `install-protocol.reg` as administrator
6. Load unpacked extension in Chrome (`chrome://extensions/`)

### First-Time User Experience
- User must click "Always allow" on Chrome security prompt
- The 3-second delay provides time for this approval
- After first approval, protocol works seamlessly

## Known Limitations

### Platform-Specific
- **Windows only**: Protocol handler uses Windows Registry
- Mac/Linux would require different implementations (Launch Services on Mac, .desktop files on Linux)

### Browser Restrictions
- Cannot bypass Chrome's security prompt for protocol handlers
- Cannot directly launch external applications (by design)
- Tab must be created to trigger protocol handler (causes brief visual flash)

### Brave Installation
- Assumes Brave is in default installation location
- Users with custom install paths must edit batch file
- No automatic detection of Brave installation path

## Development Notes

### Testing the Protocol Handler
Use `test-protocol.html` to test without the extension:
1. Open the HTML file in any browser
2. Click test links
3. Verify Brave opens
4. Check log file at `%TEMP%\open-in-brave-log.txt`

### Debugging

**Check if protocol is registered:**
```
regedit → HKEY_CLASSES_ROOT\openbrave\shell\open\command
```

**View logs:**
```
Win+R → %TEMP% → open-in-brave-log.txt
```

**Test batch file directly:**
```cmd
"C:\Program Files\OpenInBrave\open-in-brave.bat" openbrave:https://www.google.com
```

**Common issues:**
- Batch file not at registered path
- Brave executable path incorrect in batch file
- Protocol not registered (didn't run .reg file)
- Permissions issue copying to Program Files

### Modifying the Extension

**Change timeout duration:**
Edit background.js line 34 - change `3000` to desired milliseconds.

**Change protocol name:**
1. Update background.js line 17 (`openbrave:` string)
2. Update install-protocol.reg (all instances of `openbrave`)
3. Update batch file string replacement on line 7

**Add custom error handling:**
The batch file logs to temp directory. Add more logging or error handling there.

## Security Considerations

### Chrome's Security Model
- Protocol handler prompt is intentional security feature
- Prevents malicious websites from silently launching applications
- "Always allow" permission is site-specific in some contexts

### Registry Access
- Protocol registration requires admin privileges
- Consider using HKEY_CURRENT_USER for per-user installation (no admin needed)
- Current implementation uses HKEY_CLASSES_ROOT (system-wide)

### URL Validation
- No URL validation in current implementation
- Brave handles malformed URLs gracefully
- Consider adding URL validation if security is a concern

## Future Enhancements

### Possible Improvements
1. **Auto-detect Brave installation**: Search common paths and update batch file
2. **Settings page**: Allow users to configure browser path via extension UI
3. **Multi-browser support**: Support Edge, Firefox, Opera, etc.
4. **Cross-platform**: Implement Mac/Linux protocol handlers
5. **Silent mode**: Research ways to avoid tab flash (likely impossible due to Chrome restrictions)
6. **Installer**: Create automated installer for protocol handler setup
7. **Native messaging**: Consider using native messaging host instead of protocol handler

### Native Messaging Alternative
A more robust approach would use Chrome's Native Messaging API:
- Create native host application (Python/Node.js)
- Register native host manifest
- Extension communicates via stdin/stdout
- No protocol handler or tab flash needed
- More complex setup for users

## Extension Store Publication

To publish to Chrome Web Store:
1. Create icons (16x16, 48x48, 128x128)
2. Add icon files to project
3. Update manifest.json icons section
4. Create promotional images
5. Write store description
6. Note Windows-only requirement in description
7. Include setup instructions for protocol handler

## Support and Troubleshooting

### User-Reported Issues
Most common issue: Protocol handler not working
- Usually means .reg file wasn't run or batch file not copied
- Direct users to test-protocol.html first
- Check log file for diagnostics

### Log File Analysis
The log file shows:
- Timestamp of execution
- Full URL received (with protocol)
- Cleaned URL (after protocol removal)
- Whether launch command succeeded
- Error codes if failure occurred

## License
Free to use and modify (as specified in README.md)
