document.addEventListener('DOMContentLoaded', () => {
    const takimlar = [ "Kundu Şubesi", "Aksu Şubesi", "Mahmutlar Şubesi", "Alanya Oba Şubesi", "Alanya Şubesi", "Alanya Keykubat Şubesi", "Avsallar Şubesi", "Demre Şubesi", "Döşemealtı Şubesi", "Elmalı Şubesi", "Finike Şubesi", "Gazipaşa Şubesi", "Kalkan Şubesi", "Kaş Şubesi", "Kemer Şubesi", "Hal Şubesi", "Akdeniz Sanayi Şubesi", "Dokuma Şubesi", "Kepez Şubesi", "Altınova Şubesi", "Varsak Şubesi", "Uncalı Şubesi", "Antalya Liman Şubesi", "Altınkum Şubesi", "Korkuteli Şubesi", "Kumluca Şubesi", "Manavgat Side Şubesi", "Manavgat Şubesi", "Manavgat Sanayi Şubesi", "Antalya Şubesi", "Perge Şubesi", "Fener Şubesi", "Muratpaşa Şubesi", "Özgürlük Şubesi", "Işıklar Caddesi", "Lara Şubesi", "Konyaaltı Şubesi", "Antalya Sanayi Çarşısı Şubesi", "Aliçetinkaya Şubesi", "Teomanpaşa Şubesi", "Belek Şubesi", "Serik Şubesi" ];
    const basliklar = ["Hayat", "Elementer", "Sağlık", "BES Ciro", "BES Adet"];
    const toplamHafta = 2; 
    let mevcutHafta = 1;
    let tumVeri = {};
    const chartInstances = {};
    let modalChartInstance;

    function generateFullFixtures(teams, weekCount) {
        let allMatches = [];
        let macIdCounter = 1;
        for (let week = 1; week <= weekCount; week++) {
            let shuffledTeams = [...teams].sort(() => 0.5 - Math.random());
            for (let i = 0; i < shuffledTeams.length; i += 2) {
                if (!shuffledTeams[i+1]) continue;
                const evSahibi = shuffledTeams[i];
                const deplasman = shuffledTeams[i+1];
                const generateTeamData = () => ({ Hayat: Math.floor(Math.random()*4000)+1000, Elementer: Math.floor(Math.random()*80000)+20000, Sağlık: Math.floor(Math.random()*15000)+5000, "BES Ciro": Math.floor(Math.random()*100000)+20000, "BES Adet": Math.floor(Math.random()*40)+5 });
                allMatches.push({ hafta: week, macId: `m${macIdCounter++}`, evSahibi, deplasman, veriler: { [evSahibi]: generateTeamData(), [deplasman]: generateTeamData() } });
            }
        }
        return allMatches;
    }
    const maclar = generateFullFixtures(takimlar, toplamHafta);
    
    const fiksturContainer = document.getElementById('fikstur-container');
    const puanTablosuGovde = document.getElementById('puan-tablosu-govde');
    const haftaBaslik = document.getElementById('hafta-baslik');
    const oncekiHaftaBtn = document.getElementById('onceki-hafta-btn');
    const sonrakiHaftaBtn = document.getElementById('sonraki-hafta-btn');
    const haftaninOzetiIcerik = document.getElementById('haftanin-ozeti-icerik');
    const golKralligiGovde = document.getElementById('gol-kralligi-govde');
    const modal = document.getElementById('team-modal');
    const modalTeamName = document.getElementById('modal-team-name');
    const modalTeamStats = document.getElementById('modal-team-stats');
    const modalMatchHistory = document.getElementById('modal-match-history');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const kategoriPerformansGovde = document.getElementById('kategori-performans-govde');

    const createTeamLogo = (teamName) => teamName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

    function tumVeriyiIsle() {
        const islenmisMaclar = maclar.map(mac => {
            let evSkor = 0, depSkor = 0;
            basliklar.forEach(baslik => {
                if (mac.veriler[mac.evSahibi][baslik] > mac.veriler[mac.deplasman][baslik]) evSkor++;
                else if (mac.veriler[mac.deplasman][baslik] > mac.veriler[mac.evSahibi][baslik]) depSkor++;
            });
            return { ...mac, skor: { ev: evSkor, dep: depSkor } };
        });
        const takimIstatistikleri = {};
        takimlar.forEach(t => {
            const kategoriStats = {};
            basliklar.forEach(b => { kategoriStats[b] = { kazandi: 0 }; });
            takimIstatistikleri[t] = { P: 0, O: 0, G: 0, B: 0, M: 0, A: 0, Y: 0, AV: 0, kategoriStats };
        });
        islenmisMaclar.forEach(mac => {
            const evStats = takimIstatistikleri[mac.evSahibi];
            const depStats = takimIstatistikleri[mac.deplasman];
            evStats.O++; depStats.O++;
            evStats.A += mac.skor.ev; evStats.Y += mac.skor.dep;
            depStats.A += mac.skor.dep; depStats.Y += mac.skor.ev;
            basliklar.forEach(baslik => {
                if (mac.veriler[mac.evSahibi][baslik] > mac.veriler[mac.deplasman][baslik]) evStats.kategoriStats[baslik].kazandi++;
                else if (mac.veriler[mac.deplasman][baslik] > mac.veriler[mac.evSahibi][baslik]) depStats.kategoriStats[baslik].kazandi++;
            });
            if (mac.skor.ev > mac.skor.dep) { evStats.P += 3; evStats.G++; depStats.M++; } 
            else if (mac.skor.dep > mac.skor.ev) { depStats.P += 3; depStats.G++; evStats.M++; } 
            else { evStats.P++; evStats.B++; depStats.P++; depStats.B++; }
        });
        const puanTablosu = Object.entries(takimIstatistikleri).map(([takim, stats]) => {
            stats.AV = stats.A - stats.Y;
            return { takim, ...stats };
        }).sort((a, b) => b.P - a.P || b.AV - a.AV || b.A - a.A || a.takim.localeCompare(b.takim));
        const golKralligi = [...puanTablosu].sort((a, b) => b.A - a.A);
        const haftalikOzetler = {};
        for (let h = 1; h <= toplamHafta; h++) {
            const haftaninMaclari = islenmisMaclar.filter(m => m.hafta === h);
            if (haftaninMaclari.length > 0) {
                const enFarkliMac = [...haftaninMaclari].sort((a, b) => Math.abs(b.skor.ev - b.skor.dep) - Math.abs(a.skor.ev - a.skor.dep))[0];
                const enFarkliKazanan = enFarkliMac.skor.ev > enFarkliMac.skor.dep ? enFarkliMac.evSahibi : enFarkliMac.deplasman;
                const enFarkliSkor = `${enFarkliMac.skor.ev} - ${enFarkliMac.skor.dep}`;
                const enCokBaslikMac = [...haftaninMaclari].sort((a,b) => Math.max(b.skor.ev, b.skor.dep) - Math.max(a.skor.ev, a.skor.dep))[0];
                const mvpKazanan = enCokBaslikMac.skor.ev > enCokBaslikMac.skor.dep ? enCokBaslikMac.evSahibi : enCokBaslikMac.deplasman;
                const mvpSkor = Math.max(enCokBaslikMac.skor.ev, enCokBaslikMac.skor.dep);
                haftalikOzetler[h] = { enFarkli: { kazanan: enFarkliKazanan, skor: enFarkliSkor }, mvp: { kazanan: mvpKazanan, skor: mvpSkor } };
            }
        }
        return { islenmisMaclar, puanTablosu, golKralligi, haftalikOzetler };
    }
    function renderPuanTablosu() {
        puanTablosuGovde.innerHTML = '';
        tumVeri.puanTablosu.forEach((s, index) => {
            const tr = document.createElement('tr');
            if (index < 3) tr.classList.add('top-rank');
            tr.setAttribute('data-takim', s.takim);
            tr.innerHTML = `<td>${index + 1}</td><td>${s.takim}</td><td><strong>${s.P}</strong></td><td>${s.O}</td><td>${s.G}</td><td>${s.M}</td><td>${s.AV}</td>`;
            tr.addEventListener('click', () => openTeamModal(s.takim));
            puanTablosuGovde.appendChild(tr);
        });
    }
    function renderFikstur(hafta) {
        fiksturContainer.innerHTML = '';
        haftaBaslik.textContent = `HAFTA ${hafta}`;
        const haftaninMaclari = tumVeri.islenmisMaclar.filter(m => m.hafta === hafta);
        haftaninMaclari.forEach(mac => {
            const chartId = `chart-${mac.macId}`;
            fiksturContainer.innerHTML += `<div class="mac-karti"><div class="mac-skor-panel"><div class="takim"><div class="takim-logo">${createTeamLogo(mac.evSahibi)}</div><span>${mac.evSahibi}</span></div><div class="skor-board"><span>${mac.skor.ev}</span> - <span>${mac.skor.dep}</span></div><div class="takim"><div class="takim-logo">${createTeamLogo(mac.deplasman)}</div><span>${mac.deplasman}</span></div></div><div class="mac-detay-grafik"><canvas id="${chartId}"></canvas></div></div>`;
        });
        haftaninMaclari.forEach(mac => createMatchChart(`chart-${mac.macId}`, mac));
    }
    function renderHaftaninOzeti(hafta) {
        const ozet = tumVeri.haftalikOzetler[hafta];
        if (ozet) {
            haftaninOzetiIcerik.innerHTML = `<div class="ozet-kart"><div class="ozet-kart-baslik">EN FARKLI GALİBİYET</div><div class="ozet-kart-icerik">${ozet.enFarkli.kazanan}<span class="ozet-skor">(${ozet.enFarkli.skor})</span></div></div><div class="ozet-kart"><div class="ozet-kart-baslik">HAFTANIN MVP'Sİ</div><div class="ozet-kart-icerik">${ozet.mvp.kazanan}<span class="ozet-skor">(${ozet.mvp.skor} Başlık)</span></div></div>`;
        } else { haftaninOzetiIcerik.innerHTML = ''; }
    }
    function renderGolKralligi() {
        golKralligiGovde.innerHTML = '';
        tumVeri.golKralligi.slice(0, 10).forEach((s, index) => {
            golKralligiGovde.innerHTML += `<tr><td>${index + 1}</td><td>${s.takim}</td><td>${s.A}</td></tr>`;
        });
    }
    function createMatchChart(canvasId, mac) {
        const canvasElement = document.getElementById(canvasId);
        if (!canvasElement) return;
        if (chartInstances[canvasId]) chartInstances[canvasId].destroy();
        const ctx = canvasElement.getContext('2d');
        const data = {
            labels: basliklar.map(b => b.split(' ')[0]),
            datasets: [ { label: mac.evSahibi, data: basliklar.map(b => mac.veriler[mac.evSahibi][b]), backgroundColor: '#58a6ff', borderRadius: 4 }, { label: mac.deplasman, data: basliklar.map(b => mac.veriler[mac.deplasman][b]), backgroundColor: '#30363d', borderRadius: 4 } ]
        };
        chartInstances[canvasId] = new Chart(ctx, { type: 'bar', data: data, options: { indexAxis: 'y', responsive: true, plugins: { legend: { display: false } }, scales: { y: { ticks: { color: 'white', font: {size: 10} } }, x: { display: false } } } });
    }
    function openTeamModal(takimAdi) {
        const takimData = tumVeri.puanTablosu.find(t => t.takim === takimAdi);
        modalTeamName.textContent = takimAdi;
        modalTeamStats.innerHTML = `<div class="stat-item"><div class="label">Puan</div><div class="value">${takimData.P}</div></div><div class="stat-item"><div class="label">Maç</div><div class="value">${takimData.O}</div></div><div class="stat-item"><div class="label">Galibiyet</div><div class="value">${takimData.G}</div></div><div class="stat-item"><div class="label">Mağlubiyet</div><div class="value">${takimData.M}</div></div><div class="stat-item"><div class="label">Beraberlik</div><div class="value">${takimData.B}</div></div><div class="stat-item"><div class="label">Averaj</div><div class="value">${takimData.AV}</div></div>`;
        kategoriPerformansGovde.innerHTML = '';
        basliklar.forEach(baslik => {
            const kategoriVerisi = takimData.kategoriStats[baslik];
            kategoriPerformansGovde.innerHTML += `<tr><td>${baslik}</td><td>${kategoriVerisi.kazandi}</td></tr>`;
        });
        modalMatchHistory.innerHTML = '';
        const takimMaclari = tumVeri.islenmisMaclar.filter(m => m.evSahibi === takimAdi || m.deplasman === takimAdi).reverse();
        takimMaclari.forEach(mac => {
            const isEvSahibi = mac.evSahibi === takimAdi;
            const skor = `${mac.skor.ev} - ${mac.skor.dep}`;
            const rakip = isEvSahibi ? mac.deplasman : mac.evSahibi;
            let sonucSinifi = 'draw';
            if ((isEvSahibi && mac.skor.ev > mac.skor.dep) || (!isEvSahibi && mac.skor.dep > mac.skor.ev)) sonucSinifi = 'win';
            else if ((isEvSahibi && mac.skor.ev < mac.skor.dep) || (!isEvSahibi && mac.skor.dep < mac.skor.ev)) sonucSinifi = 'loss';
            modalMatchHistory.innerHTML += `<div class="match-history-item ${sonucSinifi}"><span class="opponent">H${mac.hafta} vs ${rakip}</span><span class="score">${skor}</span></div>`;
        });
        createModalChart(takimData);
        modal.style.display = 'flex';
    }
    function closeModal() { modal.style.display = 'none'; }
    function createModalChart(takimData) {
        if (modalChartInstance) modalChartInstance.destroy();
        const ctx = document.getElementById('modal-chart').getContext('2d');
        modalChartInstance = new Chart(ctx, { type: 'doughnut', data: { labels: ['Galibiyet', 'Beraberlik', 'Mağlubiyet'], datasets: [{ data: [takimData.G, takimData.B, takimData.M], backgroundColor: ['#3fb950', '#7d8590', '#f85149'], borderColor: '#161b22', borderWidth: 4 }] }, options: { responsive: true, plugins: { legend: { position: 'top', labels: { color: 'white' } }, title: { display: true, text: 'Performans Dağılımı', color: 'white' } } } });
    }
    function init() {
        tumVeri = tumVeriyiIsle();
        renderPuanTablosu();
        renderGolKralligi();
        renderHaftaninOzeti(mevcutHafta);
        renderFikstur(mevcutHafta);
        oncekiHaftaBtn.addEventListener('click', () => { if (mevcutHafta > 1) { mevcutHafta--; renderFikstur(mevcutHafta); renderHaftaninOzeti(mevcutHafta); } });
        sonrakiHaftaBtn.addEventListener('click', () => { if (mevcutHafta < toplamHafta) { mevcutHafta++; renderFikstur(mevcutHafta); renderHaftaninOzeti(mevcutHafta); } });
        modalCloseBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    }
    init();
});