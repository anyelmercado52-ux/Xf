

case 'ytmp3': {
  const axios = require('axios')

  if (!text) return reply('⚠️ Ejemplo:\n.ytmp3 https://youtube.com/watch?v=xxx')

  try {

    let api = `https://api.neoxr.eu/api/youtube?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let audio = data.data.audio

    await conn.sendMessage(m.chat, {
      audio: { url: audio },
      mimetype: 'audio/mpeg',
      ptt: false
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando audio')
  }
}
break