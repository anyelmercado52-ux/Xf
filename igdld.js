case 'instagram':
case 'ig': {
  const axios = require('axios')

  if (!text) return reply('⚠️ Ejemplo:\n.ig https://instagram.com/...')

  try {

    let api = `https://api.neoxr.eu/api/instagram?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let media = data.data[0].url

    await conn.sendMessage(m.chat, {
      video: { url: media },
      mimetype: 'video/mp4',
      caption: '📸 Instagram descargado'
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando Instagram')
  }
}
break

