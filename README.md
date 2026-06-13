# Open in Brave - Chrome Extension

A Chrome browser extension that adds a context menu option to open links in the Brave web browser.

## Features

- Right-click any hyperlink to see "Open link in Brave" option
- Automatically attempts to open the link in Brave browser
- Falls back to downloading a .url shortcut file if direct opening isn't available

## Installation

### Step 1: Set Up the Custom Protocol Handler (Windows)

Before installing the extension, you need to register a custom protocol handler that allows Chrome to open links in Brave:

1. **Create the protocol directory:**
   - Create a folder: `C:\Program Files\OpenInBrave\`
   - You may need administrator privileges to create folders in Program Files

2. **Copy the batch file:**
   - Copy `open-in-brave.bat` from this project to `C:\Program Files\OpenInBrave\`

3. **Adjust the batch file if needed:**
   - Open `open-in-brave.bat` in a text editor
   - If Brave is installed in a different location, update the path on line 6
   - Default path: `C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe`

4. **Register the protocol:**
   - Right-click `install-protocol.reg` and select "Edit"
   - Verify the paths match your system (batch file location and Brave location)
   - Save and close the file
   - Double-click `install-protocol.reg`
   - Click "Yes" when prompted to add the information to the registry
   - You should see a success message

### Step 2: Install the Chrome Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" using the toggle in the top right corner
3. Click "Load unpacked" button
4. Select the directory containing this extension (`open-in-brave`)
5. The extension is now installed and ready to use

## Usage

1. Right-click on any hyperlink on a webpage
2. Select "Open link in Brave" from the context menu
3. **First time only**: Chrome will show a security prompt asking if you want to allow the protocol handler
   - Click "Always allow" to remember your choice
   - The tab will close automatically after 3 seconds
4. After the first time, links will open in Brave instantly

## How It Works

The extension uses a custom protocol handler (`openbrave:`) to launch Brave:

1. **Custom Protocol Method**: When you right-click and select "Open link in Brave", the extension creates a URL like `openbrave:https://example.com`
2. **Windows Protocol Handler**: The registered protocol handler catches this request and runs the batch file
3. **Batch File**: The batch file strips the `openbrave:` prefix and launches Brave with the actual URL
4. **Fallback Method**: If the protocol isn't registered, it downloads a .url shortcut file to your Downloads folder that you can open manually

## System Requirements

- Windows operating system (for the current protocol handler implementation)
- Chrome browser (or any Chromium-based browser)
- Brave browser installed on your system
- Administrator privileges (one-time, for registering the protocol handler)

## Notes

- The extension requires the `contextMenus` and `downloads` permissions
- The protocol handler must be registered before the extension will work properly
- You only need to register the protocol once; it will persist across system restarts
- If Brave is installed in a non-standard location, update the path in `open-in-brave.bat`
- The fallback .url file method will work even without the protocol handler

## Files

- `manifest.json` - Extension configuration
- `background.js` - Service worker handling context menu and link opening
- `open-in-brave.bat` - Batch file that launches Brave with the URL (includes logging)
- `install-protocol.reg` - Windows registry file to register the custom protocol
- `test-protocol.html` - Test page to verify protocol handler is working
- `README.md` - This file

## Troubleshooting

### Chrome shows a prompt that disappears too quickly

**If you see a security prompt flash by too quickly:**
1. Reload the extension in Chrome (`chrome://extensions/`)
2. Try again - you should now have 3 seconds to click "Always allow"
3. After clicking "Always allow" once, you won't see the prompt again

### Something flashes in Chrome but nothing happens

This is the most common issue. Follow these steps in order:

**Step 1: Test the protocol handler manually**
1. Open `test-protocol.html` in your browser (double-click the file)
2. Click one of the test links
3. If Brave opens, the protocol handler works and the issue is with the extension
4. If nothing happens, continue to Step 2

**Step 2: Check if the log file was created**
1. Press `Win+R` and type `%TEMP%` then press Enter
2. Look for a file named `open-in-brave-log.txt`
3. If it exists, open it and check for error messages
4. If it doesn't exist, the batch file never ran (continue to Step 3)

**Step 3: Verify the registry entry**
1. Press `Win+R` and type `regedit` then press Enter
2. Navigate to `HKEY_CLASSES_ROOT\openbrave\shell\open\command`
3. Double-click the `(Default)` value
4. Verify it shows: `"C:\Program Files\OpenInBrave\open-in-brave.bat" "%1"`
5. If this entry doesn't exist or is different, re-run `install-protocol.reg`

**Step 4: Verify the batch file exists**
1. Open File Explorer
2. Navigate to `C:\Program Files\OpenInBrave\`
3. Confirm `open-in-brave.bat` exists in this folder
4. If not, copy it from the project folder (you'll need admin privileges)

**Step 5: Check Brave installation path**
1. Right-click `open-in-brave.bat` and select "Edit"
2. Check line 17: it should point to your Brave installation
3. Common locations:
   - `C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe`
   - `C:\Program Files (x86)\BraveSoftware\Brave-Browser\Application\brave.exe`
   - `%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe`
4. Update the path if needed and save the file

**Step 6: Test the batch file directly**
1. Press `Win+R` and type `cmd` then press Enter
2. Run: `"C:\Program Files\OpenInBrave\open-in-brave.bat" openbrave:https://www.google.com`
3. This should open Google in Brave
4. Check the log file in `%TEMP%\open-in-brave-log.txt` for details

**Common Issues:**

- **Flash in Chrome but Brave doesn't open**: Protocol handler not registered or batch file path is wrong
- **No log file created**: Batch file is not being executed, check registry path
- **Log shows error**: Brave path in batch file is incorrect
- **Permission denied**: Need to copy batch file to Program Files as administrator

**Still not working?**
- Try restarting your computer after registering the protocol
- Make sure you updated the batch file in `C:\Program Files\OpenInBrave\`, not just the one in the project folder
- Check Windows Event Viewer for application errors
- Try installing Brave in the default location if it's in a custom path

## License

Free to use and modify.
