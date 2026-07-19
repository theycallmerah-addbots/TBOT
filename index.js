require('dotenv').config();
const {
  Client, GatewayIntentBits, AuditLogEvent, PermissionsBitField,
  Events, EmbedBuilder, ChannelType, Partials, ActivityType
} = require('discord.js');
const express = require('express');
const fs = require('fs');
const path = require('path');

// ============================================================
//  ████████╗██████╗  ██████╗ ████████╗
//  ╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝
//     ██║   ██████╔╝██║   ██║   ██║   
//     ██║   ██╔══██╗██║   ██║   ██║   
//     ██║   ██████╔╝╚██████╔╝   ██║   
//     ╚═╝   ╚═════╝  ╚═════╝    ╚═╝   
// ============================================================

console.log('[TBOT] ========================================');
console.log('[TBOT] TBOT OMEGA SECURITY PROTOCOL INITIALIZING');
console.log('[TBOT] NODE_VERSION:', process.version);
console.log('[TBOT] HOST: RAILWAY');
console.log('[TBOT] ========================================');

// ============================================================
// EXPRESS SERVER (KEEPS BOT AWAKE ON RAILWAY)
// ============================================================
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('TBOT OMEGA SECURITY SYSTEM ACTIVE - HOSTED ON RAILWAY');
});

app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    uptime: process.uptime(),
    version: 'OMEGA_3.0',
    host: 'RAILWAY'
  });
});

app.listen(PORT, () => {
  console.log(`[TBOT] WEB_SERVER_ACTIVE ON PORT ${PORT}`);
  console.log(`[TBOT] HOST: RAILWAY`);
});

// ============================================================
// DISCORD CLIENT SETUP
// ============================================================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember]
});

// ============================================================
// DATABASE SYSTEM
// ============================================================
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('[TBOT] DATA_DIRECTORY_CREATED');
}

const db = {
  config: path.join(dataDir, 'config.json'),
  whitelist: path.join(dataDir, 'whitelist.json'),
  blacklist: path.join(dataDir, 'blacklist.json'),
  stats: path.join(dataDir, 'stats.json'),
  backup: path.join(dataDir, 'backup.json'),
  invites: path.join(dataDir, 'invites.json'),
  trust: path.join(dataDir, 'trust.json'),
  strikes: path.join(dataDir, 'strikes.json'),
  actions: path.join(dataDir, 'actions.json'),
  lockdown: path.join(dataDir, 'lockdown.json'),
  logs: path.join(dataDir, 'logs.json'),
  tokens: path.join(dataDir, 'tokens.json')
};

Object.values(db).forEach(file => {
  if (!fs.existsSync(file)) {
    const defaults = {
      'whitelist.json': { users: [], roles: [], admins: [] },
      'blacklist.json': { domains: [], tokens: [], users: [], ips: [] },
      'strikes.json': {},
      'actions.json': {},
      'lockdown.json': {},
      'logs.json': {},
      'trust.json': {},
      'stats.json': { totalBans: 0, totalKicks: 0, totalTimeouts: 0, totalWarnings: 0, totalTokensDetected: 0 },
      'tokens.json': { detected: [] },
      'config.json': {},
      'backup.json': {},
      'invites.json': {}
    };
    const defaultData = defaults[path.basename(file)] || {};
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2));
    console.log(`[TBOT] DATABASE_CREATED: ${path.basename(file)}`);
  }
});

const load = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
};

const save = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('[TBOT] SAVE_ERROR:', err.message);
  }
};

// ============================================================
// CONFIG SYSTEM
// ============================================================
function getConfig(guildId) {
  const config = load(db.config);
  if (!config[guildId]) {
    config[guildId] = {
      logChannel: null,
      logWebhook: null,
      logLevel: 'ALL',
      antinuke: true,
      antiraid: true,
      antispam: true,
      antilink: true,
      antibot: true,
      antiscam: true,
      antiphishing: true,
      antimalware: true,
      antitoken: true,
      antizalgo: true,
      antieveryone: true,
      antimassmention: true,
      antiduplicate: true,
      antiwebhook: true,
      antijoin: true,
      raidThreshold: 8,
      raidWindow: 15000,
      spamThreshold: 5,
      spamWindow: 3000,
      mentionLimit: 4,
      duplicateThreshold: 3,
      duplicateWindow: 5000,
      maxActions: 10,
      actionWindow: 30000,
      maxStrikes: 12,
      banThreshold: 10,
      kickThreshold: 6,
      timeoutThreshold: 4,
      minAccountAge: 5,
      minJoinAge: 5,
      autoLockdown: true,
      lockdownDuration: 300000,
      autoBan: true,
      autoKick: true,
      autoTimeout: true,
      trustSystem: true,
      minTrustScore: 20,
      verificationLevel: 'NONE',
      panicMode: false,
      safeMode: false,
      autoBackup: true,
      backupInterval: 3600000,
      trackInvites: true,
      welcomeMessage: null,
      welcomeChannel: null,
      logSpamPings: true,
      logTokenDetection: true,
      logBotAdd: true
    };
    save(db.config, config);
  }
  return config[guildId];
}

function saveConfig(guildId, cfg) {
  const config = load(db.config);
  config[guildId] = cfg;
  save(db.config, config);
}

// ============================================================
// TRUST & STRIKE SYSTEM
// ============================================================
function getTrust(guildId, userId) {
  const trustData = load(db.trust);
  const key = `${guildId}:${userId}`;
  return trustData[key] || 50;
}

function updateTrust(guildId, userId, delta, reason = '') {
  const trustData = load(db.trust);
  const key = `${guildId}:${userId}`;
  const current = trustData[key] || 50;
  const newScore = Math.max(0, Math.min(100, current + delta));
  trustData[key] = newScore;
  
  if (!trustData.history) trustData.history = {};
  if (!trustData.history[key]) trustData.history[key] = [];
  trustData.history[key].push({
    timestamp: Date.now(),
    oldScore: current,
    newScore: newScore,
    delta: delta,
    reason: reason
  });
  if (trustData.history[key].length > 50) trustData.history[key].shift();
  
  save(db.trust, trustData);
  return newScore;
}

function getStrikes(guildId, userId) {
  const strikeData = load(db.strikes);
  const key = `${guildId}:${userId}`;
  return strikeData[key] || 0;
}

function addStrike(guildId, userId, amount = 1, reason = '') {
  const strikeData = load(db.strikes);
  const key = `${guildId}:${userId}`;
  const current = strikeData[key] || 0;
  const newStrikes = Math.max(0, current + amount);
  strikeData[key] = newStrikes;
  
  if (!strikeData.reasons) strikeData.reasons = {};
  if (!strikeData.reasons[key]) strikeData.reasons[key] = [];
  strikeData.reasons[key].push({
    timestamp: Date.now(),
    amount: amount,
    reason: reason
  });
  if (strikeData.reasons[key].length > 20) strikeData.reasons[key].shift();
  
  save(db.strikes, strikeData);
  return newStrikes;
}

function resetStrikes(guildId, userId) {
  const strikeData = load(db.strikes);
  const key = `${guildId}:${userId}`;
  delete strikeData[key];
  if (strikeData.reasons) delete strikeData.reasons[key];
  save(db.strikes, strikeData);
}

// ============================================================
// ACTION TRACKER
// ============================================================
const actionTracker = new Map();

function trackAction(userId, actionType, guildId, window = 30000) {
  const key = `${guildId}:${userId}:${actionType}`;
  const now = Date.now();
  const times = (actionTracker.get(key) || []).filter(t => now - t < window);
  times.push(now);
  actionTracker.set(key, times);
  return times.length;
}

function getActionHistory(userId, guildId) {
  const key = `${guildId}:${userId}`;
  const actions = load(db.actions);
  return actions[key] || [];
}

function logAction(userId, guildId, action, details = {}) {
  const actions = load(db.actions);
  const key = `${guildId}:${userId}`;
  if (!actions[key]) actions[key] = [];
  actions[key].push({
    timestamp: Date.now(),
    action: action,
    details: details
  });
  if (actions[key].length > 100) actions[key].shift();
  save(db.actions, actions);
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================
const isOwner = (id) => id === process.env.OWNER_ID;
const isWhitelisted = (guildId, userId) => {
  const whitelist = load(db.whitelist);
  return whitelist.users?.includes(userId) || false;
};
const isAdminWhitelisted = (guildId, userId) => {
  const whitelist = load(db.whitelist);
  return whitelist.admins?.includes(userId) || false;
};

const isBypassed = (guildId, userId) => {
  return isOwner(userId) || isWhitelisted(guildId, userId) || isAdminWhitelisted(guildId, userId);
};

const hasHighTrust = (guildId, userId) => {
  return getTrust(guildId, userId) >= 70;
};

// ============================================================
// TOKEN DETECTION SYSTEM
// ============================================================
function detectTokens(content) {
  const tokens = [];
  
  // Discord Bot Token Pattern
  const botTokenRegex = /[MNO][a-zA-Z\d_-]{23}\.[a-zA-Z\d_-]{6}\.[a-zA-Z\d_-]{27}/g;
  const userTokenRegex = /[a-zA-Z\d]{24}\.[a-zA-Z\d]{6}\.[a-zA-Z\d]{27}/g;
  const mfaTokenRegex = /mfa\.[a-zA-Z\d_-]{84}/g;
  
  let match;
  while ((match = botTokenRegex.exec(content)) !== null) {
    tokens.push({ type: 'BOT_TOKEN', token: match[0] });
  }
  while ((match = userTokenRegex.exec(content)) !== null) {
    tokens.push({ type: 'USER_TOKEN', token: match[0] });
  }
  while ((match = mfaTokenRegex.exec(content)) !== null) {
    tokens.push({ type: 'MFA_TOKEN', token: match[0] });
  }
  
  return tokens;
}

// ============================================================
// ADVANCED SPAM PING DETECTION
// ============================================================
function detectSpamPings(content) {
  const results = {
    everyone: false,
    here: false,
    userMentions: [],
    roleMentions: [],
    totalMentions: 0
  };
  
  results.everyone = content.includes('@everyone');
  results.here = content.includes('@here');
  
  const userMentionRegex = /<@!?(\d+)>/g;
  let match;
  while ((match = userMentionRegex.exec(content)) !== null) {
    results.userMentions.push(match[1]);
  }
  
  const roleMentionRegex = /<@&(\d+)>/g;
  while ((match = roleMentionRegex.exec(content)) !== null) {
    results.roleMentions.push(match[1]);
  }
  
  results.totalMentions = results.userMentions.length + results.roleMentions.length + (results.everyone ? 1 : 0) + (results.here ? 1 : 0);
  
  return results;
}

// ============================================================
// THREAT DETECTION SYSTEM
// ============================================================
const threats = {
  phishing: [
    /disc0rd/i, /discrod/i, /dlscord/i, /disccord/i, /discord\.gift/i,
    /free.*nitro/i, /nitro.*free/i, /steam.*gift/i, /gift.*steam/i,
    /hack.*account/i, /verify.*account/i, /suspicious.*activity/i,
    /claim.*prize/i, /you\.?won/i, /congratulations.*free/i,
    /discord\.com\/gifts/i, /discordapp\.com\/gifts/i
  ],
  token: [
    /[MNO][a-zA-Z\d_-]{23}\.[a-zA-Z\d_-]{6}\.[a-zA-Z\d_-]{27}/,
    /[a-zA-Z\d]{24}\.[a-zA-Z\d]{6}\.[a-zA-Z\d]{27}/,
    /mfa\.[a-zA-Z\d_-]{84}/,
    /bot\s*token/i
  ],
  malware: [
    /\.exe\b/i, /\.scr\b/i, /\.bat\b/i, /\.cmd\b/i, /\.vbs\b/i,
    /\.jar\b/i, /\.apk\b/i, /\.dmg\b/i, /\.pkg\b/i,
    /download.*virus/i, /malware/i, /trojan/i, /ransomware/i,
    /keylogger/i, /spyware/i, /adware/i
  ],
  scam: [
    /giveaway/i, /free\s*robux/i, /free\s*vbucks/i, /free\s*gems/i,
    /steam.*giveaway/i, /discord.*giveaway/i, /nitro.*giveaway/i,
    /minecraft.*free/i, /free\s*game/i, /free\s*money/i,
    /invest.*crypto/i, /bitcoin.*giveaway/i, /eth.*giveaway/i,
    /nft.*giveaway/i, /airdrop/i, /presale/i
  ],
  invite: [
    /discord\.gg\/[a-zA-Z0-9]+/i,
    /discord\.com\/invite\/[a-zA-Z0-9]+/i,
    /discordapp\.com\/invite\/[a-zA-Z0-9]+/i
  ]
};

const checkThreat = (content) => {
  if (!content) return null;
  
  for (const pattern of threats.phishing) {
    if (pattern.test(content)) return { type: 'PHISHING', severity: 10 };
  }
  for (const pattern of threats.token) {
    if (pattern.test(content)) return { type: 'TOKEN_HARVEST', severity: 10 };
  }
  for (const pattern of threats.malware) {
    if (pattern.test(content)) return { type: 'MALWARE', severity: 9 };
  }
  for (const pattern of threats.scam) {
    if (pattern.test(content)) return { type: 'SCAM', severity: 8 };
  }
  
  const blacklist = load(db.blacklist);
  for (const domain of blacklist.domains || []) {
    if (content.toLowerCase().includes(domain.toLowerCase())) {
      return { type: 'BLACKLISTED_DOMAIN', severity: 6 };
    }
  }
  
  return null;
};

const hasZalgo = (text) => /[\u0300-\u036f\u0489]{3,}/.test(text);
const hasEveryone = (content) => /@everyone|@here/.test(content);
const countMentions = (content) => (content.match(/<@\d+>/g) || []).length;
const countUniqueMentions = (content) => {
  const matches = content.match(/<@\d+>/g) || [];
  return new Set(matches).size;
};

// ============================================================
// MODERNISTIC HELP COMMAND
// ============================================================
async function sendModernHelp(message) {
  const embed = new EmbedBuilder()
    .setTitle('⚡ TBOT OMEGA SECURITY COMMAND CENTER')
    .setDescription('```\nADVANCED SECURITY PROTOCOL v3.0\nHOST: RAILWAY\n```')
    .setColor(0x0099ff)
    .setTimestamp()
    .setFooter({ text: 'TBOT OMEGA | MODERN SECURITY' })
    .addFields(
      { 
        name: '🛡️ SECURITY COMMANDS', 
        value: '```\n!status      ─ Display system status\n!panic       ─ Toggle PANIC MODE\n!safemode    ─ Toggle SAFE MODE\n!lockdown    ─ Lock all channels\n!unlockdown  ─ Unlock all channels\n!backup      ─ Create server backup\n```', 
        inline: false 
      },
      { 
        name: '🔒 PROTECTION TOGGLES', 
        value: '```\n!antinuke on/off   ─ Anti-Nuke Protection\n!antiraid on/off   ─ Anti-Raid Protection\n!antispam on/off   ─ Anti-Spam Protection\n!antiscam on/off   ─ Anti-Scam Protection\n!antitoken on/off  ─ Token Detection\n!antilink on/off   ─ Link Protection\n!antibot on/off    ─ Bot Protection\n```', 
        inline: false 
      },
      { 
        name: '⚙️ CONFIGURATION', 
        value: '```\n!setlog #channel   ─ Set log channel\n!thresholds        ─ View thresholds\n!thresholds set    ─ Modify thresholds\n```', 
        inline: false 
      },
      { 
        name: '👑 WHITELIST SYSTEM', 
        value: '```\n!whitelist add @user   ─ Add user to whitelist\n!whitelist remove @user ─ Remove from whitelist\n!whitelist list        ─ View whitelisted users\n!trust @user           ─ Check trust score\n!resetstrikes @user    ─ Reset user strikes\n```', 
        inline: false 
      },
      { 
        name: '🔐 TOKEN DETECTION', 
        value: '```\n!tokens list      ─ Show detected tokens\n!tokens count     ─ Show token statistics\n!tokens clear     ─ Clear token database\n```', 
        inline: false 
      },
      { 
        name: '📊 STATISTICS', 
        value: '```\n!stats    ─ Show security statistics\n!logs     ─ Show recent logs\n!help     ─ Show this menu\n```', 
        inline: false 
      },
      { 
        name: '💻 SYSTEM INFO', 
        value: '```\nBOT NAME: TBOT OMEGA\nVERSION: 3.0\nHOST: RAILWAY\nUPTIME: ONLINE\nPROTECTIONS: ALL ACTIVE\n```', 
        inline: false 
      }
    );

  await message.reply({ embeds: [embed] });
}

// ============================================================
// THRESHOLD COMMAND
// ============================================================
async function sendThresholds(message, guild) {
  const cfg = getConfig(guild.id);
  
  const embed = new EmbedBuilder()
    .setTitle('⚙️ SECURITY THRESHOLDS')
    .setColor(0x0099ff)
    .setTimestamp()
    .setFooter({ text: 'TBOT OMEGA | THRESHOLD CONFIG' })
    .addFields(
      { name: 'RAID PROTECTION', value: '```\nRaid Threshold: ' + cfg.raidThreshold + '\nRaid Window: ' + cfg.raidWindow/1000 + 's\n```', inline: true },
      { name: 'SPAM PROTECTION', value: '```\nSpam Threshold: ' + cfg.spamThreshold + '\nSpam Window: ' + cfg.spamWindow/1000 + 's\n```', inline: true },
      { name: 'MENTION PROTECTION', value: '```\nMention Limit: ' + cfg.mentionLimit + '\n```', inline: true },
      { name: 'PUNISHMENT', value: '```\nMax Strikes: ' + cfg.maxStrikes + '\nBan Threshold: ' + cfg.banThreshold + '\nKick Threshold: ' + cfg.kickThreshold + '\nTimeout Threshold: ' + cfg.timeoutThreshold + '\n```', inline: true },
      { name: 'ACCOUNT PROTECTION', value: '```\nMin Account Age: ' + cfg.minAccountAge + ' days\n```', inline: true },
      { name: 'AUTO ACTIONS', value: '```\nAuto Ban: ' + (cfg.autoBan ? 'ON' : 'OFF') + '\nAuto Kick: ' + (cfg.autoKick ? 'ON' : 'OFF') + '\nAuto Timeout: ' + (cfg.autoTimeout ? 'ON' : 'OFF') + '\nAuto Lockdown: ' + (cfg.autoLockdown ? 'ON' : 'OFF') + '\n```', inline: true }
    );

  await message.reply({ embeds: [embed] });
}

// ============================================================
// TOKEN COMMANDS
// ============================================================
async function handleTokenCommands(message, args, guild) {
  const subCommand = args[1]?.toLowerCase();
  
  if (subCommand === 'list') {
    const tokenData = load(db.tokens);
    const guildTokens = tokenData.detected?.filter(t => t.guildId === guild.id) || [];
    
    if (guildTokens.length === 0) {
      await message.reply('```\nNO TOKENS DETECTED IN THIS SERVER\n```');
      return;
    }
    
    const embed = new EmbedBuilder()
      .setTitle('🔐 DETECTED TOKENS')
      .setColor(0xff0000)
      .setTimestamp()
      .setFooter({ text: 'TBOT OMEGA | TOKEN LOG' })
      .addFields(
        { name: 'TOTAL TOKENS', value: `\`\`\`${guildTokens.length}\`\`\``, inline: true },
        { name: 'MOST RECENT', value: `\`\`\`${guildTokens[guildTokens.length-1]?.detectedByTag || 'N/A'}\`\`\``, inline: true }
      );
    
    const recent = guildTokens.slice(-5).reverse();
    let tokenList = '';
    for (const t of recent) {
      tokenList += `[${t.type}] ${t.detectedByTag} - ${t.token.substring(0, 20)}...\n`;
    }
    embed.addFields({ name: 'RECENT TOKENS', value: '```\n' + tokenList + '```', inline: false });
    
    await message.reply({ embeds: [embed] });
    return;
  }
  
  if (subCommand === 'count') {
    const tokenData = load(db.tokens);
    const guildTokens = tokenData.detected?.filter(t => t.guildId === guild.id) || [];
    const stats = load(db.stats);
    
    await message.reply('```\nTOKEN STATISTICS\n═══════════════════════════════════\nTotal Detected: ' + (stats.totalTokensDetected || 0) + '\nIn This Server: ' + guildTokens.length + '\n═══════════════════════════════════\n```');
    return;
  }
  
  if (subCommand === 'clear') {
    const tokenData = load(db.tokens);
    tokenData.detected = tokenData.detected.filter(t => t.guildId !== guild.id);
    save(db.tokens, tokenData);
    await message.reply('```\nTOKEN LOG CLEARED FOR THIS SERVER\n```');
    return;
  }
}

// ============================================================
// ADVANCED LOGGING SYSTEM
// ============================================================
async function sendLog(guild, title, description, fields = [], color = 0x00ff88, critical = false) {
  try {
    const cfg = getConfig(guild.id);
    if (!cfg.logChannel) return;
    const channel = guild.channels.cache.get(cfg.logChannel);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setTitle(`[ ${critical ? 'CRITICAL' : 'SECURITY'} ] ${title}`)
      .setDescription(description)
      .setColor(color)
      .setTimestamp()
      .setFooter({ text: 'TBOT OMEGA SECURITY | HOST: RAILWAY' });

    if (fields.length > 0) embed.addFields(fields);
    await channel.send({ embeds: [embed] }).catch(() => {});
    
    saveToLogFile(guild.id, title, description, fields, critical);
  } catch (err) {
    console.error('[TBOT] LOG_ERROR:', err.message);
  }
}

async function sendDetailedLog(guild, data) {
  try {
    const cfg = getConfig(guild.id);
    if (!cfg.logChannel) return;
    const channel = guild.channels.cache.get(cfg.logChannel);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setTitle('[ DETAILED LOG ]')
      .setDescription('`' + data.action + '`')
      .setColor(0x0099ff)
      .setTimestamp()
      .addFields(data.fields || [])
      .setFooter({ text: 'TBOT OMEGA SECURITY | HOST: RAILWAY' });

    await channel.send({ embeds: [embed] }).catch(() => {});
    saveToLogFile(guild.id, data.action, data.description, data.fields, false);
  } catch (err) {
    console.error('[TBOT] DETAILED_LOG_ERROR:', err.message);
  }
}

function saveToLogFile(guildId, title, description, fields, critical) {
  try {
    const logs = load(db.logs);
    if (!logs[guildId]) logs[guildId] = [];
    logs[guildId].push({
      timestamp: new Date().toISOString(),
      title: title,
      description: description,
      fields: fields,
      critical: critical
    });
    if (logs[guildId].length > 1000) logs[guildId].shift();
    save(db.logs, logs);
  } catch (err) {
    console.error('[TBOT] FILE_LOG_ERROR:', err.message);
  }
}

// ============================================================
// SMART PUNISHMENT SYSTEM
// ============================================================
async function smartPunish(guild, userId, severity, reason, instant = false) {
  if (isBypassed(guild.id, userId)) {
    console.log(`[TBOT] BYPASSED: ${userId} - ${reason}`);
    return 'whitelisted';
  }

  let member = null;
  for (let i = 0; i < 3; i++) {
    try {
      member = await guild.members.fetch(userId);
      break;
    } catch {
      await new Promise(r => setTimeout(r, 500));
    }
  }
  if (!member) return 'not_found';

  if (hasHighTrust(guild.id, userId)) {
    severity = Math.max(1, severity - 3);
  }

  const cfg = getConfig(guild.id);
  const currentStrikes = getStrikes(guild.id, userId);
  const newStrikes = addStrike(guild.id, userId, severity, reason);
  
  updateTrust(guild.id, userId, -severity * 5, reason);
  logAction(userId, guild.id, 'PUNISHMENT', {
    severity: severity,
    reason: reason,
    strikes: newStrikes,
    instant: instant
  });

  let action = 0;

  if (instant) {
    action = 4;
  } else if (newStrikes >= cfg.maxStrikes) {
    action = 3;
  } else if (newStrikes >= cfg.banThreshold && cfg.autoBan) {
    action = 3;
  } else if (newStrikes >= cfg.kickThreshold && cfg.autoKick) {
    action = 2;
  } else if (newStrikes >= cfg.timeoutThreshold && cfg.autoTimeout) {
    action = 1;
  } else {
    action = 0;
  }

  let result = 'warning';
  try {
    if (action === 4 || action === 3) {
      if (member.bannable) {
        await member.ban({ reason: `TBOT: ${reason} | STRIKES: ${newStrikes}` });
        result = 'banned';
        const stats = load(db.stats);
        stats.totalBans = (stats.totalBans || 0) + 1;
        save(db.stats, stats);
        
        await sendLog(guild, 'USER_BANNED', 'User has been banned from the system', [
          { name: 'USER', value: `<@${userId}>`, inline: true },
          { name: 'REASON', value: reason, inline: true },
          { name: 'STRIKES', value: `${newStrikes}`, inline: true },
          { name: 'TRUST_SCORE', value: `${getTrust(guild.id, userId)}/100`, inline: true }
        ], 0xff0000, true);
      }
    } else if (action === 2) {
      if (member.kickable) {
        await member.kick(`TBOT: ${reason} | STRIKES: ${newStrikes}`);
        result = 'kicked';
        const stats = load(db.stats);
        stats.totalKicks = (stats.totalKicks || 0) + 1;
        save(db.stats, stats);
        
        await sendLog(guild, 'USER_KICKED', 'User has been removed from the system', [
          { name: 'USER', value: `<@${userId}>`, inline: true },
          { name: 'REASON', value: reason, inline: true },
          { name: 'STRIKES', value: `${newStrikes}`, inline: true }
        ], 0xff6600, true);
      }
    } else if (action === 1) {
      if (member.moderatable) {
        await member.timeout(600000, `TBOT: ${reason}`);
        result = 'timeout';
        const stats = load(db.stats);
        stats.totalTimeouts = (stats.totalTimeouts || 0) + 1;
        save(db.stats, stats);
        
        await sendLog(guild, 'USER_TIMEOUT', 'User has been temporarily restricted', [
          { name: 'USER', value: `<@${userId}>`, inline: true },
          { name: 'REASON', value: reason, inline: true },
          { name: 'DURATION', value: '10 MINUTES', inline: true },
          { name: 'STRIKES', value: `${newStrikes}`, inline: true }
        ], 0xffaa00, true);
      }
    } else {
      await sendLog(guild, 'USER_WARNED', 'User has received a warning', [
        { name: 'USER', value: `<@${userId}>`, inline: true },
        { name: 'REASON', value: reason, inline: true },
        { name: 'STRIKES', value: `${newStrikes}/${cfg.maxStrikes}`, inline: true }
      ], 0xffff00);
      result = 'warning';
    }
  } catch (err) {
    console.error('[TBOT] PUNISH_ERROR:', err.message);
    result = 'failed';
  }

  return result;
}

// ============================================================
// AUDIT LOG HELPER
// ============================================================
async function getAuditExecutor(guild, actionType, targetId = null, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      await new Promise(r => setTimeout(r, 300));
      const logs = await guild.fetchAuditLogs({ limit: 10, type: actionType });
      let entry = targetId ? logs.entries.find(e => e.target?.id === targetId) : logs.entries.first();
      if (entry && entry.executor) {
        return entry.executor;
      }
    } catch (err) {
      console.error('[TBOT] AUDIT_ERROR:', err.message);
    }
  }
  return null;
}

// ============================================================
// READY EVENT
// ============================================================
client.once(Events.ClientReady, () => {
  console.log('[TBOT] ========================================');
  console.log('[TBOT] TBOT OMEGA SECURITY SYSTEM ONLINE');
  console.log('[TBOT] ========================================');
  console.log(`[TBOT] OWNER: ${process.env.OWNER_ID}`);
  console.log(`[TBOT] BOT: ${client.user.tag} (${client.user.id})`);
  console.log(`[TBOT] SERVERS: ${client.guilds.cache.size}`);
  console.log(`[TBOT] NODE: ${process.version}`);
  console.log(`[TBOT] HOST: RAILWAY`);
  console.log('[TBOT] ========================================');

  client.user.setActivity('TBOT OMEGA SECURITY', { type: ActivityType.Watching });

  setInterval(() => {
    client.guilds.cache.forEach(guild => {
      const cfg = getConfig(guild.id);
      if (cfg.autoBackup !== false) {
        createBackup(guild);
      }
    });
  }, 3600000);
});

// ============================================================
// MESSAGE CREATE EVENT
// ============================================================
client.on(Events.MessageCreate, async (message) => {
  if (!message.guild) return;
  if (message.author.id === client.user.id) return;
  if (message.author.system) return;
  if (message.webhookId) return;

  const cfg = getConfig(message.guild.id);
  const authorId = message.author.id;
  const guildId = message.guild.id;
  const content = message.content;

  if (isBypassed(guildId, authorId)) return;

  // ============================================================
  // OWNER & ADMIN COMMANDS
  // ============================================================
  if (message.content.startsWith('!')) {
    const args = message.content.slice(1).trim().split(/ +/);
    const cmd = args[0].toLowerCase();

    // !HELP
    if (cmd === 'help') {
      await sendModernHelp(message);
      return;
    }

    // !THRESHOLDS
    if (cmd === 'thresholds') {
      if (args[1] === 'set') {
        if (!isOwner(authorId)) {
          await message.reply('```\nPERMISSION DENIED: OWNER ONLY\n```');
          return;
        }
        const key = args[2];
        const value = parseInt(args[3]);
        if (key && !isNaN(value)) {
          cfg[key] = value;
          saveConfig(guildId, cfg);
          await message.reply(`\`\`\`THRESHOLD UPDATED: ${key} = ${value}\`\`\``);
        } else {
          await message.reply('```\nUSAGE: !thresholds set <key> <value>\nKEYS: raidThreshold, spamThreshold, mentionLimit, maxStrikes, banThreshold, kickThreshold, timeoutThreshold, minAccountAge\n```');
        }
        return;
      }
      await sendThresholds(message, message.guild);
      return;
    }

    // !TOKENS
    if (cmd === 'tokens') {
      if (!isOwner(authorId)) {
        await message.reply('```\nPERMISSION DENIED: OWNER ONLY\n```');
        return;
      }
      await handleTokenCommands(message, args, message.guild);
      return;
    }

    // !STATS
    if (cmd === 'stats') {
      const stats = load(db.stats);
      const tokenData = load(db.tokens);
      const guildTokens = tokenData.detected?.filter(t => t.guildId === guildId) || [];
      
      const embed = new EmbedBuilder()
        .setTitle('📊 SECURITY STATISTICS')
        .setColor(0x0099ff)
        .setTimestamp()
        .setFooter({ text: 'TBOT OMEGA | STATS' })
        .addFields(
          { name: 'PUNISHMENTS', value: `\`\`\`Total Bans: ${stats.totalBans || 0}\nTotal Kicks: ${stats.totalKicks || 0}\nTotal Timeouts: ${stats.totalTimeouts || 0}\nTotal Warnings: ${stats.totalWarnings || 0}\`\`\``, inline: true },
          { name: 'TOKENS', value: `\`\`\`Total Detected: ${stats.totalTokensDetected || 0}\nIn This Server: ${guildTokens.length}\`\`\``, inline: true },
          { name: 'SERVER INFO', value: `\`\`\`Members: ${message.guild.memberCount}\nChannels: ${message.guild.channels.cache.size}\nRoles: ${message.guild.roles.cache.size}\`\`\``, inline: true }
        );
      
      await message.reply({ embeds: [embed] });
      return;
    }

    // !LOGS
    if (cmd === 'logs') {
      if (!isOwner(authorId)) {
        await message.reply('```\nPERMISSION DENIED: OWNER ONLY\n```');
        return;
      }
      const logs = load(db.logs);
      const guildLogs = logs[guildId] || [];
      const recent = guildLogs.slice(-10).reverse();
      
      let logText = '';
      for (const log of recent) {
        logText += `[${new Date(log.timestamp).toLocaleTimeString()}] ${log.critical ? '⚠️' : '📋'} ${log.title}\n`;
      }
      
      await message.reply('```\nRECENT LOGS\n═══════════════════════════════════\n' + (logText || 'NO LOGS AVAILABLE') + '\n═══════════════════════════════════\n```');
      return;
    }

    // !STATUS
    if (cmd === 'status') {
      const stats = load(db.stats);
      const embed = new EmbedBuilder()
        .setTitle('[ TBOT OMEGA SECURITY STATUS ]')
        .setColor(0x0099ff)
        .setTimestamp()
        .addFields(
          { name: 'CORE PROTECTIONS', value: '==================', inline: false },
          { name: 'ANTI_NUKE', value: cfg.antinuke ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_RAID', value: cfg.antiraid ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_SPAM', value: cfg.antispam ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_LINK', value: cfg.antilink ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_BOT', value: cfg.antibot ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_SCAM', value: cfg.antiscam ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_PHISHING', value: cfg.antiphishing ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ADVANCED', value: '==================', inline: false },
          { name: 'ANTI_TOKEN', value: cfg.antitoken ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_ZALGO', value: cfg.antizalgo ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'ANTI_EVERYONE', value: cfg.antieveryone ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'SYSTEM', value: '==================', inline: false },
          { name: 'PANIC_MODE', value: cfg.panicMode ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'SAFE_MODE', value: cfg.safeMode ? 'ACTIVE' : 'INACTIVE', inline: true },
          { name: 'STATISTICS', value: '==================', inline: false },
          { name: 'TOTAL_BANS', value: `${stats.totalBans || 0}`, inline: true },
          { name: 'TOTAL_KICKS', value: `${stats.totalKicks || 0}`, inline: true },
          { name: 'TOTAL_TIMEOUTS', value: `${stats.totalTimeouts || 0}`, inline: true },
          { name: 'TOKENS_DETECTED', value: `${stats.totalTokensDetected || 0}`, inline: true },
          { name: 'HOST', value: 'RAILWAY', inline: true }
        )
        .setFooter({ text: 'TBOT OMEGA SECURITY | HOST: RAILWAY' });

      await message.reply({ embeds: [embed] });
      return;
    }

    // !PANIC
    if (cmd === 'panic') {
      if (!isOwner(authorId)) return;
      cfg.panicMode = !cfg.panicMode;
      saveConfig(guildId, cfg);
      await message.reply(`\`\`\`PANIC_MODE: ${cfg.panicMode ? 'ACTIVATED' : 'DEACTIVATED'}\`\`\``);
      if (cfg.panicMode) {
        await sendLog(message.guild, 'PANIC_MODE_ACTIVATED', 'System entered maximum security state', [], 0xff0000, true);
      }
      return;
    }

    // !SAFEMODE
    if (cmd === 'safemode') {
      if (!isOwner(authorId)) return;
      cfg.safeMode = !cfg.safeMode;
      saveConfig(guildId, cfg);
      await message.reply(`\`\`\`SAFE_MODE: ${cfg.safeMode ? 'ACTIVATED' : 'DEACTIVATED'}\`\`\``);
      return;
    }

    // !LOCKDOWN
    if (cmd === 'lockdown') {
      if (!isOwner(authorId)) return;
      message.guild.channels.cache
        .filter(c => c.type === ChannelType.GuildText)
        .forEach(c => c.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false }).catch(() => {}));
      await message.reply('```\nSERVER_LOCKDOWN_INITIATED\n```');
      await sendLog(message.guild, 'LOCKDOWN_ACTIVATED', 'Manual lockdown initiated by owner', [], 0xff0000, true);
      return;
    }

    // !UNLOCKDOWN
    if (cmd === 'unlockdown') {
      if (!isOwner(authorId)) return;
      message.guild.channels.cache
        .filter(c => c.type === ChannelType.GuildText)
        .forEach(c => c.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null }).catch(() => {}));
      await message.reply('```\nSERVER_LOCKDOWN_LIFTED\n```');
      await sendLog(message.guild, 'LOCKDOWN_DEACTIVATED', 'Manual lockdown lifted by owner', [], 0x00ff44);
      return;
    }

    // !SETLOG
    if (cmd === 'setlog') {
      if (!isOwner(authorId)) return;
      const channel = message.mentions.channels.first();
      if (channel) {
        cfg.logChannel = channel.id;
        saveConfig(guildId, cfg);
        await message.reply(`\`\`\`LOG_CHANNEL_CONFIGURED: ${channel.name}\`\`\``);
      }
      return;
    }

    // !BACKUP
    if (cmd === 'backup') {
      if (!isOwner(authorId)) return;
      await createBackup(message.guild);
      await message.reply('```\nBACKUP_CREATED_SUCCESSFULLY\n```');
      return;
    }

    // !ANTINUKE
    if (cmd === 'antinuke') {
      if (!isOwner(authorId)) return;
      if (args[1] === 'on') { cfg.antinuke = true; saveConfig(guildId, cfg); await message.reply('```\nANTI_NUKE: ACTIVATED\n```'); }
      else if (args[1] === 'off') { cfg.antinuke = false; saveConfig(guildId, cfg); await message.reply('```\nANTI_NUKE: DEACTIVATED\n```'); }
      return;
    }

    // !ANTIRAID
    if (cmd === 'antiraid') {
      if (!isOwner(authorId)) return;
      if (args[1] === 'on') { cfg.antiraid = true; saveConfig(guildId, cfg); await message.reply('```\nANTI_RAID: ACTIVATED\n```'); }
      else if (args[1] === 'off') { cfg.antiraid = false; saveConfig(guildId, cfg); await message.reply('```\nANTI_RAID: DEACTIVATED\n```'); }
      return;
    }

    // !ANTISPAM
    if (cmd === 'antispam') {
      if (!isOwner(authorId)) return;
      if (args[1] === 'on') { cfg.antispam = true; saveConfig(guildId, cfg); await message.reply('```\nANTI_SPAM: ACTIVATED\n```'); }
      else if (args[1] === 'off') { cfg.antispam = false; saveConfig(guildId, cfg); await message.reply('```\nANTI_SPAM: DEACTIVATED\n```'); }
      return;
    }

    // !ANTISCAM
    if (cmd === 'antiscam') {
      if (!isOwner(authorId)) return;
      if (args[1] === 'on') { cfg.antiscam = true; saveConfig(guildId, cfg); await message.reply('```\nANTI_SCAM: ACTIVATED\n```'); }
      else if (args[1] === 'off') { cfg.antiscam = false; saveConfig(guildId, cfg); await message.reply('```\nANTI_SCAM: DEACTIVATED\n```'); }
      return;
    }

    // !ANTITOKEN
    if (cmd === 'antitoken') {
      if (!isOwner(authorId)) return;
      if (args[1] === 'on') { cfg.antitoken = true; saveConfig(guildId, cfg); await message.reply('```\nANTI_TOKEN: ACTIVATED\n```'); }
      else if (args[1] === 'off') { cfg.antitoken = false; saveConfig(guildId, cfg); await message.reply('```\nANTI_TOKEN: DEACTIVATED\n```'); }
      return;
    }

    // !WHITELIST
    if (cmd === 'whitelist') {
      if (!isOwner(authorId)) return;
      const action = args[1];
      const user = message.mentions.users.first();
      const whitelist = load(db.whitelist);
      
      if (action === 'add' && user) {
        if (!whitelist.users.includes(user.id)) {
          whitelist.users.push(user.id);
          save(db.whitelist, whitelist);
          await message.reply(`\`\`\`USER_WHITELISTED: ${user.tag}\`\`\``);
        }
      } else if (action === 'remove' && user) {
        whitelist.users = whitelist.users.filter(id => id !== user.id);
        save(db.whitelist, whitelist);
        await message.reply(`\`\`\`USER_REMOVED: ${user.tag}\`\`\``);
      } else if (action === 'list') {
        const users = whitelist.users.map(id => `<@${id}>`).join('\n') || 'NONE';
        await message.reply(`\`\`\`WHITELISTED_USERS:\n${users}\`\`\``);
      }
      return;
    }

    // !TRUST
    if (cmd === 'trust') {
      if (!isOwner(authorId)) return;
      const user = message.mentions.users.first();
      if (user) {
        const score = getTrust(guildId, user.id);
        const strikes = getStrikes(guildId, user.id);
        await message.reply(`\`\`\`USER: ${user.tag}\nTRUST_SCORE: ${score}/100\nSTRIKES: ${strikes}\`\`\``);
      }
      return;
    }

    // !RESETSTRIKES
    if (cmd === 'resetstrikes') {
      if (!isOwner(authorId)) return;
      const user = message.mentions.users.first();
      if (user) {
        resetStrikes(guildId, user.id);
        await message.reply(`\`\`\`STRIKES_RESET: ${user.tag}\`\`\``);
      }
      return;
    }

    return;
  }

  // ============================================================
  // THREAT DETECTION
  // ============================================================
  
  // SPAM PING DETECTION
  if (cfg.logSpamPings !== false) {
    const pingData = detectSpamPings(content);
    
    if (pingData.totalMentions > 0) {
      const logFields = [
        { name: 'USER', value: `<@${authorId}> (${message.author.tag})`, inline: false },
        { name: 'CHANNEL', value: `<#${message.channel.id}>`, inline: true },
        { name: 'TOTAL MENTIONS', value: `${pingData.totalMentions}`, inline: true },
        { name: '@everyone', value: pingData.everyone ? 'YES' : 'NO', inline: true },
        { name: '@here', value: pingData.here ? 'YES' : 'NO', inline: true }
      ];
      
      if (pingData.userMentions.length > 0) {
        const userMentions = pingData.userMentions.map(id => `<@${id}>`).join(', ');
        logFields.push({ name: 'USER MENTIONS', value: userMentions.substring(0, 1000), inline: false });
      }
      
      if (pingData.roleMentions.length > 0) {
        const roleMentions = pingData.roleMentions.map(id => `<@&${id}>`).join(', ');
        logFields.push({ name: 'ROLE MENTIONS', value: roleMentions.substring(0, 1000), inline: false });
      }
      
      logFields.push({ name: 'MESSAGE CONTENT', value: content.substring(0, 1000), inline: false });
      logFields.push({ name: 'MESSAGE LINK', value: `https://discord.com/channels/${guildId}/${message.channel.id}/${message.id}`, inline: false });
      
      await sendDetailedLog(message.guild, {
        action: 'SPAM PING DETECTED',
        description: `User ${message.author.tag} sent a message with ${pingData.totalMentions} mention(s)`,
        fields: logFields
      });
      
      if (pingData.totalMentions >= cfg.mentionLimit && !isBypassed(guildId, authorId)) {
        await message.delete().catch(() => {});
        await smartPunish(message.guild, authorId, 2, `MASS_PING: ${pingData.totalMentions} mentions`, false);
        
        await sendLog(message.guild, 'MASS PING PUNISHED', 'User punished for mass pinging', [
          { name: 'USER', value: `<@${authorId}>`, inline: true },
          { name: 'MENTIONS', value: `${pingData.totalMentions}`, inline: true },
          { name: 'ACTION', value: 'PUNISHED', inline: true }
        ], 0xff6600, true);
      }
    }
  }

  // ============================================================
  // TOKEN DETECTION
  // ============================================================
  if (cfg.antitoken !== false) {
    const detectedTokens = detectTokens(content);
    
    if (detectedTokens.length > 0) {
      const tokenData = load(db.tokens);
      for (const tokenInfo of detectedTokens) {
        tokenData.detected.push({
          token: tokenInfo.token,
          type: tokenInfo.type,
          detectedBy: authorId,
          detectedByTag: message.author.tag,
          guildId: guildId,
          channelId: message.channel.id,
          timestamp: new Date().toISOString(),
          messageId: message.id
        });
        if (tokenData.detected.length > 1000) tokenData.detected.shift();
      }
      save(db.tokens, tokenData);
      
      const stats = load(db.stats);
      stats.totalTokensDetected = (stats.totalTokensDetected || 0) + detectedTokens.length;
      save(db.stats, stats);
      
      const tokenFields = [
        { name: 'USER', value: `<@${authorId}> (${message.author.tag})`, inline: false },
        { name: 'CHANNEL', value: `<#${message.channel.id}>`, inline: true },
        { name: 'TOKENS DETECTED', value: `${detectedTokens.length}`, inline: true }
      ];
      
      for (let i = 0; i < detectedTokens.length && i < 5; i++) {
        const tokenInfo = detectedTokens[i];
        tokenFields.push({ 
          name: `${tokenInfo.type} ${i+1}`, 
          value: `\`${tokenInfo.token.substring(0, 30)}...\``, 
          inline: false 
        });
      }
      
      tokenFields.push({ name: 'MESSAGE CONTENT', value: content.substring(0, 500), inline: false });
      
      await sendDetailedLog(message.guild, {
        action: 'TOKEN DETECTED',
        description: `User ${message.author.tag} sent a message containing Discord token(s)`,
        fields: tokenFields
      });
      
      await message.delete().catch(() => {});
      await smartPunish(message.guild, authorId, 10, 'TOKEN_HARVEST_ATTEMPT', true);
      
      await sendLog(message.guild, 'TOKEN HARVEST BLOCKED', 'User attempted to harvest tokens', [
        { name: 'USER', value: `<@${authorId}>`, inline: true },
        { name: 'TOKENS', value: `${detectedTokens.length}`, inline: true },
        { name: 'ACTION', value: 'USER_BANNED', inline: true }
      ], 0xff0000, true);
      
      return;
    }
  }

  // ============================================================
  // OTHER THREAT DETECTION
  // ============================================================
  
  if (cfg.antiphishing || cfg.antiscam) {
    const threat = checkThreat(content);
    if (threat) {
      await message.delete().catch(() => {});
      
      await sendDetailedLog(message.guild, {
        action: 'THREAT DETECTED',
        description: `User ${message.author.tag} sent a ${threat.type} message`,
        fields: [
          { name: 'USER', value: `<@${authorId}>`, inline: true },
          { name: 'THREAT TYPE', value: threat.type, inline: true },
          { name: 'SEVERITY', value: `${threat.severity}/10`, inline: true },
          { name: 'CONTENT', value: content.substring(0, 500), inline: false }
        ]
      });
      
      await smartPunish(message.guild, authorId, threat.severity, `THREAT: ${threat.type}`, threat.severity >= 9);
      return;
    }
  }

  if (cfg.antilink && !message.author.bot) {
    const hasLink = /(https?:\/\/|www\.|discord\.gg)/i.test(content);
    const hasPerm = message.member?.permissions.has(PermissionsBitField.Flags.ManageMessages);
    if (hasLink && !hasPerm && !isBypassed(guildId, authorId)) {
      const safeDomains = ['youtube.com', 'youtu.be', 'twitter.com', 'x.com', 'github.com', 'gist.github.com'];
      const isSafe = safeDomains.some(d => content.includes(d));
      if (!isSafe) {
        await message.delete().catch(() => {});
        await smartPunish(message.guild, authorId, 2, 'UNAUTHORIZED_LINK', false);
        return;
      }
    }
  }

  if (cfg.antizalgo && hasZalgo(content)) {
    await message.delete().catch(() => {});
    await smartPunish(message.guild, authorId, 1, 'ZALGO_TEXT', false);
    return;
  }

  if (cfg.antieveryone && hasEveryone(content)) {
    const hasPerm = message.member?.permissions.has(PermissionsBitField.Flags.MentionEveryone);
    if (!hasPerm && !isBypassed(guildId, authorId)) {
      await message.delete().catch(() => {});
      await smartPunish(message.guild, authorId, 3, 'UNAUTHORIZED_EVERYONE_MENTION', false);
      return;
    }
  }

  if (cfg.antimassmention && !isBypassed(guildId, authorId)) {
    const mentionCount = countUniqueMentions(content);
    if (mentionCount >= cfg.mentionLimit) {
      await message.delete().catch(() => {});
      await smartPunish(message.guild, authorId, 2, `MASS_MENTION: ${mentionCount}`, false);
      return;
    }
  }

  if (cfg.antiduplicate) {
    const key = `dup_${guildId}_${authorId}_${content.substring(0, 50)}`;
    const now = Date.now();
    const times = (actionTracker.get(key) || []).filter(t => now - t < cfg.duplicateWindow);
    times.push(now);
    actionTracker.set(key, times);
    
    if (times.length >= cfg.duplicateThreshold) {
      await message.delete().catch(() => {});
      await smartPunish(message.guild, authorId, 2, 'DUPLICATE_MESSAGE_SPAM', false);
      return;
    }
  }

  if (cfg.antispam && !isBypassed(guildId, authorId)) {
    const spamCount = trackAction(authorId, 'spam', guildId, cfg.spamWindow);
    if (spamCount >= cfg.spamThreshold) {
      await smartPunish(message.guild, authorId, 2, 'MESSAGE_SPAM_DETECTED', false);
      return;
    }
  }
});

// ============================================================
// ANTI-NUKE EVENTS
// ============================================================
client.on(Events.ChannelDelete, async (channel) => {
  if (!channel.guild) return;
  const cfg = getConfig(channel.guild.id);
  if (!cfg.antinuke || cfg.panicMode) return;

  const executor = await getAuditExecutor(channel.guild, AuditLogEvent.ChannelDelete, channel.id);
  if (!executor || executor.id === client.user.id || isBypassed(channel.guild.id, executor.id)) return;

  const count = trackAction(executor.id, 'channelDelete', channel.guild.id);
  
  await sendDetailedLog(channel.guild, {
    action: 'CHANNEL DELETED',
    description: `Channel ${channel.name} was deleted`,
    fields: [
      { name: 'CHANNEL', value: channel.name, inline: true },
      { name: 'EXECUTOR', value: `<@${executor.id}> (${executor.tag})`, inline: true },
      { name: 'TOTAL DELETIONS', value: `${count}`, inline: true },
      { name: 'CHANNEL ID', value: channel.id, inline: true }
    ]
  });
  
  if (count >= cfg.maxActions) {
    await smartPunish(channel.guild, executor.id, 10, 'MASS_CHANNEL_DELETION', true);
    await sendLog(channel.guild, 'NUKE ATTEMPT BLOCKED', 'Mass channel deletion detected and blocked', [
      { name: 'ATTACKER', value: `<@${executor.id}>`, inline: true },
      { name: 'CHANNELS DELETED', value: `${count}`, inline: true },
      { name: 'ACTION', value: 'USER_BANNED', inline: true }
    ], 0xff0000, true);
  }
});

// ============================================================
// BACKUP SYSTEM
// ============================================================
async function createBackup(guild) {
  try {
    const backup = {
      timestamp: Date.now(),
      guildName: guild.name,
      guildId: guild.id,
      ownerId: guild.ownerId,
      roles: guild.roles.cache.map(r => ({
        name: r.name,
        color: r.color,
        permissions: r.permissions.bitfield,
        position: r.position,
        hoist: r.hoist,
        mentionable: r.mentionable,
        id: r.id
      })),
      channels: guild.channels.cache.map(c => ({
        name: c.name,
        type: c.type,
        position: c.position,
        topic: c.topic || null,
        id: c.id,
        parentId: c.parentId || null
      })),
      emojis: guild.emojis.cache.map(e => ({
        name: e.name,
        url: e.url,
        animated: e.animated,
        id: e.id
      }))
    };
    
    const backups = load(db.backup);
    if (!backups[guild.id]) backups[guild.id] = [];
    backups[guild.id].push(backup);
    if (backups[guild.id].length > 10) backups[guild.id].shift();
    save(db.backup, backups);
    console.log('[TBOT] BACKUP_CREATED:', guild.name);
    return backup;
  } catch (err) {
    console.error('[TBOT] BACKUP_ERROR:', err.message);
    return null;
  }
}

// ============================================================
// UNHANDLED REJECTION HANDLER
// ============================================================
process.on('unhandledRejection', (reason, promise) => {
  console.error('[TBOT] UNHANDLED_REJECTION:', reason);
});

// ============================================================
// LOGIN
// ============================================================
console.log('[TBOT] ========================================');
console.log('[TBOT] CHECKING ENVIRONMENT...');
console.log(`[TBOT] BOT_TOKEN: ${process.env.BOT_TOKEN ? 'SET' : 'MISSING'}`);
console.log(`[TBOT] OWNER_ID: ${process.env.OWNER_ID || 'MISSING'}`);
console.log(`[TBOT] HOST: RAILWAY`);
console.log('[TBOT] ========================================');

if (!process.env.BOT_TOKEN) {
  console.error('[TBOT] FATAL: BOT_TOKEN environment variable is missing');
  process.exit(1);
}

if (!process.env.OWNER_ID) {
  console.error('[TBOT] FATAL: OWNER_ID environment variable is missing');
  process.exit(1);
}

client.login(process.env.BOT_TOKEN).catch(err => {
  console.error('[TBOT] LOGIN_FAILED:', err.message);
  console.error('[TBOT] Please verify your BOT_TOKEN');
  process.exit(1);
});
