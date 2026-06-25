class OptionsController {
  constructor() {
    this.settings = {};
    this.currentLang = 'en';
    this.initializeElements();
    this.bindEvents();
    this.loadSettings();
    this.updateI18nText();
  }

  initializeElements() {
    this.statusMessage = document.getElementById('statusMessage');
    this.enableToggle = document.getElementById('enableToggle');
    this.notificationsToggle = document.getElementById('notificationsToggle');
    this.themeOptions = document.querySelectorAll('.theme-option');
    this.themeValue = document.getElementById('themeValue');
    this.customCss = document.getElementById('customCss');
    this.apiEndpoint = document.getElementById('apiEndpoint');
    this.debugToggle = document.getElementById('debugToggle');
    this.saveButton = document.getElementById('saveButton');
    this.resetButton = document.getElementById('resetButton');
    this.languageOptions = document.querySelectorAll('.lang-option');
    this.languageValue = document.getElementById('languageValue');
    
    this.optionsTitle = document.getElementById('optionsTitle');
    this.configureSettings = document.getElementById('configureSettings');
    this.generalSettingsTitle = document.getElementById('generalSettingsTitle');
    this.enableExtensionLabel = document.getElementById('enableExtensionLabel');
    this.enableExtensionDesc = document.getElementById('enableExtensionDesc');
    this.desktopNotificationsLabel = document.getElementById('desktopNotificationsLabel');
    this.desktopNotificationsDesc = document.getElementById('desktopNotificationsDesc');
    this.appearanceTitle = document.getElementById('appearanceTitle');
    this.themeLabel = document.getElementById('themeLabel');
    this.customCssLabel = document.getElementById('customCssLabel');
    this.customCssDesc = document.getElementById('customCssDesc');
    this.languageSectionTitle = document.getElementById('languageSectionTitle');
    this.languageLabel = document.getElementById('languageLabel');
    this.advancedTitle = document.getElementById('advancedTitle');
    this.apiEndpointLabel = document.getElementById('apiEndpointLabel');
    this.apiEndpointDesc = document.getElementById('apiEndpointDesc');
    this.debugModeLabel = document.getElementById('debugModeLabel');
    this.debugModeDesc = document.getElementById('debugModeDesc');
  }

  bindEvents() {
    this.saveButton.addEventListener('click', () => this.saveSettings());
    this.resetButton.addEventListener('click', () => this.resetToDefaults());
    
    this.themeOptions.forEach((option) => {
      option.addEventListener('click', () => this.selectTheme(option.dataset.theme));
    });

    this.languageOptions.forEach((option) => {
      option.addEventListener('click', () => this.selectLanguage(option.dataset.lang));
    });

    this.enableToggle.addEventListener('change', () => this.updatePreview());
  }

  getI18n(key, fallback = '') {
    return chrome.i18n.getMessage(key) || fallback;
  }

  updateI18nText() {
    this.optionsTitle.textContent = this.getI18n('optionsTitle', 'Extension Options');
    this.configureSettings.textContent = this.getI18n('configureSettings', 'Configure your extension settings');
    this.generalSettingsTitle.textContent = this.getI18n('generalSettings', 'General Settings');
    this.enableExtensionLabel.textContent = this.getI18n('enableExtension', 'Enable Extension');
    this.enableExtensionDesc.textContent = this.getI18n('enableExtensionDesc', 'Enable or disable the extension functionality');
    this.desktopNotificationsLabel.textContent = this.getI18n('desktopNotifications', 'Desktop Notifications');
    this.desktopNotificationsDesc.textContent = this.getI18n('desktopNotificationsDesc', 'Receive notifications when events occur');
    this.appearanceTitle.textContent = this.getI18n('appearance', 'Appearance');
    this.themeLabel.textContent = this.getI18n('theme', 'Theme');
    this.customCssLabel.textContent = this.getI18n('customCss', 'Custom CSS');
    this.customCssDesc.textContent = this.getI18n('customCssDesc', 'Add custom styles to modify the extension appearance');
    this.customCss.placeholder = this.getI18n('customCssPlaceholder', 'Enter custom CSS styles...');
    this.languageSectionTitle.textContent = this.getI18n('language', 'Language');
    this.languageLabel.textContent = this.getI18n('language', 'Language');
    this.advancedTitle.textContent = this.getI18n('advanced', 'Advanced');
    this.apiEndpointLabel.textContent = this.getI18n('apiEndpoint', 'API Endpoint');
    this.apiEndpoint.placeholder = this.getI18n('apiEndpointPlaceholder', 'https://api.example.com');
    this.apiEndpointDesc.textContent = this.getI18n('apiEndpointDesc', 'Configure custom API endpoint for external services');
    this.debugModeLabel.textContent = this.getI18n('debugMode', 'Debug Mode');
    this.debugModeDesc.textContent = this.getI18n('debugModeDesc', 'Enable additional logging for debugging');
    this.saveButton.textContent = this.getI18n('saveChanges', 'Save Changes');
    this.resetButton.textContent = this.getI18n('resetDefaults', 'Reset to Defaults');
    
    this.themeOptions.forEach((option) => {
      const themeKey = `${option.dataset.theme}Theme`;
      option.title = this.getI18n(themeKey, option.dataset.theme);
    });
    
    this.languageOptions.forEach((option) => {
      const langKey = option.dataset.lang === 'en' ? 'english' : 'chinese';
      option.textContent = this.getI18n(langKey, option.dataset.lang);
    });
  }

  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      if (response && response.settings) {
        this.settings = response.settings;
        this.currentLang = this.settings.language || 'en';
        this.populateForm();
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  populateForm() {
    this.enableToggle.checked = this.settings.enabled || false;
    this.notificationsToggle.checked = this.settings.notifications || false;
    this.themeValue.value = this.settings.theme || 'light';
    this.customCss.value = this.settings.customCss || '';
    this.apiEndpoint.value = this.settings.apiEndpoint || '';
    this.debugToggle.checked = this.settings.debug || false;
    this.languageValue.value = this.settings.language || 'en';

    this.themeOptions.forEach((option) => {
      option.classList.toggle('selected', option.dataset.theme === this.themeValue.value);
    });

    this.languageOptions.forEach((option) => {
      option.classList.toggle('selected', option.dataset.lang === this.languageValue.value);
    });
  }

  selectTheme(theme) {
    this.themeValue.value = theme;
    this.themeOptions.forEach((option) => {
      option.classList.toggle('selected', option.dataset.theme === theme);
    });
  }

  selectLanguage(lang) {
    this.languageValue.value = lang;
    this.languageOptions.forEach((option) => {
      option.classList.toggle('selected', option.dataset.lang === lang);
    });
  }

  collectSettings() {
    return {
      enabled: this.enableToggle.checked,
      notifications: this.notificationsToggle.checked,
      theme: this.themeValue.value,
      customCss: this.customCss.value,
      apiEndpoint: this.apiEndpoint.value,
      debug: this.debugToggle.checked,
      language: this.languageValue.value
    };
  }

  async saveSettings() {
    try {
      const newSettings = this.collectSettings();
      
      await chrome.runtime.sendMessage({
        action: 'updateSettings',
        payload: newSettings
      });

      this.settings = newSettings;
      this.currentLang = newSettings.language;
      this.showStatus(this.getI18n('savedSuccess', 'Settings saved successfully!'), 'success');
      this.updateI18nText();
    } catch (error) {
      this.showStatus(this.getI18n('errorOccurred', 'Error saving settings: ') + error.message, 'error');
      console.error('Error saving settings:', error);
    }
  }

  async resetToDefaults() {
    const defaults = {
      enabled: true,
      theme: 'light',
      notifications: true,
      customCss: '',
      apiEndpoint: '',
      debug: false,
      language: 'en'
    };

    try {
      await chrome.runtime.sendMessage({
        action: 'updateSettings',
        payload: defaults
      });

      this.settings = defaults;
      this.currentLang = 'en';
      this.populateForm();
      this.showStatus(this.getI18n('savedSuccess', 'Settings reset to defaults'), 'success');
      this.updateI18nText();
    } catch (error) {
      this.showStatus(this.getI18n('errorOccurred', 'Error resetting settings: ') + error.message, 'error');
      console.error('Error resetting settings:', error);
    }
  }

  showStatus(message, type) {
    this.statusMessage.textContent = message;
    this.statusMessage.className = `status-message ${type}`;

    setTimeout(() => {
      this.statusMessage.style.display = 'none';
    }, 3000);
  }

  updatePreview() {
    if (!this.enableToggle.checked) {
      this.showStatus(this.getI18n('enableExtensionDesc', 'Extension will be disabled after saving'), 'error');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new OptionsController();
});