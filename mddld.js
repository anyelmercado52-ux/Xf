case 'mediafire':
case 'mf': {
  const axios = require('axios')

  if (!text) {
    return reply('⚠️ Ejemplo:\n.mf https://www.mediafire.com/file/xxxxx')
  }

  try {

    let api = `https://api.neoxr.eu/api/mediafire?url=${encodeURIComponent(text)}&apikey=neoxr`

    let { data } = await axios.get(api)

    let file = data.data.url

    await conn.sendMessage(m.chat, {
      document: { url: file },
      mimetype: 'application/octet-stream',
      fileName: data.data.filename
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    reply('❌ Error descargando archivo de MediaFire')
  }
}
break

