"use strict";

// These accounts belong to this browser. The demo has no account server.
var sociqAccounts = {
  usersKey: "sociq.accounts.v1",
  sessionKey: "sociq.session.v1",
  defaultName: "Jack Sparrow",
  defaultPassword: "sociq@123",

  users: function () {
    return JSON.parse(localStorage.getItem(this.usersKey) || "[]");
  },

  find: function (users, field, value) {
    for (var i = 0; i < users.length; i++) {
      if (users[i][field] === value) return users[i];
    }
  },

  current: function () {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    if (account && !account.profileEdited && account.name !== this.defaultName) {
      account.name = this.defaultName;
      localStorage.setItem(this.usersKey, JSON.stringify(users));
    }
    return account;
  },

  login: function (email, password) {
    var store = this;
    var cleanEmail = email.trim().toLowerCase();
    var users = this.users();
    var account = this.find(users, "email", cleanEmail);
    if (!account) {
      if (users.length === 0) {
        if (password === this.defaultPassword) {
          return this.register(this.defaultName, cleanEmail, password, false);
        }
        return Promise.reject(new Error("The password is incorrect."));
      }
      return Promise.reject(new Error("The email address is incorrect."));
    }
    return this.passwordCode(account.id, password).then(function (code) {
      if (account.code === code) {
        sessionStorage.setItem(store.sessionKey, account.id);
        return;
      }
      if (account.id === "demo" && password === store.defaultPassword) {
        return store.passwordCode(account.id, "SociqDemo26").then(function (legacyCode) {
          if (account.code !== legacyCode) throw new Error("The password is incorrect.");
          account.code = code;
          if (!account.profileEdited) account.name = store.defaultName;
          localStorage.setItem(store.usersKey, JSON.stringify(users));
          sessionStorage.setItem(store.sessionKey, account.id);
        });
      }
      throw new Error("The password is incorrect.");
    });
  },

  logout: function () {
    sessionStorage.removeItem(this.sessionKey);
  },

  register: function (name, email, password, profileEdited) {
    var store = this;
    var id = window.crypto.randomUUID();
    var isEdited = profileEdited !== false;
    email = email.trim().toLowerCase();
    return this.passwordCode(id, password).then(function (code) {
      var users = store.users();
      if (store.find(users, "email", email)) {
        throw new Error("An account already uses this email address.");
      }
      users.push({
        id: id, name: name.trim(), email: email, bio: "", code: code, profileEdited: isEdited,
        preferences: { platform: "", chartMetric: "volume", trendNotices: true, sampleNotices: true }
      });
      localStorage.setItem(store.usersKey, JSON.stringify(users));
      sessionStorage.setItem(store.sessionKey, id);
    });
  },

  updateProfile: function (name, email, bio) {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    email = email.trim().toLowerCase();
    var existing = this.find(users, "email", email);
    if (!name.trim()) throw new Error("Enter your name.");
    if (existing && existing.id !== account.id) {
      throw new Error("An account already uses this email address.");
    }
    account.name = name.trim();
    account.email = email;
    account.bio = bio.trim();
    account.profileEdited = true;
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return account;
  },

  updatePreferences: function (preferences) {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    account.preferences = preferences;
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return account;
  },

  recordSearch: function (filters, results) {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    if (!account) return null;
    var history = Array.isArray(account.searchHistory) ? account.searchHistory : [];
    var key = [filters.q || "", filters.from || "", filters.to || "", filters.platform || ""].join("|");
    var topics = [];
    var totalMatches = 0;
    for (var i = 0; i < results.length; i++) {
      totalMatches += results[i].matches.length;
      topics.push({
        id: results[i].topic.id,
        name: results[i].topic.name,
        category: results[i].topic.category,
        matches: results[i].matches.length
      });
    }
    var filtered = [];
    for (var j = 0; j < history.length; j++) {
      if (history[j].key !== key) filtered.push(history[j]);
    }
    filtered.unshift({
      key: key,
      filters: {
        q: filters.q || "",
        from: filters.from || "",
        to: filters.to || "",
        platform: filters.platform || ""
      },
      topics: topics,
      totalMatches: totalMatches,
      searchedAt: new Date().toISOString()
    });
    account.searchHistory = filtered.slice(0, 25);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return account;
  },

  removeSearch: function (index) {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    if (!account || !Array.isArray(account.searchHistory)) return account;
    account.searchHistory.splice(index, 1);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return account;
  },

  clearHistory: function () {
    var users = this.users();
    var account = this.find(users, "id", sessionStorage.getItem(this.sessionKey));
    if (!account) return account;
    account.searchHistory = [];
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return account;
  },

  updatePassword: function (oldPassword, newPassword) {
    var store = this;
    var account = this.current();
    return this.passwordCode(account.id, oldPassword).then(function (oldCode) {
      if (oldCode !== account.code) throw new Error("The current password is incorrect.");
      return store.passwordCode(account.id, newPassword);
    }).then(function (newCode) {
      var users = store.users();
      var saved = store.find(users, "id", account.id);
      if (saved.code !== account.code) throw new Error("The password has changed. Try again.");
      saved.code = newCode;
      localStorage.setItem(store.usersKey, JSON.stringify(users));
    });
  },

  resetPassword: function (email, newPassword) {
    var store = this;
    var cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return Promise.reject(new Error("Enter your email address."));
    if (!newPassword || newPassword.length < 8) {
      return Promise.reject(new Error("Use at least 8 characters for your new password."));
    }
    var users = this.users();
    var account = this.find(users, "email", cleanEmail);
    if (!account) {
      var id = window.crypto.randomUUID();
      return this.passwordCode(id, newPassword).then(function (code) {
        var latestUsers = store.users();
        latestUsers.push({
          id: id,
          name: store.defaultName,
          email: cleanEmail,
          bio: "",
          code: code,
          profileEdited: false,
          preferences: { platform: "", chartMetric: "volume", trendNotices: true, sampleNotices: true }
        });
        localStorage.setItem(store.usersKey, JSON.stringify(latestUsers));
      });
    }
    return this.passwordCode(account.id, newPassword).then(function (newCode) {
      var latestUsers = store.users();
      var saved = store.find(latestUsers, "id", account.id);
      if (!saved) throw new Error("Unable to find that account.");
      saved.code = newCode;
      localStorage.setItem(store.usersKey, JSON.stringify(latestUsers));
    });
  },

  // Use a browser method so the sample password is not stored as readable text.
  passwordCode: function (id, password) {
    var text = new TextEncoder().encode(id + ":" + password);
    return window.crypto.subtle.digest("SHA-256", text).then(function (buffer) {
      var bytes = new Uint8Array(buffer);
      var code = "";
      for (var i = 0; i < bytes.length; i++) {
        code += ("0" + bytes[i].toString(16)).slice(-2);
      }
      return code;
    });
  }
};
