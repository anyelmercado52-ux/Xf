// ==========================================
//          CHUYPILUPY MD - INDEX.JS
//        BOT PROFESIONAL AVANZADO
// ==========================================

import './settings.js'

import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeInMemoryStore,
    jidNormalizedUser,
    Browsers,
    generateForwardMessageContent,
    generateWAMessageFromContent,
    prepareWAMessageMedia,
    proto,
    getContentType,
    downloadContentFromMessage
} from '@whiskeysockets/baileys'

import fs from 'fs'
import path from 'path'
import chalk from 'chalk'
import pino from 'pino'
import axios from 'axios'
import PhoneNumber from 'awesome-phonenumber'
import { Boom } from '@hapi/boom'
import { fileURLToPath } from 'url'
import readline from 'readline'
import NodeCache from 'node-cache'

// ==========================================
// PATH
// ==========================================

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ==========================================
// LOGGER
// ==========================================

const logger = pino({
    level: 'silent'
})

// ==========================================
// STORE
// ==========================================

const store = makeInMemoryStore({
    logger
})

store.readFromFile('./store.json')

setInterval(() => {
    store.writeToFile('./store.json')
}, 10000)

// ==========================================
// CACHE
// ==========================================

const msgRetryCounterCache = new NodeCache()

// ==========================================
// DATABASE
// ==========================================

global.db = {
    users: {},
    groups: {},
    settings: {},
    chats: {}
}

if (fs.existsSync('./database.json')) {
    global.db = JSON.parse(
        fs.readFileSync('./database.json')
    )
}

setInterval(() => {
    fs.writeFileSync(
        './database.json',
        JSON.stringify(global.db, null, 2)
    )
}, 30000)

// ==========================================
// READLINE
// ==========================================

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

const question = (text) => {
    return new Promise(resolve =>
        rl.question(text, resolve)
    )
}

// ==========================================
// START BOT
// ==========================================

async function startBot() {

    const { state, saveCreds } =
        await useMultiFileAuthState('./session')

    const { version } =
        await fetchLatestBaileysVersion()

    const sock = makeWASocket({

        version,
        logger,

        auth: state,

        browser: Browsers.windows('Chrome'),

        generateHighQualityLinkPreview: true,

        syncFullHistory: false,

        markOnlineOnConnect: true,

        msgRetryCounterCache,

        defaultQueryTimeoutMs: undefined,

        connectTimeoutMs: 60000,

        keepAliveIntervalMs: 10000,

        emitOwnEvents: false,

        fireInitQueries: true,

        printQRInTerminal: false

    })

    // ==========================================
    // BIND STORE
    // ==========================================

    store.bind(sock.ev)

    // ==========================================
    // REQUEST PAIRING CODE
    // ==========================================

    if (!sock.authState.creds.registered) {

        console.log(chalk.green(`
╔════════════════════════════╗
║     CHUYPILUPY MD LOGIN
╚════════════════════════════╝
`))

        const phone = await question(
            chalk.yellow('📱 Número: ')
        )

        const code = await sock.requestPairingCode(phone)

        console.log(chalk.cyan(`
╔════════════════════════════╗
║       CÓDIGO DE LOGIN
║
║   ${code}
╚════════════════════════════╝
`))

    }

    // ==========================================
    // CONNECTION UPDATE
    // ==========================================

    sock.ev.on('connection.update', async (update) => {

        const {
            connection,
            lastDisconnect
        } = update

        if (connection === 'open') {

            console.log(chalk.green(`
╔════════════════════════════╗
║      BOT CONECTADO
╠════════════════════════════╣
║ 👤 Usuario:
║ ${sock.user.name}
║
║ 📱 Número:
║ ${sock.user.id}
╚════════════════════════════╝
`))

            await sock.sendMessage(
                sock.user.id,
                {
                    text:
`✅ Chuypilupy MD conectado correctamente`
                }
            )

        }

        if (connection === 'close') {

            const reason =
                new Boom(lastDisconnect?.error)
                    ?.output.statusCode

            console.log(
                chalk.red(
                    '❌ Desconectado:',
                    reason
                )
            )

            switch (reason) {

                case DisconnectReason.badSession:

                    console.log(
                        chalk.red(
                            '⚠️ Sesión corrupta'
                        )
                    )

                    process.exit()

                break

                case DisconnectReason.connectionClosed:
                case DisconnectReason.connectionLost:
                case DisconnectReason.restartRequired:
                case DisconnectReason.timedOut:

                    console.log(
                        chalk.yellow(
                            '♻️ Reconectando...'
                        )
                    )

                    startBot()

                break

                case DisconnectReason.loggedOut:

                    console.log(
                        chalk.red(
                            '❌ Sesión cerrada'
                        )
                    )

                    fs.rmSync('./session', {
                        recursive: true,
                        force: true
                    })

                    process.exit()

                break

                default:

                    startBot()

            }

        }

    })

    // ==========================================
    // CREDS UPDATE
    // ==========================================

    sock.ev.on(
        'creds.update',
        saveCreds
    )

    // ==========================================
    // GROUP UPDATE
    // ==========================================

    sock.ev.on(
        'groups.update',
        async updates => {

            for (const update of updates) {

                console.log(
                    chalk.blue(
                        '📢 Grupo actualizado:',
                        update.id
                    )
                )

            }

        }
    )

    // ==========================================
    // PARTICIPANTS UPDATE
    // ==========================================

    sock.ev.on(
        'group-participants.update',
        async anu => {

            try {

                const metadata =
                    await sock.groupMetadata(
                        anu.id
                    )

                for (const user of anu.participants) {

                    if (anu.action === 'add') {

                        await sock.sendMessage(
                            anu.id,
                            {
                                image: {
                                    url: global.welcomeImage
                                },
                                caption:
`👋 Bienvenido @${user.split('@')[0]}

🏠 Grupo:
${metadata.subject}

🤖 ${global.botname}`,
                                mentions: [user]
                            }
                        )

                    }

                    if (anu.action === 'remove') {

                        await sock.sendMessage(
                            anu.id,
                            {
                                text:
`💀 Adiós @${user.split('@')[0]}`,
                                mentions: [user]
                            }
                        )

                    }

                }

            } catch (err) {

                console.log(err)

            }

        }
    )

    // ==========================================
    // MESSAGE UPSERT
    // ==========================================

    sock.ev.on(
        'messages.upsert',
        async ({ messages }) => {

            try {

                const m = messages[0]

                if (!m.message) return

                if (
                    m.key &&
                    m.key.remoteJid === 'status@broadcast'
                ) return

                const from = m.key.remoteJid

                const isGroup =
                    from.endsWith('@g.us')

                const sender =
                    jidNormalizedUser(
                        m.key.participant ||
                        m.key.remoteJid
                    )

                const pushname =
                    m.pushName || 'Sin Nombre'

                const body =
                    m.message.conversation ||
                    m.message.extendedTextMessage?.text ||
                    m.message.imageMessage?.caption ||
                    m.message.videoMessage?.caption ||
                    ''

                const prefix = global.prefix

                const isCmd =
                    body.startsWith(prefix)

                const command = isCmd
                    ? body.slice(prefix.length)
                        .trim()
                        .split(/ +/)
                        .shift()
                        .toLowerCase()
                    : ''

                const args = body.trim()
                    .split(/ +/)
                    .slice(1)

                // ==========================================
                // AUTO DATABASE
                // ==========================================

                if (!global.db.users[sender]) {

                    global.db.users[sender] = {
                        limit: 10,
                        xp: 0,
                        level: 1,
                        money: 0
                    }

                }

                // ==========================================
                // CONSOLE LOGS
                // ==========================================

                console.log(`
╭━━━━━━━━━━━━━━━━━━━━⬣
┃ 👤 ${pushname}
┃ 📩 ${body}
┃ 📍 ${from}
╰━━━━━━━━━━━━━━━━━━━━⬣
`)

                // ==========================================
                // AUTO XP
                // ==========================================

                global.db.users[sender].xp += 15

                // ==========================================
                // HANDLER
                // ==========================================

                if (isCmd) {

                    await import('./handler.js')
                        .then(async handler => {

                            await handler.default(
                                sock,
                                m,
                                {
                                    from,
                                    sender,
                                    pushname,
                                    command,
                                    args,
                                    body,
                                    isGroup
                                }
                            )

                        })

                }

            } catch (err) {

                console.log(
                    chalk.red(err)
                )

            }

        }
    )

    // ==========================================
    // AUTO STATUS
    // ==========================================

    setInterval(async () => {

        const uptime =
            process.uptime()

        const hours =
            Math.floor(uptime / 3600)

        await sock.updateProfileStatus(
            `🤖 ${global.botname} | ⏰ ${hours}h`
        )

    }, 60000)

    // ==========================================
    // SERIALIZE FUNCTIONS
    // ==========================================

    sock.sendText = (
        jid,
        text,
        quoted = '',
        options = {}
    ) =>
        sock.sendMessage(
            jid,
            {
                text,
                ...options
            },
            {
                quoted
            }
        )

    sock.sendImage = async (
        jid,
        path,
        caption = '',
        quoted = ''
    ) => {

        return await sock.sendMessage(
            jid,
            {
                image: { url: path },
                caption
            },
            { quoted }
        )

    }

    sock.sendSticker = async (
        jid,
        buffer,
        quoted = ''
    ) => {

        return await sock.sendMessage(
            jid,
            {
                sticker: buffer
            },
            { quoted }
        )

    }

    global.sock = sock

    return sock

}

// ==========================================
// HOT RELOAD
// ==========================================

const file = fileURLToPath(import.meta.url)

fs.watchFile(file, () => {

    fs.unwatchFile(file)

    console.log(
        chalk.red(
            `♻️ Archivo actualizado`
        )
    )

    import(`${file}?update=${Date.now()}`)

})

// ==========================================
// START
// ==========================================

startBot()