
case 'tiktok':
case 'tt': {
  const axios = require('axios')

  if (!text) return reply('⚠️ Ejemplo:\n.tt https://vm.tiktok.com/xxxx')

  try {

    let api = `https://api.neoxr.eu/api/tiktok?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let video = data.data.video

    await conn.sendMessage(m.chat, {
      video: { url: video },
      mimetype: 'video/mp4',
      caption: '🎵 TikTok descargado correctamente'
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando TikTok')
  }
}
break
