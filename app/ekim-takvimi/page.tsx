'use client'
import { useState } from 'react'

const AYLAR = ['Ocak','Subat','Mart','Nisan','Mayis','Haziran','Temmuz','Agustos','Eylul','Ekim','Kasim','Aralik']

const TAKVIM: Record<string, { ekim: number[], hasat: number[], bakim: string[] }> = {
  'Domates':     { ekim:[2,3],     hasat:[6,7,8,9],    bakim:['Sulama her 2 gunde bir','Kazik destegi gerekmez','Gubre: Azot ve Potasyum'] },
  'Biber':       { ekim:[2,3],     hasat:[7,8,9],      bakim:['Nem sever','Gunes isigi onemli','Kirmizi biberler daha uzun surede olgunlasir'] },
  'Patlican':    { ekim:[2,3,4],   hasat:[7,8,9,10],   bakim:['Sicaklik sever','Bol sulama','Azot gubre'] },
  'Salatalik':   { ekim:[3,4],     hasat:[6,7,8],      bakim:['Cok sulama ister','Sicagi sever','Destek cubugu'] },
  'Marul':       { ekim:[2,3,9,10],hasat:[4,5,11,12],  bakim:['Serin hava tercih eder','Hafif sulama','Azot gubre'] },
  'Ispanak':     { ekim:[2,3,9,10],hasat:[4,5,11],     bakim:['Serin ve nemli ister','Hizli buyur','Bol potasyum'] },
  'Kabak':       { ekim:[4,5],     hasat:[7,8,9],      bakim:['Buyuk yaprak','Bol su','Kompost'] },
  'Fasulye':     { ekim:[4,5],     hasat:[7,8],        bakim:['Azot baglar','Destek cubugu','Orta sulama'] },
  'Elma':        { ekim:[11,12,1], hasat:[8,9,10],     bakim:['Yillik budama','Dondan korunma','Gubrelemede dikkat'] },
  'Armut':       { ekim:[11,12],   hasat:[8,9,10],     bakim:['Budama onemli','Kires sever','Orta sulama'] },
  'Uzum':        { ekim:[11,12,1], hasat:[8,9,10],     bakim:['Budama sanat','Gunes isigi gerekli','Az sulama'] },
  'Zeytin':      { ekim:[10,11],   hasat:[10,11,12],   bakim:['Kurakliga dayanikli','Budama her 2 yilda','Az sulama'] },
  'Bugday':      { ekim:[10,11],   hasat:[6,7],        bakim:['Genis alan gerekir','Azot gubre','Yabani ot kontrolu'] },
  'Misir':       { ekim:[4,5],     hasat:[8,9],        bakim:['Cok sulama','Azot gubre','Yabanci ot temizligi'] },
  'Cicek Lahana':{ ekim:[2,3,8],   hasat:[5,6,11],     bakim:['Serin sever','Bol sulama','Fosfor gubre'] },
  'Havuc':       { ekim:[3,4,8,9], hasat:[6,7,11,12],  bakim:['Derin toprak','Az sulama','Taslarsiz zemin'] },
  'Patates':     { ekim:[2,3,4],   hasat:[6,7,8],      bakim:['Toprak altinda','Bol sulama','Azot ve Potasyum'] },
  'Sogan':       { ekim:[2,3,9],   hasat:[6,7,12],     bakim:['Az sulama olgunlasinca','Gunes sever','Serbest drenaj'] },
  'Sarimsak':    { ekim:[10,11],   hasat:[5,6],        bakim:['Kisluk urun','Az su','Azotlu gubre'] },
  'Cileği':      { ekim:[9,10],    hasat:[4,5,6],      bakim:['Serin sever','Sulama hassas','Mulclama onemli'] },
}

const KATEGORI: Record<string, string[]> = {
  '🥦 Sebze':   ['Domates','Biber','Patlican','Salatalik','Kabak','Fasulye','Marul','Ispanak','Cicek Lahana','Havuc','Patates','Sogan','Sarimsak'],
  '🍎 Meyve':   ['Elma','Armut','Uzum','Zeytin','Cileği'],
  '🌾 Tahil':   ['Bugday','Misir'],
}

export default function EkimTakvimiPage() {
  const [seciliAy, setSeciliAy] = useState(new Date().getMonth())
  const [seciliUrun, setSeciliUrun] = useState<string|null>(null)
  const [gorunum, setGorunum] = useState<'ay'|'urun'>('ay')

  const ayinUrunleri = Object.entries(TAKVIM).filter(([_, v]) =>
    v.ekim.includes(seciliAy + 1) || v.hasat.includes(seciliAy + 1)
  )

  return (
    <div>
      <h2 style={{fontSize:28,fontWeight:'bold',color:'#2f3d22',marginBottom:4}}>🗓️ Ekim Takvimi</h2>
      <p style={{color:'#888',fontSize:14,marginBottom:20}}>Hangi ayda ne ekilir, ne hasat edilir</p>

      {/* Görünüm seçici */}
      <div style={{display:'flex',gap:8,marginBottom:20}}>
        {[{v:'ay',l:'📅 Aya Gore'},{v:'urun',l:'🌱 Urune Gore'}].map(({v,l})=>(
          <button key={v} onClick={()=>setGorunum(v as any)}
            style={{padding:'9px 20px',borderRadius:10,border:'none',cursor:'pointer',fontSize:14,fontWeight:gorunum===v?600:400,background:gorunum===v?'#547136':'#f0f0f0',color:gorunum===v?'white':'#555'}}>
            {l}
          </button>
        ))}
      </div>

      {/* AYA GÖRE GÖRÜNÜM */}
      {gorunum === 'ay' && (
        <div>
          {/* Ay seçici */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:6,marginBottom:20}}>
            {AYLAR.map((ay,i)=>(
              <button key={i} onClick={()=>setSeciliAy(i)}
                style={{padding:'8px 4px',borderRadius:10,border:'1px solid',borderColor:seciliAy===i?'#547136':'#ddd',background:seciliAy===i?'#547136':'white',color:seciliAy===i?'white':'#555',cursor:'pointer',fontSize:12,fontWeight:seciliAy===i?700:400}}>
                {ay}
              </button>
            ))}
          </div>

          <h3 style={{fontSize:18,fontWeight:600,color:'#2f3d22',marginBottom:14}}>{AYLAR[seciliAy]} ayinda</h3>

          {ayinUrunleri.length === 0 ? (
            <div style={{textAlign:'center',padding:40,background:'white',borderRadius:16,border:'1px solid #eee'}}>
              <p style={{color:'#888'}}>Bu ay icin takvim verisi yok.</p>
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:14}}>
              {ayinUrunleri.map(([urun, v])=>{
                const ekim = v.ekim.includes(seciliAy+1)
                const hasat = v.hasat.includes(seciliAy+1)
                return (
                  <div key={urun} onClick={()=>setSeciliUrun(urun===seciliUrun?null:urun)}
                    style={{background:'white',borderRadius:14,border:'1px solid',borderColor:seciliUrun===urun?'#547136':'#eee',padding:18,cursor:'pointer',transition:'all 0.15s'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                      <h4 style={{margin:0,fontSize:16,fontWeight:600,color:'#2f3d22'}}>{urun}</h4>
                      <div style={{display:'flex',gap:6}}>
                        {ekim && <span style={{background:'#e3f2fd',color:'#1565c0',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>🌱 Ekim</span>}
                        {hasat && <span style={{background:'#e8f5e9',color:'#2e7d32',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>🌾 Hasat</span>}
                      </div>
                    </div>
                    {seciliUrun === urun && (
                      <div style={{marginTop:10,paddingTop:10,borderTop:'1px solid #f0f0f0'}}>
                        <p style={{fontSize:12,color:'#888',margin:'0 0 6px',fontWeight:600,textTransform:'uppercase'}}>Bakim Notlari</p>
                        {v.bakim.map(b=>(
                          <p key={b} style={{fontSize:13,color:'#555',margin:'3px 0',display:'flex',gap:6}}>
                            <span>•</span>{b}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ÜRÜNE GÖRE GÖRÜNÜM */}
      {gorunum === 'urun' && (
        <div>
          {Object.entries(KATEGORI).map(([kat, urunler])=>(
            <div key={kat} style={{marginBottom:24}}>
              <h3 style={{fontSize:16,fontWeight:600,color:'#2f3d22',marginBottom:12}}>{kat}</h3>
              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                {urunler.map(urun=>{
                  const v = TAKVIM[urun]
                  return (
                    <div key={urun} style={{background:'white',borderRadius:12,border:'1px solid #eee',padding:'14px 16px'}}>
                      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
                        <h4 style={{margin:0,fontSize:15,fontWeight:600,flex:1}}>{urun}</h4>
                      </div>
                      {/* Ekim ayları çizgisi */}
                      <div style={{marginBottom:6}}>
                        <p style={{fontSize:11,color:'#888',margin:'0 0 4px',fontWeight:600}}>EKİM</p>
                        <div style={{display:'grid',gridTemplateColumns:'repeat(12,1fr)',gap:2}}>
                          {AYLAR.map((ay,i)=>(
                            <div key={i} title={ay} style={{height:14,borderRadius:3,background:v.ekim.includes(i+1)?'#1565c0':'#f0f0f0',position:'relative'}}>
                              {v.ekim.includes(i+1) && <span style={{position:'absolute',bottom:-16,left:'50%',transform:'translateX(-50%)',fontSize:8,color:'#888',whiteSpace:'nowrap'}}>{ay.slice(0,3)}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={{marginTop:20}}>
                        <p style={{fontSize:11,color:'#888',margin:'0 0 4px',fontWeight:600}}>HASAT</p>
                        <div style={{display:'grid',gridTemplateColumns:'repeat(12,1fr)',gap:2}}>
                          {AYLAR.map((ay,i)=>(
                            <div key={i} title={ay} style={{height:14,borderRadius:3,background:v.hasat.includes(i+1)?'#2e7d32':'#f0f0f0'}} />
                          ))}
                        </div>
                      </div>
                      {/* Bakım notları */}
                      <div style={{marginTop:12,display:'flex',flexWrap:'wrap',gap:6}}>
                        {v.bakim.map(b=>(
                          <span key={b} style={{background:'#f8f8f8',color:'#666',padding:'3px 10px',borderRadius:20,fontSize:11}}>💡 {b}</span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
