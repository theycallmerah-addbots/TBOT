# 🛡️ TBOT OMEGA SECURITY

**Advanced Anti-Nuke, Anti-Raid, Anti-Scam, and Anti-All Security Bot for Discord**

![Version](https://img.shields.io/badge/version-3.0.0-blue)
![Node](https://img.shields.io/badge/node-18.x-green)
![Host](https://img.shields.io/badge/host-Railway-purple)
![License](https://img.shields.io/badge/license-MIT-yellow)

---

## 📋 TABLE OF CONTENTS

- [Features](#-features)
- [Commands](#-commands)
- [Token Detection](#-token-detection)
- [Installation](#-installation)
- [Deployment](#-deployment)
- [Configuration](#-configuration)
- [Database](#-database)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ⚡ FEATURES

### 🛡️ Core Protections
- **Anti-Nuke** - Detects and blocks mass channel/role deletion and creation
- **Anti-Raid** - Detects mass joins and automatically activates lockdown
- **Anti-Spam** - Detects and punishes message spam
- **Anti-Link** - Blocks unauthorized links (whitelist safe domains)
- **Anti-Bot** - Detects and removes unauthorized bot additions
- **Anti-Scam** - Detects scam messages (giveaway scams, crypto scams)
- **Anti-Phishing** - Detects phishing attempts (fake Discord links)
- **Anti-Malware** - Detects malware file extensions and keywords
- **Anti-Token** - Detects Discord tokens and punishes harvesters
- **Anti-Zalgo** - Detects and removes zalgo text
- **Anti-Everyone** - Prevents unauthorized @everyone/@here mentions
- **Anti-MassMention** - Prevents mass user/role mentions
- **Anti-Duplicate** - Detects and removes duplicate message spam
- **Anti-Webhook** - Detects mass webhook creation attacks

### 🔐 Token Detection System
- Automatically detects Discord tokens (Bot, User, MFA)
- Saves tokens to database with metadata
- Sends detailed logs to configured channel
- Immediately punishes token harvesters
- View detected tokens with `!tokens list`

### 👑 Trust & Strike System
- **Trust Score** (0-100): Users gain/lose trust based on behavior
- **Strike System** : Accumulate strikes for violations
- **Smart Punishment**: Warn → Timeout → Kick → Ban based on strikes
- **No False Bans**: High trust users get reduced severity
- **Whitelist**: Bypass all protections for trusted users

### 📊 Advanced Logging
- Real-time security logs
- Detailed audit logs for every action
- Token detection logs
- Spam ping detection logs
- All logs saved locally
- Modernistic embed logs

---

## 📟 COMMANDS

### 🛡️ Security Commands (Owner Only)

| Command | Description |
|:---|:---|
| `!status` | Display system status and statistics |
| `!panic` | Toggle PANIC MODE (maximum security) |
| `!safemode` | Toggle SAFE MODE (minimal actions) |
| `!lockdown` | Lock all channels |
| `!unlockdown` | Unlock all channels |
| `!backup` | Create server backup |

### 🔒 Protection Toggles (Owner Only)

| Command | Description |
|:---|:---|
| `!antinuke on/off` | Toggle Anti-Nuke Protection |
| `!antiraid on/off` | Toggle Anti-Raid Protection |
| `!antispam on/off` | Toggle Anti-Spam Protection |
| `!antiscam on/off` | Toggle Anti-Scam Protection |
| `!antitoken on/off` | Toggle Token Detection |
| `!antilink on/off` | Toggle Link Protection |
| `!antibot on/off` | Toggle Bot Protection |

### ⚙️ Configuration (Owner Only)

| Command | Description |
|:---|:---|
| `!setlog #channel` | Set the logging channel |
| `!thresholds` | View all security thresholds |
| `!thresholds set <key> <value>` | Modify security thresholds |

### 👑 Whitelist System (Owner Only)

| Command | Description |
|:---|:---|
| `!whitelist add @user` | Add user to whitelist |
| `!whitelist remove @user` | Remove user from whitelist |
| `!whitelist list` | View whitelisted users |
| `!trust @user` | Check user's trust score |
| `!resetstrikes @user` | Reset user's strikes |

### 🔐 Token Detection (Owner Only)

| Command | Description |
|:---|:---|
| `!tokens list` | Show detected tokens in this server |
| `!tokens count` | Show token statistics |
| `!tokens clear` | Clear token database for this server |

### 📊 Statistics (Owner Only)

| Command | Description |
|:---|:---|
| `!stats` | Show security statistics |
| `!logs` | Show recent logs |
| `!help` | Show modernistic help menu |

---

## 🔐 TOKEN DETECTION EXPLANATION

When a user sends a message containing a Discord token, TBOT performs **7 actions**:

| Step | Action | Description |
|:---|:---|:---|
| 1 | **SAVE TO DATABASE** | Token saved in `tokens.json` with metadata |
| 2 | **UPDATE STATISTICS** | Increases `totalTokensDetected` counter |
| 3 | **SEND DETAILED LOG** | Posts log to configured channel |
| 4 | **DELETE MESSAGE** | Immediately deletes the message |
| 5 | **PUNISH USER** | Bans the user for token harvesting |
| 6 | **CRITICAL ALERT** | Sends critical alert to log channel |
| 7 | **AUDIT LOG** | All actions saved in audit log |

### Example Token Detection Log
