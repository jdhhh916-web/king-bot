const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.get('/', (req,res)=> res.send('King Bot is Online!'));
app.listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const KING_NAME = "🦋⃟ᴠͥɪͣᴘͫ✮⃝𝑲𝒊𝒏𝒈♕︎🦋⃟Ɱꫝнꫝßᴜẞ𝄟⃝";
let warnings = {};
async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ logger: pino({level:'silent'}), printQRInTerminal: true, auth: state, browser: ['King Bot','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u)=>{
    if(u.connection==='open') console.log('✅ King Bot Online!');
    if(u.connection==='close' && u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
  });
  sock.ev.on('group-participants.update', async (e)=>{
    if(e.action==='add') await sock.sendMessage(e.id, { text: `🙏 আসসালামু আলাইকুম!\n\nআমাদের গ্রুপে স্বাগতম ❤️\nনিয়ম জানতে লিখুন: !rules\nপড়াশোনার প্রশ্ন করতে লিখুন: !poro`, mentions: e.participants });
    if(e.action==='remove') await sock.sendMessage(e.id, { text: `একজন মেম্বার গ্রুপ ছেড়ে চলে গেছেন। আল্লাহ হাফেজ।` });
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
      let reply = "";
      if(hour >= 22 || hour < 7) reply = `😴 আমি এখন ঘুমাচ্ছি।\nসকালে উঠে আপনার মেসেজের উত্তর দিবো ইনশাআল্লাহ।\n- ${KING_NAME}`;
      else if(hour >= 5 && hour < 6) reply = `🕌 আমি এখন নামাজে যাচ্ছি।\nনামাজ শেষ করে উত্তর দিচ্ছি।\n- ${KING_NAME}`;
      else reply = `🙏 আসসালামু আলাইকুম, আমি ${KING_NAME}\nআপনার মেসেজটা দেখেছি। একটু ব্যস্ত আছি, একটু পরেই উত্তর দিচ্ছি।`;
      try{
        if(fs.existsSync('./mahbub.jpg')) await sock.sendMessage(jid, { image: fs.readFileSync('./mahbub.jpg'), caption: reply });
        else await sock.sendMessage(jid, { text: reply });
      }catch(e){ await sock.sendMessage(jid, { text: reply }); }
      return;
    }
    if(text.includes('http://') || text.includes('https://') || text.includes('www.') || text.includes('t.me/')){
      try{ await sock.sendMessage(jid, { delete: msg.key }); await sock.groupParticipantsUpdate(jid, [sender], 'remove'); await sock.sendMessage(jid, { text: `⛔ গ্রুপে লিংক দেওয়া সম্পূর্ণ নিষেধ।\nলিংক দেওয়ার কারণে মেম্বারকে রিমুভ করা হলো।` }); }catch(e){}
      return;
    }
    const badWords = ['bokachoda','madarchod','chutiya','bainchod','kutta','harami'];
    if(badWords.some(w=> text.includes(w))){
      warnings[sender] = (warnings[sender]||0)+1;
      try{ await sock.sendMessage(jid, { delete: msg.key }); }catch(e){}
      if(warnings[sender] >= 3){ try{ await sock.groupParticipantsUpdate(jid, [sender], 'remove'); }catch(e){} await sock.sendMessage(jid, { text: `⛔ ৩ বার ওয়ার্নিং এর পর মেম্বারকে রিমুভ করা হলো।` }); warnings[sender]=0; }
      else await sock.sendMessage(jid, { text: `⚠️ খারাপ ভাষা ব্যবহার করা নিষেধ। ওয়ার্নিং ${warnings[sender]}/3` });
      return;
    }
    if(text === '!rules') return sock.sendMessage(jid, { text: `📜 *গ্রুপের নিয়ম*\n\n1. লিংক দিলেই সাথে সাথে কিক\n2. খারাপ ভাষা ব্যবহার করা যাবে না\n3. স্প্যাম করা যাবে না\n4. নামাজের সময় গ্রুপ বন্ধ থাকবে\n5. সবাইকে সম্মান করতে হবে` });
    if(text === '!help') return sock.sendMessage(jid, { text: `🤖 *King Bot কমান্ড*\n\n!rules - নিয়ম\n!info - গ্রুপের তথ্য\n!admin - এডমিন ডাকা\n!namaz - নামাজের সময়\n!hadith - হাদিস\n!poro প্রশ্ন - ক্লাস ১ থেকে মাস্টার্স পর্যন্ত উত্তর` });
    if(text === '!info'){ const meta = await sock.groupMetadata(jid); return sock.sendMessage(jid, { text: `গ্রুপ: ${meta.subject}\nমেম্বার: ${meta.participants.length} জন\nবট: ${KING_NAME}` }); }
    if(text === '!admin') return sock.sendMessage(jid, { text: `👑 এডমিনকে ডাকা হচ্ছে, একটু অপেক্ষা করেন।\n${KING_NAME} আসতেছেন।` });
    if(text === '!namaz') return sock.sendMessage(jid, { text: `🕌 *আজকের নামাজের সময় - চট্টগ্রাম*\n\nফজর: ৫:০৫\nযোহর: ১২:০৫\nআসর: ৩:৪৫\nমাগরিব: ৫:২৫\nএশা: ৬:৪৫` });
    if(text === '!hadith') return sock.sendMessage(jid, { text: `🕋 *হাদিস:*\nতোমাদের মধ্যে সর্বোত্তম সে, যে কুরআন শেখে এবং শেখায়। - বুখারী` });
    if(text.startsWith('!poro')){ const q = textRaw.replace('!poro','').trim() || 'প্রশ্ন'; return sock.sendMessage(jid, { text: `📚 *আপনার প্রশ্ন:* ${q}\n\nআমি আপনার প্রশ্নটা পেয়েছি। ক্লাস ১ থেকে মাস্টার্স পর্যন্ত সব বিষয়ের উত্তর আমি দিবো।\n\nবিস্তারিত উত্তর পেতে একটু অপেক্ষা করেন, ${KING_NAME} উত্তর দিচ্ছে...` }); }
  });
}
start();
