case 'ytmp4': {
  const axios = require('axios')

  if (!text) return reply('⚠️ Ejemplo:\n.ytmp4 https://youtube.com/watch?v=xxx')

  try {

    let api = `https://api.neoxr.eu/api/youtube?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let video = data.data.url

    await conn.sendMessage(m.chat, {
      video: { url: video },
      mimetype: 'video/mp4',
      caption: `🎬 ${data.data.title}`
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando YouTube')
  }
}
break

