// SmartPass Form Detection Content Script
(() => {
  'use strict';

  let isSmartPassActive = false;
  let savePromptElement = null;

  // Initialize form detection
  function initFormDetection() {
    // Listen for form submissions
    document.addEventListener('submit', handleFormSubmit, true);
    
    // Listen for password field changes (for real-time detection)
    document.addEventListener('input', handlePasswordInput, true);
    
    // Listen for messages from popup/background
    chrome.runtime.onMessage.addListener(handleMessage);
    
    console.log('SmartPass: Form detection initialized');
  }

  // Handle form submission
  function handleFormSubmit(event) {
    const form = event.target;
    if (!form || form.tagName !== 'FORM') return;

    const formData = analyzeForm(form);
    if (formData.isLoginForm || formData.isSignupForm) {
      // Small delay to ensure form processing
      setTimeout(() => {
        showSavePrompt(formData);
      }, 500);
    }
  }

  // Handle password input changes
  function handlePasswordInput(event) {
    if (event.target.type !== 'password') return;
    
    const form = event.target.closest('form');
    if (!form) return;

    const formData = analyzeForm(form);
    if (formData.isLoginForm && formData.password) {
      // Check if we have saved credentials for this site
      checkForSavedCredentials(formData);
    }
  }

  // Analyze form to determine if it's login/signup
  function analyzeForm(form) {
    const inputs = form.querySelectorAll('input');
    const formData = {
      isLoginForm: false,
      isSignupForm: false,
      website: window.location.hostname,
      url: window.location.href,
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    };

    let passwordFields = [];
    let emailField = null;
    let usernameField = null;

    // Analyze input fields
    inputs.forEach(input => {
      const type = input.type.toLowerCase();
      const name = input.name.toLowerCase();
      const id = input.id.toLowerCase();
      const placeholder = (input.placeholder || '').toLowerCase();

      if (type === 'password') {
        passwordFields.push(input);
      } else if (type === 'email' || name.includes('email') || id.includes('email') || placeholder.includes('email')) {
        emailField = input;
      } else if (type === 'text' && (name.includes('user') || id.includes('user') || placeholder.includes('user'))) {
        usernameField = input;
      }
    });

    // Determine form type
    if (passwordFields.length === 1) {
      formData.isLoginForm = true;
      formData.password = passwordFields[0].value;
    } else if (passwordFields.length >= 2) {
      formData.isSignupForm = true;
      formData.password = passwordFields[0].value;
      formData.confirmPassword = passwordFields[1].value;
    }

    // Extract username/email
    if (emailField) {
      formData.email = emailField.value;
      formData.username = emailField.value;
    } else if (usernameField) {
      formData.username = usernameField.value;
    }

    return formData;
  }

  // Show save prompt
  function showSavePrompt(formData) {
    if (savePromptElement || !formData.password) return;

    const prompt = createSavePromptElement(formData);
    document.body.appendChild(prompt);
    savePromptElement = prompt;

    // Animate in
    setTimeout(() => {
      prompt.style.transform = 'translateY(0)';
      prompt.style.opacity = '1';
    }, 10);

    // Auto-hide after 10 seconds
    setTimeout(() => {
      hideSavePrompt();
    }, 10000);
  }

  // Create save prompt element
  function createSavePromptElement(formData) {
    const prompt = document.createElement('div');
    prompt.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      color: white;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      max-width: 320px;
      transform: translateY(100px);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid rgba(148, 163, 184, 0.2);
    `;

    const favicon = getFavicon();
    
    prompt.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
        <img src="${favicon}" style="width: 20px; height: 20px; border-radius: 4px;" onerror="this.style.display='none'">
        <div>
          <div style="font-weight: 600; margin-bottom: 2px;">Save to SmartPass?</div>
          <div style="font-size: 12px; opacity: 0.7;">${formData.website}</div>
        </div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button id="smartpass-save-btn" style="
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        ">Save Password</button>
        <button id="smartpass-dismiss-btn" style="
          background: rgba(148, 163, 184, 0.1);
          color: rgba(148, 163, 184, 0.9);
          border: 1px solid rgba(148, 163, 184, 0.2);
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        ">Not Now</button>
      </div>
    `;

    // Add event listeners
    prompt.querySelector('#smartpass-save-btn').addEventListener('click', () => {
      savePassword(formData);
      hideSavePrompt();
    });

    prompt.querySelector('#smartpass-dismiss-btn').addEventListener('click', () => {
      hideSavePrompt();
    });

    return prompt;
  }

  // Hide save prompt
  function hideSavePrompt() {
    if (!savePromptElement) return;

    savePromptElement.style.transform = 'translateY(100px)';
    savePromptElement.style.opacity = '0';

    setTimeout(() => {
      if (savePromptElement && savePromptElement.parentNode) {
        savePromptElement.parentNode.removeChild(savePromptElement);
      }
      savePromptElement = null;
    }, 300);
  }

  // Save password via Chrome extension
  function savePassword(formData) {
    chrome.runtime.sendMessage({
      action: 'savePassword',
      data: {
        website: formData.website,
        url: formData.url,
        username: formData.username || formData.email,
        password: formData.password,
        category: 'others', // Default category
        tags: []
      }
    });
  }

  // Check for saved credentials
  function checkForSavedCredentials(formData) {
    chrome.runtime.sendMessage({
      action: 'checkCredentials',
      website: formData.website
    });
  }

  // Get website favicon
  function getFavicon() {
    let favicon = '/favicon.ico';
    const links = document.querySelectorAll('link[rel*="icon"]');
    
    if (links.length > 0) {
      favicon = links[links.length - 1].href;
    }
    
    return favicon.startsWith('http') ? favicon : `https://${window.location.hostname}${favicon}`;
  }

  // Handle messages from extension
  function handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'credentialsFound':
        showAutofillPrompt(request.credentials);
        break;
      case 'passwordSaved':
        showSuccessMessage();
        break;
    }
  }

  // Show autofill prompt
  function showAutofillPrompt(credentials) {
    // Implementation for autofill prompt
    console.log('Credentials found for autofill:', credentials);
  }

  // Show success message
  function showSuccessMessage() {
    const message = document.createElement('div');
    message.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 10001;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      opacity: 0;
      transform: translateY(-20px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    message.textContent = 'Password saved to SmartPass!';
    
    document.body.appendChild(message);
    
    setTimeout(() => {
      message.style.opacity = '1';
      message.style.transform = 'translateY(0)';
    }, 10);
    
    setTimeout(() => {
      message.style.opacity = '0';
      message.style.transform = 'translateY(-20px)';
      setTimeout(() => {
        if (message.parentNode) {
          message.parentNode.removeChild(message);
        }
      }, 300);
    }, 3000);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFormDetection);
  } else {
    initFormDetection();
  }
})();