// Create context menu item when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "openInBrave",
    title: "Open link in Brave",
    contexts: ["link"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "openInBrave" && info.linkUrl) {
    const url = info.linkUrl;

    // Use custom protocol to open in Brave
    // This requires the protocol handler to be registered (see install-protocol.reg)
    const braveUrl = `openbrave:${url}`;

    // Try to open using the custom protocol
    chrome.tabs.create({ url: braveUrl }, (newTab) => {
      // If the protocol didn't work, fallback to downloading a .url shortcut
      if (chrome.runtime.lastError) {
        createUrlShortcut(url);
      } else {
        // Close the tab after 3 seconds
        // This gives you time to click "Allow" or "Always allow" on Chrome's security prompt
        // Once you've clicked "Always allow", future uses will be instant
        setTimeout(() => {
          chrome.tabs.get(newTab.id, (tab) => {
            if (!chrome.runtime.lastError) {
              chrome.tabs.remove(newTab.id);
            }
          });
        }, 3000);
      }
    });
  }
});

// Fallback: Create and download a .url shortcut file
function createUrlShortcut(url) {
  // Create Internet Shortcut file content
  const shortcutContent = `[InternetShortcut]\nURL=${url}\n`;
  const blob = new Blob([shortcutContent], { type: 'text/plain' });
  const downloadUrl = URL.createObjectURL(blob);

  // Extract filename from URL
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.replace(/^www\./, '');
  const filename = `open-in-brave-${hostname}.url`;

  // Download the .url file
  chrome.downloads.download({
    url: downloadUrl,
    filename: filename,
    saveAs: false
  }, (downloadId) => {
    // Clean up the blob URL
    URL.revokeObjectURL(downloadUrl);

    // Notify user
    console.log('Downloaded .url file. Right-click the file and select "Open with Brave" or set Brave as default browser.');
  });
}
