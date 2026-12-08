const http = require('http');
http.createServer((req,res)=>{res.end('King Bot is Online!')}).listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const KING_NAME = "King Mahbub";
let warnings = {};
async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ logger: pino({level:'silent'}), printQRInTerminal: true, auth: state, browser: ['King Bot','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u)=>{
    if(u.connection==='open') console.log('King Bot Online!');
    if(u.connection==='close') start();
  });
  sock.ev.on('group-participants.update', async (e)=>{
    if(e.action==='add') await sock.sendMessage(e.id, { text: 'Assalamu Alaikum! Groupe Welcome. Niyom jante likhun: !rules', mentions: e.participants });
    if(e.action==='remove') await sock.sendMessage(e.id, { text: 'Ekjon member group chere chole gechen. Allah Hafez.' });
  });
  sock.ev.on('messages.upsert', async ({messages})=>{
    const msg = messages[0];
    if(!msg.message || !msg.key.remoteJid.endsWith('@g.us')) return;
    const jid = msg.key.remoteJid;
    const sender = msg.key.participant;
    const textRaw = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const text = textRaw.toLowerCase();
    const mentions = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if(mentions.length > 0){
      const hour = new Date().getHours();
      let reply = "Assalamu Alaikum, Ami King Mahbub. Message dekhechi, ektu besto achi, ektu por uttor dicchi.";
      if(hour >= 22 || hour < 7) reply = "Ami ekhon ghumacchi. Sokale uthe uttor dibo InshaAllah. - King Mahbub";
      await sock.sendMessage(jid, { text: reply });
      return;
    }
    if(text.includes('http://') || text.includes('https://') || text.includes('www.')){
      try{ await sock.sendMessage(jid, { delete: msg.key }); await sock.groupParticipantsUpdate(jid, [sender], 'remove'); await sock.sendMessage(jid, { text: 'Groupe link dewa nished. Link dewar karone remove kora holo.' }); }catch(e){}
      return;
    }
    if(text === '!rules') return sock.sendMessage(jid, { text: 'Groupe Niyom: 1. Link dilei kick 2. Gali dewa jabe na 3. Spam kora jabe na 4. Namajer somoy group bondho thakbe' });
    if(text === '!help') return sock.sendMessage(jid, { text: 'King Bot Command: !rules !info !admin !namaz !hadith !poro' });
    if(text === '!info'){ const meta = await sock.groupMetadata(jid); return sock.sendMessage(jid, { text: 'Group: '+meta.subject+' Member: '+meta.participants.length+' jon' }); }
    if(text === '!namaz') return sock.sendMessage(jid, { text: 'Ajker Namajer Somoy - Chattogram: Fajr 5:05, Johor 12:05, Asor 3:45, Magrib 5:25, Esha 6:45' });
    if(text === '!hadith') return sock.sendMessage(jid, { text: 'Hadis: Tomader moddhe sorbouttom se, je Quran sekhe ebong sekhay. - Bukhari' });
    if(text.startsWith('!poro')) return sock.sendMessage(jid, { text: 'Apnar prosno peyechi: '+textRaw+' - Class 1 theke Masters porjonto sob bisoyer uttor dibo.' });
  });
}
start();
