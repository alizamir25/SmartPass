// Extension Communication Helper
// This file provides communication between the React app and Chrome extension APIs

class ExtensionCommunication {
  constructor() {
    this.isExtension = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;
  }

  // Save password (works for both web app and extension)
  async savePassword(passwordData) {
    if (this.isExtension) {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.get(['smartpass-passwords'], (result) => {
          const passwords = result['smartpass-passwords'] || [];
          
          const newPassword = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            ...passwordData,
            createdAt: new Date().toISOString()
          };

          passwords.push(newPassword);
          
          chrome.storage.sync.set({ 'smartpass-passwords': passwords }, () => {
            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
            } else {
              resolve(newPassword);
            }
          });
        });
      });
    } else {
      // Fallback to localStorage for web app
      const passwords = JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
      const newPassword = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        ...passwordData,
        createdAt: new Date().toISOString()
      };
      passwords.push(newPassword);
      localStorage.setItem('smartpass-passwords', JSON.stringify(passwords));
      return newPassword;
    }
  }

  // Get all passwords
  async getAllPasswords() {
    if (this.isExtension) {
      return new Promise((resolve) => {
        chrome.storage.sync.get(['smartpass-passwords'], (result) => {
          resolve(result['smartpass-passwords'] || []);
        });
      });
    } else {
      // Fallback to localStorage for web app
      return JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
    }
  }

  // Update password
  async updatePassword(passwordData) {
    if (this.isExtension) {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.get(['smartpass-passwords'], (result) => {
          const passwords = result['smartpass-passwords'] || [];
          const index = passwords.findIndex(p => p.id === passwordData.id);
          
          if (index !== -1) {
            passwords[index] = { ...passwords[index], ...passwordData };
            chrome.storage.sync.set({ 'smartpass-passwords': passwords }, () => {
              if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
              } else {
                resolve(passwords[index]);
              }
            });
          } else {
            reject(new Error('Password not found'));
          }
        });
      });
    } else {
      // Fallback to localStorage for web app
      const passwords = JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
      const index = passwords.findIndex(p => p.id === passwordData.id);
      
      if (index !== -1) {
        passwords[index] = { ...passwords[index], ...passwordData };
        localStorage.setItem('smartpass-passwords', JSON.stringify(passwords));
        return passwords[index];
      } else {
        throw new Error('Password not found');
      }
    }
  }

  // Delete password
  async deletePassword(passwordId) {
    if (this.isExtension) {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.get(['smartpass-passwords'], (result) => {
          const passwords = result['smartpass-passwords'] || [];
          const filteredPasswords = passwords.filter(p => p.id !== passwordId);
          
          chrome.storage.sync.set({ 'smartpass-passwords': filteredPasswords }, () => {
            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
            } else {
              resolve(true);
            }
          });
        });
      });
    } else {
      // Fallback to localStorage for web app
      const passwords = JSON.parse(localStorage.getItem('smartpass-passwords') || '[]');
      const filteredPasswords = passwords.filter(p => p.id !== passwordId);
      localStorage.setItem('smartpass-passwords', JSON.stringify(filteredPasswords));
      return true;
    }
  }

  // Get credentials for specific website (extension only)
  async getCredentialsForSite(website) {
    if (this.isExtension) {
      const passwords = await this.getAllPasswords();
      return passwords.filter(pass => {
        return pass.website === website || 
               pass.url?.includes(website) ||
               website.includes(pass.website?.replace('www.', ''));
      });
    }
    return [];
  }

  // Listen for storage changes
  onStorageChange(callback) {
    if (this.isExtension) {
      chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync' && changes['smartpass-passwords']) {
          callback(changes['smartpass-passwords'].newValue || []);
        }
      });
    } else {
      // For web app, we'll use custom events
      window.addEventListener('smartpass-storage-change', (event) => {
        callback(event.detail);
      });
    }
  }

  // Trigger storage change event (web app only)
  triggerStorageChange(passwords) {
    if (!this.isExtension) {
      window.dispatchEvent(new CustomEvent('smartpass-storage-change', {
        detail: passwords
      }));
    }
  }
}

// Export for use in React components
window.ExtensionCommunication = ExtensionCommunication;