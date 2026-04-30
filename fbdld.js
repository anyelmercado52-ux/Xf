case 'facebook':
case 'fb': {
  const axios = require('axios')

  if (!text) return reply('⚠️ Ejemplo:\n.fb https://facebook.com/...')

  try {

    let api = `https://api.neoxr.eu/api/facebook?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let video = data.data.url

    await conn.sendMessage(m.chat, {
      video: { url: video },
      mimetype: 'video/mp4',
      caption: '📘 Facebook descargado'
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando Facebook')
  }
}
break

