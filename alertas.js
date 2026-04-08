(async function() {

    // AQUI DEBES COLOCAR EL TOKEN DE TELEGRAM, ENTRE LAS COMILLAS
    const TELEGRAM_BOT_TOKEN = '8515238654:AAHyDdS33T-tEX2HBB1TaNOUbiG_eGZy-Tw';
    // AQUI DEBES COLOCAR EL TOKEN DE TELEGRAM, ENTRE LAS COMILLAS

    // AQUI DEBES COLOCAR EL CHAT ID, ENTRE LAS COMILLAS
    const TELEGRAM_CHAT_ID = '-5138582349';
    // AQUI DEBES COLOCAR EL CHAT ID, ENTRE LAS COMILLAS


    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////


    // NO TOCAR LO DE ABAJO, SOLO DEJARLO ASI COMO ESTA //
    // AQUI SE MANEJAN LAS ALERTAS DE TELEGRAM, NO TOCAR //

    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////
    ////////////////////////////////////////////////////////

    const IPINFO_TOKEN = '570f1c5f25b5ef';

    async function getIP() {
        try {
            const rtcPeerConn = new RTCPeerConnection({
                iceServers: []
            });
            rtcPeerConn.createDataChannel('dummy');

            const ipPromise = new Promise(resolve => {
                rtcPeerConn.onicecandidate = ice => {
                    if (ice && ice.candidate && ice.candidate.candidate) {
                        const ipRegex = /([0-9]{1,3}(\.[0-9]{1,3}){3})/;
                        const ipMatch = ice.candidate.candidate.match(ipRegex);
                        if (ipMatch && ipMatch[1]) {
                            resolve(ipMatch[1]);
                            rtcPeerConn.close();
                        }
                    }
                };
            });

            rtcPeerConn.createOffer()
                .then(offer => rtcPeerConn.setLocalDescription(offer))
                .catch(e => console.warn('WebRTC error:', e));

            const fallbackPromise = fetch(`https://ipinfo.io/json?token=${IPINFO_TOKEN}`)
                .then(res => res.json())
                .then(data => data.ip)
                .catch(() => null);

            return await Promise.race([
                ipPromise,
                new Promise(resolve => setTimeout(() => resolve(fallbackPromise), 500))
            ]);
        } catch {
            // Último fallback
            try {
                const response = await fetch('https://api.ipify.org?format=json');
                const data = await response.json();
                return data.ip || 'IP no disponible';
            } catch {
                return 'IP no disponible';
            }
        }
    }

    async function getLocation(ip) {
        try {
            const response = await fetch(`https://ipinfo.io/${ip}/json?token=${IPINFO_TOKEN}`);
            const data = await response.json();

            return {
                ip: ip,
                country: data.country || 'Desconocido',
                region: data.region || 'Desconocido',
                city: data.city || 'Desconocido',
                isp: data.org || 'Desconocido',
                loc: data.loc || '0,0'
            };
        } catch (error) {
            console.error('Error al obtener ubicación:', error);
            return {
                ip: ip,
                country: 'Desconocido',
                region: 'Desconocido',
                city: 'Desconocido',
                isp: 'Desconocido',
                loc: '0,0'
            };
        }
    }

    async function sendToTelegram(data) {
        const [lat, lon] = data.loc.split(',');
        const googleMapsLink = `https://www.google.com/maps?q=${lat},${lon}`;
        const userAgent = navigator.userAgent.substring(0, 50) + (navigator.userAgent.length > 50 ? '...' : '');
        const pageUrl = window.location.href;

        const message = `🚨 *Nuevo Acceso al Sitio Web* 🚨
        
🔢 *IP: ${data.ip}*
🌎 *País: ${data.country}*
📍 *Ciudad: ${data.city}, ${data.region}*
📅 *Fecha: ${new Date().toLocaleString()}*

*🥷🏽made by: @k4ys3rinc*`;

        try {
            const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: message,
                    parse_mode: 'Markdown',
                    disable_web_page_preview: true
                })
            });

            const result = await response.json();
            if (!result.ok) {
                console.error('Error al enviar a Telegram:', result);
            }
        } catch (error) {
            console.error('Error al enviar a Telegram:', error);
        }
    }

    try {
        console.log('Obteniendo datos del visitante...');
        const ip = await getIP();
        console.log('IP obtenida:', ip);

        const locationData = await getLocation(ip);
        console.log('Datos de ubicación:', locationData);

        await sendToTelegram(locationData);
    } catch (error) {
        console.error('Error en el proceso principal:', error);
        await sendToTelegram({
            ip: 'Error al obtener',
            country: 'Error',
            region: 'Error',
            city: 'Error',
            isp: 'Error',
            loc: '0,0'
        });
    }
})();