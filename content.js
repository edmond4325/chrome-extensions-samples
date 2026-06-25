class ContentScript {
  constructor() {
    this.settings = {};
    this.initialize();
  }

  async initialize() {
    await this.loadSettings();
    this.setupMessageListener();
    this.setupDOMObserver();
    this.injectStyles();
    this.onPageLoad();
  }

  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      if (response && response.settings) {
        this.settings = response.settings;
      }
    } catch (error) {
      console.error('Content script: Error loading settings:', error);
    }
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
    });
  }

  handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'contentAction':
        const result = this.processContentAction(request.payload);
        sendResponse({ result: result });
        break;
      case 'updateSettings':
        this.settings = { ...this.settings, ...request.payload };
        sendResponse({ success: true });
        break;
      case 'getPageInfo':
        const pageInfo = this.getPageInfo();
        sendResponse({ pageInfo: pageInfo });
        break;
      default:
        sendResponse({ error: 'Unknown action' });
    }
  }

  processContentAction(payload) {
    console.log('Content script received:', payload);
    
    if (!this.settings.enabled) {
      return 'Extension is disabled';
    }

    const message = payload?.message || 'No message provided';
    return `Processed: "${message}" at ${new Date().toLocaleTimeString()}`;
  }

  getPageInfo() {
    return {
      title: document.title,
      url: window.location.href,
      domain: window.location.hostname,
      pageType: this.detectPageType()
    };
  }

  detectPageType() {
    if (window.location.pathname.includes('/search')) return 'search';
    if (window.location.pathname.includes('/blog') || window.location.pathname.includes('/article')) return 'article';
    if (window.location.pathname.includes('/product')) return 'product';
    return 'general';
  }

  setupDOMObserver() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          this.onDOMChange(mutation);
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false,
      characterData: false
    });
  }

  onDOMChange(mutation) {
    if (!this.settings.enabled) return;
  }

  injectStyles() {
    const styleId = 'extension-content-styles';
    if (document.getElementById(styleId)) return;
  }

  onPageLoad() {
    if (this.settings.enabled) {
      console.log('Content script: Extension is active on this page');
    }
  }

  async sendMessageToBackground(message) {
    try {
      const response = await chrome.runtime.sendMessage(message);
      return response;
    } catch (error) {
      console.error('Error sending message to background:', error);
      return null;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ContentScript();
  });
} else {
  new ContentScript();
}