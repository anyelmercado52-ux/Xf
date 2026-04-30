// ==========================================
//          BAILEYS.JS PROFESIONAL
//          CHUYPILUPY MD BOT
// ==========================================

import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeInMemoryStore,
    Browsers,
    jidNormalizedUser,
    generateForwardMessageContent,
    generateWAMessageFromContent,
    prepareWAMessageMedia,
    proto,
    getContentType,
    downloadContentFromMessage,
    delay
} from '@whiskeysockets/baileys'

import pino from 'pino'
import fs from 'fs'
import chalk from 'chalk'
import NodeCache from 'node-cache'
import axios from 'axios'
import { Boom } from '@hapi/boom'

// ==========================================
// LOGGER
// ==========================================

const logger = pino({
    level: 'silent'
})

// ==========================================
// STORE
// ==========================================

export const store = makeInMemoryStore({
    logger
})

store.readFromFile('./store.json')

setInterval(() => {
    store.writeToFile('./store.json')
}, 10000)

// ==========================================
// CACHE
// ==========================================

export const msgRetryCounterCache =
    new NodeCache()

// ==========================================
// CONNECT FUNCTION
// ==========================================

export async function connectToWhatsApp() {

    const {
        state,
        saveCreds
    } = await useMultiFileAuthState(
        './session'
    )

    const { version } =
        await fetchLatestBaileysVersion()

    const sock = makeWASocket({

        logger,

        version,

        auth: state,

        browser: Browsers.windows('Chrome'),

        generateHighQualityLinkPreview: true,

        markOnlineOnConnect: true,

        syncFullHistory: false,

        connectTimeoutMs: 60000,

        keepAliveIntervalMs: 10000,

        defaultQueryTimeoutMs: undefined,

        msgRetryCounterCache

    })

    // ==========================================
    // BIND STORE
    // ==========================================

    store.bind(sock.ev)

    // ==========================================
    // CONNECTION UPDATE
    // ==========================================

    sock.ev.on(
        'connection.update',
        async (update) => {

            const {
                connection,
                lastDisconnect,
                qr
            } = update

            if (qr) {

                console.log(
                    chalk.yellow(`
╔══════════════════════╗
║     ESCANEA QR
╚══════════════════════╝
`)
                )

            }

            if (connection === 'open') {

                console.log(
                    chalk.green(`
╔══════════════════════╗
║   BOT CONECTADO
╚══════════════════════╝
`)
                )

                await sock.sendMessage(
                    sock.user.id,
                    {
                        text:
`✅ Conectado correctamente`
                    }
                )

            }

            if (connection === 'close') {

                const reason =
                    new Boom(
                        lastDisconnect?.error
                    )?.output.statusCode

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
                                '⚠️ Sesión inválida'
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

                        connectToWhatsApp()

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

                        connectToWhatsApp()

                }

            }

        }
    )

    // ==========================================
    // CREDS UPDATE
    // ==========================================

    sock.ev.on(
        'creds.update',
        saveCreds
    )

    // ==========================================
    // SEND TEXT
    // ==========================================

    sock.sendText = async (
        jid,
        text,
        quoted = '',
        options = {}
    ) => {

        return await sock.sendMessage(
            jid,
            {
                text,
                ...options
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND IMAGE
    // ==========================================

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
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND VIDEO
    // ==========================================

    sock.sendVideo = async (
        jid,
        path,
        caption = '',
        quoted = ''
    ) => {

        return await sock.sendMessage(
            jid,
            {
                video: { url: path },
                caption
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND AUDIO
    // ==========================================

    sock.sendAudio = async (
        jid,
        path,
        quoted = '',
        ptt = false
    ) => {

        return await sock.sendMessage(
            jid,
            {
                audio: { url: path },
                ptt,
                mimetype: 'audio/mpeg'
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND STICKER
    // ==========================================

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
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND CONTACT
    // ==========================================

    sock.sendContact = async (
        jid,
        numbers,
        quoted = ''
    ) => {

        const contacts = []

        for (const num of numbers) {

            contacts.push({
                displayName: num,
                vcard:
`BEGIN:VCARD
VERSION:3.0
FN:${num}
TEL;type=CELL;type=VOICE;waid=${num}:${num}
END:VCARD`
            })

        }

        return await sock.sendMessage(
            jid,
            {
                contacts: {
                    displayName:
                        `${contacts.length} Contactos`,
                    contacts
                }
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND BUTTONS
    // ==========================================

    sock.sendButton = async (
        jid,
        text,
        footer,
        buttons,
        quoted = ''
    ) => {

        return await sock.sendMessage(
            jid,
            {
                text,
                footer,
                buttons,
                headerType: 1
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // SEND LIST
    // ==========================================

    sock.sendList = async (
        jid,
        title,
        description,
        buttonText,
        sections,
        quoted = ''
    ) => {

        return await sock.sendMessage(
            jid,
            {
                title,
                text: description,
                buttonText,
                sections
            },
            {
                quoted
            }
        )

    }

    // ==========================================
    // DOWNLOAD MEDIA
    // ==========================================

    sock.downloadMediaMessage = async (
        message
    ) => {

        const mime =
            getContentType(message.message)

        const stream =
            await downloadContentFromMessage(
                message.message[mime],
                mime.replace(/Message/gi, '')
            )

        let buffer = Buffer.from([])

        for await (const chunk of stream) {

            buffer = Buffer.concat([
                buffer,
                chunk
            ])

        }

        return buffer

    }

    // ==========================================
    // COPY N FORWARD
    // ==========================================

    sock.copyNForward = async (
        jid,
        message,
        forceForward = false,
        options = {}
    ) => {

        let vtype

        if (options.readViewOnce) {

            message.message =
                message.message &&
                message.message.ephemeralMessage &&
                message.message.ephemeralMessage.message
                    ? message.message.ephemeralMessage.message
                    : message.message || undefined

            vtype = Object.keys(
                message.message.viewOnceMessage.message
            )[0]

            delete (
                message.message &&
                message.message.ignore
                    ? message.message.ignore
                    : message.message
            ).viewOnceMessage.message[vtype]
                .viewOnce

            message.message = {
                ...message.message.viewOnceMessage.message
            }

        }

        let mtype =
            Object.keys(message.message)[0]

        let content =
            await generateForwardMessageContent(
                message,
                forceForward
            )

        let ctype =
            Object.keys(content)[0]

        let context = {}

        if (
            mtype != 'conversation'
        ) context =
            message.message[mtype].contextInfo

        content[ctype].contextInfo = {
            ...context,
            ...content[ctype].contextInfo
        }

        const waMessage =
            await generateWAMessageFromContent(
                jid,
                content,
                options
            )

        await sock.relayMessage(
            jid,
            waMessage.message,
            {
                messageId:
                    waMessage.key.id
            }
        )

        return waMessage

    }

    // ==========================================
    // GET NAME
    // ==========================================

    sock.getName = (
        jid,
        withoutContact = false
    ) => {

        jid = jidNormalizedUser(jid)

        withoutContact =
            sock.withoutContact ||
            withoutContact

        let v

        if (
            jid.endsWith('@g.us')
        ) {

            return new Promise(
                async resolve => {

                    v = store.contacts[jid] ||
                        {}

                    if (
                        !v.name &&
                        !v.subject
                    ) {
                        v = await sock.groupMetadata(jid) || {}
                    }

                    resolve(
                        v.name ||
                        v.subject ||
                        PhoneNumber(
                            '+' + jid.replace(
                                '@s.whatsapp.net',
                                ''
                            )
                        ).getNumber(
                            'international'
                        )
                    )

                }
            )

        } else {

            v = jid ===
                '0@s.whatsapp.net'
                ? {
                    jid,
                    vname: 'WhatsApp'
                }
                : jid ===
                    sock.decodeJid(
                        sock.user.id
                    )
                    ? sock.user
                    : (
                        store.contacts[jid] || {}
                    )

        }

        return (
            withoutContact
                ? ''
                : v.name
        ) ||
        v.subject ||
        v.vname ||
        v.notify ||
        PhoneNumber(
            '+' + jid.replace(
                '@s.whatsapp.net',
                ''
            )
        ).getNumber(
            'international'
        )

    }

    // ==========================================
    // SERIALIZE MESSAGE
    // ==========================================

    sock.serializeM = (
        m
    ) => serialize(sock, m)

    return sock

}

// ==========================================
// SERIALIZE
// ==========================================

export const serialize = (
    sock,
    m
) => {

    if (!m) return m

    const M = proto.WebMessageInfo

    if (m.key) {

        m.id = m.key.id

        m.isBaileys =
            m.id.startsWith('BAE5') &&
            m.id.length === 16

        m.chat = m.key.remoteJid

        m.fromMe = m.key.fromMe

        m.isGroup =
            m.chat.endsWith('@g.us')

        m.sender =
            jidNormalizedUser(
                m.fromMe
                    ? sock.user.id
                    : m.participant ||
                    m.key.participant ||
                    m.chat
            )

    }

    if (m.message) {

        m.mtype =
            getContentType(m.message)

        m.msg =
            m.mtype === 'viewOnceMessage'
                ? m.message[m.mtype].message[
                    getContentType(
                        m.message[m.mtype].message
                    )
                ]
                : m.message[m.mtype]

        m.body =
            m.message.conversation ||
            m.msg.caption ||
            m.msg.text ||
            ''

    }

    return m

}

// ==========================================
// EXPORT DEFAULT
// ==========================================

export default connectToWhatsApp