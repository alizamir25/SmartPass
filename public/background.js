// SmartPass Background Script
chrome.runtime.onInstalled.addListener(() => {
  console.log('SmartPass Generator installed');
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'savePassword':
      handleSavePassword(request.data, sender);
      break;
    case 'checkCredentials':
    case 'getCredentials':
      handleGetCredentials(request.website, sender);
      break;
    case 'getAllPasswords':
      handleGetAllPasswords(sendResponse);
      return true; // Keep message channel open for async response
    case 'updatePassword':
      handleUpdatePassword(request.data, sendResponse);
      return true;
    case 'deletePassword':
      handleDeletePassword(request.id, sendResponse);
      return true;
  }
});

// Save password to storage
async function handleSavePassword(passwordData, sender) {
  try {
    // Get existing passwords
    const result = await chrome.storage.sync.get(['smartpass-passwords']);
    const passwords = result['smartpass-passwords'] || [];

    // Create new password entry
    const newPassword = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      website: passwordData.website,
      url: passwordData.url,
      username: passwordData.username,
      password: passwordData.password,
      category: passwordData.category || 'others',
      tags: passwordData.tags || [],
      createdAt: new Date().toISOString()
    };

    // Add to passwords array
    passwords.push(newPassword);

    // Save to storage
    await chrome.storage.sync.set({ 'smartpass-passwords': passwords });

    // Notify content script
    if (sender.tab) {
      chrome.tabs.sendMessage(sender.tab.id, {
        action: 'passwordSaved',
        password: newPassword
      });
    }

    console.log('Password saved successfully');
  } catch (error) {
    console.error('Error saving password:', error);
  }
}

// Get credentials for a website
async function handleGetCredentials(website, sender) {
  try {
    // Get saved passwords
    const result = await chrome.storage.sync.get(['smartpass-passwords']);
    const passwords = result['smartpass-passwords'] || [];

    // Find credentials for this website
    const credentials = passwords.filter(pass => {
      return pass.website === website || 
             pass.url.includes(website) ||
             website.includes(pass.website.replace('www.', ''));
    });

    // Send response to content script
    if (sender.tab) {
      if (credentials.length > 0) {
        chrome.tabs.sendMessage(sender.tab.id, {
          action: 'credentialsAvailable',
          credentials: credentials
        });
      } else {
        chrome.tabs.sendMessage(sender.tab.id, {
          action: 'noCredentials'
        });
      }
    }

    console.log(`Found ${credentials.length} credentials for ${website}`);
  } catch (error) {
    console.error('Error getting credentials:', error);
  }
}

// Get all passwords for popup
async function handleGetAllPasswords(sendResponse) {
  try {
    const result = await chrome.storage.sync.get(['smartpass-passwords']);
    const passwords = result['smartpass-passwords'] || [];
    sendResponse({ passwords });
  } catch (error) {
    console.error('Error getting all passwords:', error);
    sendResponse({ passwords: [] });
  }
}

// Update password
async function handleUpdatePassword(passwordData, sendResponse) {
  try {
    const result = await chrome.storage.sync.get(['smartpass-passwords']);
    const passwords = result['smartpass-passwords'] || [];

    const index = passwords.findIndex(p => p.id === passwordData.id);
    if (index !== -1) {
      passwords[index] = { ...passwords[index], ...passwordData };
      await chrome.storage.sync.set({ 'smartpass-passwords': passwords });
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, error: 'Password not found' });
    }
  } catch (error) {
    console.error('Error updating password:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Delete password
async function handleDeletePassword(passwordId, sendResponse) {
  try {
    const result = await chrome.storage.sync.get(['smartpass-passwords']);
    const passwords = result['smartpass-passwords'] || [];

    const filteredPasswords = passwords.filter(p => p.id !== passwordId);
    await chrome.storage.sync.set({ 'smartpass-passwords': filteredPasswords });
    
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error deleting password:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle tab updates to check for login forms
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    // Inject content scripts if not already injected
    injectContentScripts(tabId);
  }
});

// Inject content scripts into tab
async function injectContentScripts(tabId) {
  try {
    // Check if content scripts are already injected
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => window.smartPassInjected
    });

    if (!results[0].result) {
      // Inject form detector
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content-scripts/form-detector.js']
      });

      // Inject autofill
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content-scripts/autofill.js']
      });

      // Mark as injected
      await chrome.scripting.executeScript({
        target: { tabId },
        func: () => { window.smartPassInjected = true; }
      });
    }
  } catch (error) {
    // Ignore errors for special pages like chrome://, extension pages, etc.
    if (!error.message.includes('Cannot access')) {
      console.error('Error injecting content scripts:', error);
    }
  }
}

// Context menu for quick access
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'smartpass-fill') {
    // Open extension popup or send fill command
    chrome.action.openPopup();
  }
});

// Create context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'smartpass-fill',
    title: 'Fill with SmartPass',
    contexts: ['editable']
  });
});