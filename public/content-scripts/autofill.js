// SmartPass Autofill Content Script
(() => {
  'use strict';

  let autofillButton = null;
  let currentCredentials = null;

  // Initialize autofill functionality
  function initAutofill() {
    // Listen for focus on password fields
    document.addEventListener('focus', handleFieldFocus, true);
    
    // Listen for messages from extension
    chrome.runtime.onMessage.addListener(handleMessage);
    
    // Check for existing login forms on page load
    setTimeout(checkForLoginForms, 1000);
    
    console.log('SmartPass: Autofill initialized');
  }

  // Handle field focus
  function handleFieldFocus(event) {
    const field = event.target;
    if (field.type === 'password' || isUsernameField(field)) {
      checkForSavedCredentials();
    }
  }

  // Check if field is likely a username field
  function isUsernameField(field) {
    const type = field.type.toLowerCase();
    const name = field.name.toLowerCase();
    const id = field.id.toLowerCase();
    const placeholder = (field.placeholder || '').toLowerCase();

    return (
      type === 'email' ||
      type === 'text' && (
        name.includes('user') ||
        name.includes('email') ||
        id.includes('user') ||
        id.includes('email') ||
        placeholder.includes('user') ||
        placeholder.includes('email')
      )
    );
  }

  // Check for login forms on the page
  function checkForLoginForms() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
      const hasPassword = form.querySelector('input[type="password"]');
      const hasUsername = form.querySelector('input[type="email"], input[type="text"]');
      
      if (hasPassword && hasUsername) {
        checkForSavedCredentials();
      }
    });
  }

  // Check for saved credentials
  function checkForSavedCredentials() {
    chrome.runtime.sendMessage({
      action: 'getCredentials',
      website: window.location.hostname
    });
  }

  // Handle messages from extension
  function handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'credentialsAvailable':
        showAutofillButton(request.credentials);
        break;
      case 'noCredentials':
        hideAutofillButton();
        break;
      case 'fillCredentials':
        fillLoginForm(request.credentials);
        break;
    }
  }

  // Show autofill button
  function showAutofillButton(credentials) {
    if (autofillButton || !credentials || credentials.length === 0) return;
    
    currentCredentials = credentials;
    
    // Find the best position for the button (near password field)
    const passwordField = document.querySelector('input[type="password"]');
    if (!passwordField) return;

    const button = createAutofillButton();
    positionButton(button, passwordField);
    
    document.body.appendChild(button);
    autofillButton = button;

    // Animate in
    setTimeout(() => {
      button.style.opacity = '1';
      button.style.transform = 'scale(1)';
    }, 10);
  }

  // Create autofill button
  function createAutofillButton() {
    const button = document.createElement('div');
    button.style.cssText = `
      position: absolute;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      padding: 8px 12px;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      opacity: 0;
      transform: scale(0.8);
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      user-select: none;
      display: flex;
      align-items: center;
      gap: 6px;
    `;

    // SmartPass icon (simplified)
    const icon = document.createElement('div');
    icon.style.cssText = `
      width: 14px;
      height: 14px;
      background: currentColor;
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'/%3E%3C/svg%3E") no-repeat center;
      mask-size: contain;
    `;

    button.appendChild(icon);
    button.appendChild(document.createTextNode('Fill with SmartPass'));

    // Handle click
    button.addEventListener('click', handleAutofillClick);
    
    // Handle hover
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.05)';
      button.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
    });
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)';
      button.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
    });

    return button;
  }

  // Position button near password field
  function positionButton(button, passwordField) {
    const rect = passwordField.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    button.style.top = `${rect.top + scrollTop - 40}px`;
    button.style.left = `${rect.left + scrollLeft + rect.width - 140}px`;
  }

  // Handle autofill button click
  function handleAutofillClick() {
    if (!currentCredentials || currentCredentials.length === 0) return;

    if (currentCredentials.length === 1) {
      fillLoginForm(currentCredentials[0]);
    } else {
      showCredentialsMenu();
    }
  }

  // Show credentials selection menu
  function showCredentialsMenu() {
    const menu = document.createElement('div');
    menu.style.cssText = `
      position: absolute;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.2);
      z-index: 10001;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      min-width: 200px;
      max-height: 200px;
      overflow-y: auto;
    `;

    // Position menu near autofill button
    const buttonRect = autofillButton.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    menu.style.top = `${buttonRect.bottom + scrollTop + 5}px`;
    menu.style.left = `${buttonRect.left + scrollLeft}px`;

    // Add credentials to menu
    currentCredentials.forEach((credential, index) => {
      const item = document.createElement('div');
      item.style.cssText = `
        padding: 10px 12px;
        cursor: pointer;
        border-bottom: 1px solid #f1f5f9;
        transition: background-color 0.2s;
      `;
      
      item.innerHTML = `
        <div style="font-weight: 500; color: #1e293b;">${credential.username}</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${credential.website}</div>
      `;

      item.addEventListener('mouseenter', () => {
        item.style.backgroundColor = '#f8fafc';
      });

      item.addEventListener('mouseleave', () => {
        item.style.backgroundColor = 'transparent';
      });

      item.addEventListener('click', () => {
        fillLoginForm(credential);
        document.body.removeChild(menu);
      });

      menu.appendChild(item);
    });

    document.body.appendChild(menu);

    // Remove menu when clicking outside
    setTimeout(() => {
      document.addEventListener('click', function removeMenu() {
        if (menu.parentNode) {
          document.body.removeChild(menu);
        }
        document.removeEventListener('click', removeMenu);
      });
    }, 100);
  }

  // Fill login form with credentials
  function fillLoginForm(credential) {
    const usernameField = findUsernameField();
    const passwordField = document.querySelector('input[type="password"]');

    if (usernameField && credential.username) {
      usernameField.value = credential.username;
      usernameField.dispatchEvent(new Event('input', { bubbles: true }));
      usernameField.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (passwordField && credential.password) {
      passwordField.value = credential.password;
      passwordField.dispatchEvent(new Event('input', { bubbles: true }));
      passwordField.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Show success feedback
    showFillSuccess();
    hideAutofillButton();
  }

  // Find username field
  function findUsernameField() {
    // Try email field first
    let field = document.querySelector('input[type="email"]');
    if (field) return field;

    // Try common username field patterns
    const selectors = [
      'input[name*="user"]',
      'input[name*="email"]',
      'input[id*="user"]',
      'input[id*="email"]',
      'input[placeholder*="user"]',
      'input[placeholder*="email"]'
    ];

    for (const selector of selectors) {
      field = document.querySelector(selector);
      if (field && field.type === 'text') return field;
    }

    // Fallback to first text input before password
    const passwordField = document.querySelector('input[type="password"]');
    if (passwordField) {
      const form = passwordField.closest('form');
      if (form) {
        const textInputs = form.querySelectorAll('input[type="text"]');
        for (const input of textInputs) {
          const inputPos = Array.from(form.elements).indexOf(input);
          const passwordPos = Array.from(form.elements).indexOf(passwordField);
          if (inputPos < passwordPos) return input;
        }
      }
    }

    return null;
  }

  // Show fill success message
  function showFillSuccess() {
    const message = document.createElement('div');
    message.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      font-weight: 500;
      z-index: 10002;
      opacity: 0;
      transform: translateY(-20px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    message.textContent = 'Credentials filled!';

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
    }, 2000);
  }

  // Hide autofill button
  function hideAutofillButton() {
    if (!autofillButton) return;

    autofillButton.style.opacity = '0';
    autofillButton.style.transform = 'scale(0.8)';

    setTimeout(() => {
      if (autofillButton && autofillButton.parentNode) {
        autofillButton.parentNode.removeChild(autofillButton);
      }
      autofillButton = null;
      currentCredentials = null;
    }, 200);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAutofill);
  } else {
    initAutofill();
  }
})();