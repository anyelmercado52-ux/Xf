// ===============================
//        CHUYPILUPY BOT MD
//      MAIN.JS PROFESIONAL
// ===============================

import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeInMemoryStore,
    jidNormalizedUser,
    Browsers,
    downloadContentFromMessage
} from '@whiskeysockets/baileys'

import pino from 'pino'
import fs from 'fs'
import path from 'path'
import chalk from 'chalk'
import axios from 'axios'
import { fileURLToPath } from 'url'
import { Boom } from '@hapi/boom'

// ===============================
// CONFIG
// ===============================

const config = {
    botName: 'MULTIBOT MD',
    ownerNumber: '18293677901',
    prefix: '.','/','#',
    sessionFolder: './session'
}

// ===============================
// DIRNAME
// ===============================

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ===============================
// STORE
// ===============================

const store = makeInMemoryStore({
    logger: pino({ level: 'silent' })
})

store.readFromFile('./store.json')

setInterval(() => {
    store.writeToFile('./store.json')
}, 10000)

// ===============================
// START BOT
// ===============================

async function startBot() {

    const { state, saveCreds } = await useMultiFileAuthState(config.sessionFolder)

    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: Browsers.windows('Chrome'),
        generateHighQualityLinkPreview: true,
        syncFullHistory: false
    })

    store.bind(sock.ev)

    // ===============================
    // CONNECTION
    // ===============================

    sock.ev.on('connection.update', async (update) => {

        const { connection, lastDisconnect, qr } = update

        if (qr) {
            console.log(chalk.yellow('\n⚡ Escanea el QR para conectar el bot\n'))
        }

        if (connection === 'open') {
            console.log(chalk.green(`
╔══════════════════════════╗
   ${config.botName} ONLINE
╚══════════════════════════╝
`))

            await sock.sendMessage(sock.user.id, {
                text: `✅ ${config.botName} conectado correctamente`
            })
        }

        if (connection === 'close') {

            const reason = new Boom(lastDisconnect?.error)?.output.statusCode

            if (reason === DisconnectReason.loggedOut) {
                console.log(chalk.red('❌ Sesión cerrada'))
                fs.rmSync(config.sessionFolder, {
                    recursive: true,
                    force: true
                })
            } else {
                console.log(chalk.red('⚠️ Reconectando...'))
                startBot()
            }
        }
    })

    // ===============================
    // SAVE CREDS
    // ===============================

    sock.ev.on('creds.update', saveCreds)

    // ===============================
    // MESSAGE HANDLER
    // ===============================

    sock.ev.on('messages.upsert', async ({ messages }) => {

        try {

            const msg = messages[0]

            if (!msg.message) return
            if (msg.key.fromMe) return

            const from = msg.key.remoteJid
            const isGroup = from.endsWith('@g.us')

            // ===============================
            // MESSAGE TYPES
            // ===============================

            const body =
                msg.message.conversation ||
                msg.message.extendedTextMessage?.text ||
                msg.message.imageMessage?.caption ||
                msg.message.videoMessage?.caption ||
                ''

            const sender = jidNormalizedUser(msg.key.participant || msg.key.remoteJid)

            const pushname = msg.pushName || 'Usuario'

            const args = body.trim().split(/ +/).slice(1)
            const command = body.slice(config.prefix.length).trim().split(/ +/).shift().toLowerCase()

            const isCmd = body.startsWith(config.prefix)

            // ===============================
            // CONSOLE LOG
            // ===============================

            console.log(
                chalk.cyan('[ MENSAJE ]'),
                chalk.white(pushname),
                '=>',
                chalk.green(body)
            )

            if (!isCmd) return

            // ===============================
            // COMMANDS
            // ===============================

            switch (command) {

                // ===============================
                // MENU
                // ===============================

                case 'menu': {

const menu = `
╔══════════════════════╗
║      🤖 ${config.botName}
╚══════════════════════╝

╭━━━〔 👑 INFORMACIÓN 〕━━⬣
┃ 👤 Usuario: ${pushname}
┃ ⚡ Prefix: ${config.prefix}
┃ 📅 Estado: ONLINE
┃ 🚀 Versión: 5.0
┃ 👑 Owner: Chuypilupy
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🤖 GENERALES 〕━━⬣
┃ 📌 .menu
┃ 🏓 .ping
┃ 👑 .owner
┃ 📜 .rules
┃ 📊 .botinfo
┃ 💻 .runtime
┃ ⏰ .uptime
┃ 📡 .speed
┃ 👥 .staff
┃ 💎 .premium
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🎵 DESCARGAS 〕━━⬣
┃ 🎧 .play
┃ 🎵 .spotify
┃ 📥 .mediafire
┃ 🎬 .tiktok
┃ 📸 .instagram
┃ ▶️ .youtube
┃ 🎞️ .ytmp4
┃ 🎶 .ytmp3
┃ 🎼 .song
┃ ☁️ .apk
┃ 🎮 .modapk
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🖼️ STICKERS 〕━━⬣
┃ 🖼️ .sticker
┃ 😂 .meme
┃ 😹 .emojimix
┃ ✨ .attp
┃ 💎 .brat
┃ 🌀 .qc
┃ 🎭 .take
┃ 🌈 .toimg
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🧠 IA / CHATGPT 〕━━⬣
┃ 🤖 .ia
┃ 💬 .chatgpt
┃ 🧠 .gemini
┃ 🖌️ .imagine
┃ 🎨 .anime
┃ 📷 .remini
┃ 📝 .resumir
┃ 🌎 .traducir
┃ 📚 .explicar
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 👥 GRUPOS 〕━━⬣
┃ ➕ .add
┃ ➖ .kick
┃ 👑 .promote
┃ 👤 .demote
┃ 🔒 .close
┃ 🔓 .open
┃ 🧹 .delete
┃ ⚠️ .warn
┃ ♻️ .resetwarn
┃ 🚫 .ban
┃ ✅ .unban
┃ 🏷️ .tagall
┃ 📢 .hidetag
┃ 🔗 .link
┃ 🛡️ .antilink
┃ 🤖 .antibot
┃ 🔞 .nsfw
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🎮 DIVERSIÓN 〕━━⬣
┃ 🎲 .dado
┃ 🎰 .slot
┃ 💘 .ship
┃ 😂 .gay
┃ 🥶 .simp
┃ 🧠 .iq
┃ 💀 .muerte
┃ 🔥 .roast
┃ 🎭 .fakechat
┃ 🎵 .lyrics
┃ 🐶 .dog
┃ 🐱 .cat
┃ 😈 .hack
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 💰 ECONOMÍA RPG 〕━━⬣
┃ 💵 .balance
┃ 🛒 .shop
┃ 🎒 .inventario
┃ ⛏️ .minar
┃ 🌲 .talár
┃ 🎣 .pescar
┃ 🧪 .craft
┃ 🏦 .bank
┃ 🎁 .daily
┃ 💎 .buy
┃ 🪙 .coinflip
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 ⚙️ OWNER MENU 〕━━⬣
┃ 📢 .broadcast
┃ 🚫 .block
┃ ✅ .unblock
┃ 🧹 .clearchats
┃ ♻️ .restart
┃ 💻 .terminal
┃ 📂 .getfile
┃ 📥 .savefile
┃ 🗑️ .delfile
┃ ⚡ .eval
╰━━━━━━━━━━━━━━━━━━⬣

╭━━━〔 🌐 EXTRA 〕━━⬣
┃ ☁️ .clima
┃ 📍 .googlemap
┃ 🔎 .google
┃ 🌍 .wikipedia
┃ 📰 .news
┃ 💱 .dolar
┃ 📱 .device
┃ 📶 .ip
╰━━━━━━━━━━━━━━━━━━⬣

╔══════════════════════╗
║ ⚡ Powered By Baileys MD
║ 👑 By Chuypilupy
╚══════════════════════╝
`

await sock.sendMessage(from, {
    image: { url: 'https://files.catbox.moe/8xv4da.jpg' },
    caption: menu
})

}
break

                    await sock.sendMessage(from, {
                        text: menu
                    })

                }
                break

                // ===============================
                // PING
                // ===============================

                case 'ping': {

                    const start = performance.now()

                    const end = performance.now()

                    await sock.sendMessage(from, {
                        text: `🏓 Pong: ${(end - start).toFixed(4)} ms`
                    })

                }
                break

                // ===============================
                // OWNER
                // ===============================

                case 'owner': {

                    await sock.sendContact(from, [
                        {
                            displayName: 'Owner',
                            vcard:
`BEGIN:VCARD
VERSION:3.0
FN:Owner
TEL;type=CELL;type=VOICE;waid=${config.ownerNumber}:${config.ownerNumber}
END:VCARD`
                        }
                    ])

                }
                break

                // ===============================
                // STICKER
                // ===============================

                case 'sticker':
                case 's': {

                    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage

                    if (!quoted) {
                        return sock.sendMessage(from, {
                            text: '⚠️ Responde a una imagen o video'
                        })
                    }

                    const type = Object.keys(quoted)[0]

                    const stream = await downloadContentFromMessage(
                        quoted[type],
                        type.includes('image') ? 'image' : 'video'
                    )

                    let buffer = Buffer.from([])

                    for await (const chunk of stream) {
                        buffer = Buffer.concat([buffer, chunk])
                    }

                    await sock.sendMessage(from, {
                        sticker: buffer
                    })

                }
                break

                // ===============================
                // PLAY
                // ===============================

                case 'play': {

                    if (!args[0]) {
                        return sock.sendMessage(from, {
                            text: '🎵 Ejemplo: .play Alan Walker'
                        })
                    }

                    const query = args.join(' ')

                    await sock.sendMessage(from, {
                        text: `🔍 Buscando: ${query}`
                    })

                    // Aquí puedes conectar API de YouTube

                }
                break

                // ===============================
                // IA
                // ===============================

                case 'ia': {

                    if (!args[0]) {
                        return sock.sendMessage(from, {
                            text: '🧠 Ejemplo: .ia hola'
                        })
                    }

                    const prompt = args.join(' ')

                    // API ejemplo
                    const response = await axios.get(
                        `https://api.simsimi.net/v2/?text=${encodeURIComponent(prompt)}&lc=es`
                    )

                    await sock.sendMessage(from, {
                        text: response.data.success
                    })

                }
                break

                // ===============================
                // DEFAULT
                // ===============================

                default: {

                    await sock.sendMessage(from, {
                        text: `❌ Comando no encontrado`
                    })

                }

            }

        } catch (err) {
            console.log(chalk.red(err))
        }

    })

}

// ===============================
// START
// ===============================

startBot()

// ===============================
// AUTO RELOAD
// ===============================

let file = fileURLToPath(import.meta.url)

fs.watchFile(file, () => {

    fs.unwatchFile(file)

    console.log(chalk.yellow(`♻️ Archivo actualizado: ${file}`))

    import(`${file}?update=${Date.now()}`)

})

// ==========================================
//         FUNCIONES PROFESIONALES
// ==========================================

// ===============================
// READ MORE
// ===============================

const readmore = String.fromCharCode(8206).repeat(4001)

// ===============================
// RANDOM COLORS CONSOLE
// ===============================

const color = (text, color) => {
    return !color
        ? chalk.green(text)
        : chalk.keyword(color)(text)
}

// ===============================
// RANDOM FILE NAME
// ===============================

function getRandom(ext) {
    return `${Math.floor(Math.random() * 10000)}${ext}`
}

// ===============================
// FORMAT TIME
// ===============================

function runtime(seconds) {

    seconds = Number(seconds)

    const d = Math.floor(seconds / (3600 * 24))
    const h = Math.floor(seconds % (3600 * 24) / 3600)
    const m = Math.floor(seconds % 3600 / 60)
    const s = Math.floor(seconds % 60)

    const dDisplay = d > 0 ? d + 'd ' : ''
    const hDisplay = h > 0 ? h + 'h ' : ''
    const mDisplay = m > 0 ? m + 'm ' : ''
    const sDisplay = s > 0 ? s + 's' : ''

    return dDisplay + hDisplay + mDisplay + sDisplay
}

// ===============================
// DATABASE SIMPLE JSON
// ===============================

global.db = {
    users: {},
    chats: {},
    settings: {}
}

if (fs.existsSync('./database.json')) {
    global.db = JSON.parse(fs.readFileSync('./database.json'))
}

setInterval(() => {
    fs.writeFileSync('./database.json', JSON.stringify(global.db, null, 2))
}, 30000)

// ===============================
// AUTO BIO
// ===============================

setInterval(async () => {

    if (!sock.user) return

    const uptime = runtime(process.uptime())

    await sock.updateProfileStatus(
        `🤖 ${config.botName} | ⏰ ${uptime}`
    )

}, 60000)

// ===============================
// AUTO REACT
// ===============================

const reactions = ['🔥', '⚡', '💎', '😎', '🤖']

async function autoReact(jid, key) {

    const react = reactions[Math.floor(Math.random() * reactions.length)]

    await sock.sendMessage(jid, {
        react: {
            text: react,
            key
        }
    })

}

// ===============================
// WELCOME & GOODBYE
// ===============================

sock.ev.on('group-participants.update', async (anu) => {

    try {

        const metadata = await sock.groupMetadata(anu.id)

        for (const num of anu.participants) {

            if (anu.action === 'add') {

                await sock.sendMessage(anu.id, {
                    image: {
                        url: 'https://files.catbox.moe/8xv4da.jpg'
                    },
                    caption:
`╔══════════════════╗
   👋 BIENVENIDO
╚══════════════════╝

👤 Usuario: @${num.split('@')[0]}
🏠 Grupo: ${metadata.subject}

⚡ Disfruta tu estadía
🤖 ${config.botName}`,
                    mentions: [num]
                })

            } else if (anu.action === 'remove') {

                await sock.sendMessage(anu.id, {
                    text:
`💀 Adiós @${num.split('@')[0]}

Nunca sobrevivió al grupo 💀`,
                    mentions: [num]
                })

            }

        }

    } catch (e) {
        console.log(e)
    }

})

// ===============================
// ANTI LINK
// ===============================

async function antiLink(msg, body, from, sender, isGroup) {

    if (!isGroup) return

    if (!body.includes('https://chat.whatsapp.com/')) return

    const groupMetadata = await sock.groupMetadata(from)

    const admins = groupMetadata.participants
        .filter(v => v.admin !== null)
        .map(v => v.id)

    const isAdmin = admins.includes(sender)

    if (isAdmin) return

    await sock.sendMessage(from, {
        delete: msg.key
    })

    await sock.sendMessage(from, {
        text: `🚫 @${sender.split('@')[0]} Link detectado`,
        mentions: [sender]
    })

    await sock.groupParticipantsUpdate(
        from,
        [sender],
        'remove'
    )

}

// ===============================
// LEVEL SYSTEM
// ===============================

function xpRange(level) {
    return level * 100
}

function addXp(sender) {

    if (!global.db.users[sender]) {
        global.db.users[sender] = {
            xp: 0,
            level: 1,
            money: 0
        }
    }

    global.db.users[sender].xp += 15

    const user = global.db.users[sender]

    if (user.xp >= xpRange(user.level)) {

        user.level += 1

        user.money += 500

        return true
    }

    return false
}

// ===============================
// ECONOMY SYSTEM
// ===============================

function addMoney(sender, amount) {

    if (!global.db.users[sender]) {
        global.db.users[sender] = {
            xp: 0,
            level: 1,
            money: 0
        }
    }

    global.db.users[sender].money += amount
}

function getMoney(sender) {

    if (!global.db.users[sender]) {
        global.db.users[sender] = {
            xp: 0,
            level: 1,
            money: 0
        }
    }

    return global.db.users[sender].money
}

// ===============================
// BAD WORDS FILTER
// ===============================

const badwords = [
    'puta',
    'mierda',
    'idiota'
]

function detectBadword(body) {

    return badwords.some(word =>
        body.toLowerCase().includes(word)
    )

}

// ===============================
// AUTO AI CHAT
// ===============================

async function aiReply(text) {

    try {

        const res = await axios.get(
            `https://api.simsimi.net/v2/?text=${encodeURIComponent(text)}&lc=es`
        )

        return res.data.success

    } catch {

        return '⚠️ Error IA'

    }

}

// ===============================
// PREMIUM USERS
// ===============================

global.premium = [
    '18090000000@s.whatsapp.net'
]

function isPremium(sender) {
    return global.premium.includes(sender)
}

// ===============================
// OWNER DETECT
// ===============================

function isOwner(sender) {
    return sender.includes(config.ownerNumber)
}

// ===============================
// COMMAND COOLDOWN
// ===============================

const cooldown = new Map()

function isCooldown(sender) {

    if (cooldown.has(sender)) {

        const expiration = cooldown.get(sender)

        if (Date.now() < expiration) {
            return true
        }

    }

    cooldown.set(sender, Date.now() + 3000)

    return false
}

// ===============================
// MENU IMAGE RANDOM
// ===============================

const menuImages = [
    'https://files.catbox.moe/8xv4da.jpg',
    'https://files.catbox.moe/5x8m7z.jpg',
    'https://files.catbox.moe/7y2jkl.jpg'
]

function getMenuImage() {

    return menuImages[
        Math.floor(Math.random() * menuImages.length)
    ]

}

// ===============================
// COMMAND LOGS
// ===============================

function logs(pushname, command) {

    console.log(`
${chalk.red('╭━━━━━━━━━━━━━━⬣')}
${chalk.green('┃ 👤 USER:')} ${pushname}
${chalk.yellow('┃ ⚡ CMD:')} ${command}
${chalk.cyan('┃ ⏰ TIME:')} ${new Date().toLocaleTimeString()}
${chalk.red('╰━━━━━━━━━━━━━━⬣')}
`)

}