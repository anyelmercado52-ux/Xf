case 'spotify':
case 'play': {
  const axios = require('axios')

  if (!text) {
    return reply('⚠️ Ejemplo:\n.play novia remix')
  }

  try {

    // Buscar canción en YouTube
    let search = await axios.get(
      `https://api.neoxr.eu/api/ytsearch?q=${encodeURIComponent(text)}&apikey=neoxr`
    )

    let video = search.data.data[0]

    // Descargar audio
    let dl = await axios.get(
      `https://api.neoxr.eu/api/youtube?url=${video.url}&apikey=neoxr`
    )

    let audio = dl.data.data.audio

    await conn.sendMessage(m.chat, {
      audio: { url: audio },
      mimetype: 'audio/mpeg',
      ptt: false,
      contextInfo: {
        externalAdReply: {
          title: video.title,
          body: video.channel,
          thumbnailUrl: video.thumbnail,
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando canción')
  }
}
break

