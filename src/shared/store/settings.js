import path from 'node:path';
import process from 'node:process';

import Store from 'electron-store';

import env from '../utils/env.js';
import preset from './preset.js';

class Settings extends Store {
    constructor(options = {}) {
        options = {
            defaults: { settings: preset.settings },
            name: 'settings',
            ...options,
        };

        if (!env.isElectron) {
            options.cwd ||= path.join(process.cwd(), 'data');
            options.projectName ||= env.appName;
            options.projectVersion ||= env.version;
        }
        super(options);
        this.userData = undefined;
    }

    getAll(defaultValue = {}) {
        const data = this.store;
        if (Object.keys(data).length === 0) {
            return defaultValue;
        }
        return data;
    }

    setAll(data, userData = {}) {
        this.userData = userData;
        try {
            this.store = data;
        } finally {
            this.userData = undefined;
        }
    }

    set(key, value, userData = {}) {
        this.userData = userData;
        try {
            return super.set(key, value);
        } finally {
            this.userData = undefined;
        }
    }

    onDidChange(key, callback) {
        return super.onDidChange(key, (newValue, oldValue) => {
            callback.call(this, newValue, oldValue, this.userData || {});
        });
    }
}

export default new Settings();
