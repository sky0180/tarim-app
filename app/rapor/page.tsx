'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function RaporPage() {
  const [veri, setVeri] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [aktifRapor, setAktifRapor] = useState<'ozet'|'finans'|'operasyon'>('ozet')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { window.location.href = '/auth/login'; return }
      const uid = data.user.id
      const [b, bi, op, h, g] = await Promise.all([
        supabase.from('bahceler').select('*').eq('user_id', uid),
        supabase.from('bitkiler').select('*').eq('user_id', uid),
        supabase.from('operasyonlar').select('*,bahceler(ad)').eq('user_id', uid).order('tarih'),
        supabase.from('harcamalar').select('*').eq('user_id', uid).order('tarih'),
        supabase.from('gelirler').select('*').eq('user_id', uid).order('tarih'),
      ])
      setVeri({
        bahceler: b.data || [],
        bitkiler: bi.data || [],
        operasyonlar: op.data || [],
        harcamalar: h.data || [],
        gelirler: g.data || [],
      })
      setLoading(false)
    })
  }, [])

  const csvIndir = (baslik: string, sutunlar: string[], satirlar: any[][]) => {
    const bom = '\uFEFF'
    const basliklar = sutunlar.join(';') + '\n'
    const icerik = satirlar.map(s => s.map(v => String(v||'').replace(/;/g,',')).join(';')).join('\n')
    const blob = new Blob([bom + basliklar + icerik], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = baslik + '_' + new Date().toISOString().split('T')[0] + '.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading || !veri) return <div style={{ padding: 40, color: '#666' }}>Yukleniyor...</div>

  const toplamH = veri.harcamalar.reduce((s: number, h: any) => s + (Number(h.miktar)||0), 0)
  const toplamG = veri.gelirler.reduce((s: number, g: any) => s + (Number(g.gelir)||0), 0)
  const saglikli = veri.bitkiler.filter((b: any) => b.durum === 'saglikli').length
  const hasta = veri.bitkiler.filter((b: any) => b.durum === 'hasta').length
  const tamamlanan = veri.operasyonlar.filter((o: any) => o.tamamlandi).length

  // Operasyon tip dağılımı
  const opTipler: Record<string,number> = {}
  veri.operasyonlar.forEach((o: any) => { opTipler[o.tip] = (opTipler[o.tip]||0) + 1 })

  const TAB_STIL = (aktif: boolean) => ({
    padding: '10px 20px', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: aktif ? 600 : 400,
    background: aktif ? '#547136' : '#f0f0f0', color: aktif ? 'white' : '#555', transition: 'all 0.2s'
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 28, fontWeight: 'bold', color: '#2f3d22', margin: 0 }}>📊 Raporlar</h2>
      </div>

      {/* Tab seçici */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button onClick={() => setAktifRapor('ozet')} style={TAB_STIL(aktifRapor==='ozet')}>📋 Ozet</button>
        <button onClick={() => setAktifRapor('finans')} style={TAB_STIL(aktifRapor==='finans')}>💰 Finans</button>
        <button onClick={() => setAktifRapor('operasyon')} style={TAB_STIL(aktifRapor==='operasyon')}>🔧 Operasyon</button>
      </div>

      {/* ÖZET RAPORU */}
      {aktifRapor === 'ozet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 14 }}>
            {[
              { l:'Toplam Bahce', v:veri.bahceler.length, i:'🌳', bg:'#e8f5e9' },
              { l:'Toplam Bitki', v:veri.bitkiler.length, i:'🌱', bg:'#f3e5f5' },
              { l:'Saglikli Bitki', v:saglikli, i:'🟢', bg:'#e8f5e9' },
              { l:'Hasta Bitki', v:hasta, i:'🔴', bg:'#ffebee' },
              { l:'Tamamlanan Op.', v:tamamlanan, i:'✅', bg:'#e8f5e9' },
              { l:'Net Kar/Zarar', v:(toplamG-toplamH>0?'+':'')+Math.round(toplamG-toplamH).toLocaleString('tr-TR')+'₺', i:'💰', bg: toplamG>=toplamH?'#e8f5e9':'#ffebee' },
            ].map(k => (
              <div key={k.l} style={{ background: 'white', borderRadius: 14, border: '1px solid #eee', padding: 16 }}>
                <div style={{ width: 36, height: 36, background: k.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 8 }}>{k.i}</div>
                <p style={{ fontSize: 20, fontWeight: 'bold', margin: '0 0 2px' }}>{k.v}</p>
                <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{k.l}</p>
              </div>
            ))}
          </div>

          {/* Bahçe listesi */}
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #eee', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Bahce Ozeti</h3>
              <button onClick={() => csvIndir('bahceler', ['Ad','Konum','Alan m2','Urun Tipi'], veri.bahceler.map((b:any) => [b.ad, b.konum, b.alan_m2, b.urun_tipi]))}
                style={{ background: '#e8f5e9', color: '#2e7d32', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>
                ⬇️ CSV Indir
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ background: '#f9f9f9' }}>
                {['Bahce','Konum','Alan','Urun'].map(h => <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:12, color:'#888', fontWeight:600, textTransform:'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {veri.bahceler.map((b:any) => (
                  <tr key={b.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                    <td style={{ padding:'10px 14px', fontWeight:500 }}>{b.ad}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.konum||'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.alan_m2?b.alan_m2+' m²':'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{b.urun_tipi||'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FİNANS RAPORU */}
      {aktifRapor === 'finans' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            {[
              { l:'Toplam Harcama', v:toplamH, c:'#c62828', s:'-' },
              { l:'Toplam Gelir', v:toplamG, c:'#2e7d32', s:'+' },
              { l:'Net Kar/Zarar', v:toplamG-toplamH, c:toplamG>=toplamH?'#2e7d32':'#c62828', s:'' },
            ].map(k => (
              <div key={k.l} style={{ background:'white', borderRadius:14, border:'1px solid #eee', padding:18 }}>
                <p style={{ color:'#888', fontSize:13, margin:'0 0 4px' }}>{k.l}</p>
                <p style={{ fontSize:22, fontWeight:'bold', color:k.c, margin:0 }}>
                  {k.v<0?'-':k.s}₺{Math.abs(k.v).toLocaleString('tr-TR')}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { baslik:'Harcamalar', veri: veri.harcamalar, isGelir:false,
                sutunlar:['Tarih','Kategori','Miktar (TL)','Aciklama'],
                satirlar: veri.harcamalar.map((h:any) => [h.tarih, h.kategori, h.miktar, h.aciklama||'']) },
              { baslik:'Gelirler', veri: veri.gelirler, isGelir:true,
                sutunlar:['Tarih','Urun','Gelir (TL)','Miktar (kg)'],
                satirlar: veri.gelirler.map((g:any) => [g.tarih, g.urun, g.gelir, g.miktar_kg||'']) },
            ].map(({ baslik, veri: liste, isGelir, sutunlar, satirlar }) => (
              <div key={baslik} style={{ background:'white', borderRadius:16, border:'1px solid #eee', padding:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
                  <h3 style={{ margin:0, fontSize:16, fontWeight:600 }}>{baslik}</h3>
                  <button onClick={() => csvIndir(baslik.toLowerCase(), sutunlar, satirlar)}
                    style={{ background:'#e8f5e9', color:'#2e7d32', border:'none', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:13 }}>
                    ⬇️ CSV
                  </button>
                </div>
                {liste.slice(0,8).map((item:any) => (
                  <div key={item.id} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #f5f5f5', fontSize:14 }}>
                    <div>
                      <p style={{ margin:0, fontWeight:500 }}>{isGelir ? item.urun : (item.aciklama||item.kategori)}</p>
                      <p style={{ margin:'2px 0 0', fontSize:12, color:'#888' }}>{item.tarih}</p>
                    </div>
                    <p style={{ color:isGelir?'#2e7d32':'#c62828', fontWeight:'bold', margin:0 }}>
                      {isGelir?'+':'-'}₺{Number(isGelir?item.gelir:item.miktar).toLocaleString('tr-TR')}
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OPERASYON RAPORU */}
      {aktifRapor === 'operasyon' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:12 }}>
            {Object.entries(opTipler).map(([tip, sayi]) => (
              <div key={tip} style={{ background:'white', borderRadius:14, border:'1px solid #eee', padding:16, textAlign:'center' }}>
                <p style={{ fontSize:28, margin:'0 0 6px' }}>{{ sulama:'💧',ilaclama:'🧪',gübreleme:'🌱',budama:'✂️',hasat:'🌾',diger:'📋' }[tip]||'📋'}</p>
                <p style={{ fontSize:20, fontWeight:'bold', margin:'0 0 2px' }}>{sayi}</p>
                <p style={{ fontSize:12, color:'#888', margin:0, textTransform:'capitalize' }}>{tip}</p>
              </div>
            ))}
          </div>

          <div style={{ background:'white', borderRadius:16, border:'1px solid #eee', padding:20 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ margin:0, fontSize:16, fontWeight:600 }}>Tum Operasyonlar ({veri.operasyonlar.length})</h3>
              <button onClick={() => csvIndir('operasyonlar',
                ['Tarih','Bahce','Tip','Maliyet (TL)','Tamamlandi','Notlar'],
                veri.operasyonlar.map((o:any) => [o.tarih, o.bahceler?.ad, o.tip, o.maliyet||0, o.tamamlandi?'Evet':'Hayir', o.notlar||'']))}
                style={{ background:'#e8f5e9', color:'#2e7d32', border:'none', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:13 }}>
                ⬇️ CSV Indir
              </button>
            </div>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
              <thead><tr style={{ background:'#f9f9f9' }}>
                {['Tarih','Bahce','Tip','Maliyet','Durum'].map(h => <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:12, color:'#888', fontWeight:600, textTransform:'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {veri.operasyonlar.map((op:any) => (
                  <tr key={op.id} style={{ borderTop:'1px solid #f0f0f0' }}>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{op.tarih}</td>
                    <td style={{ padding:'10px 14px', fontWeight:500 }}>{op.bahceler?.ad||'—'}</td>
                    <td style={{ padding:'10px 14px', color:'#666', textTransform:'capitalize' }}>{op.tip}</td>
                    <td style={{ padding:'10px 14px', color:'#666' }}>{op.maliyet?'₺'+op.maliyet:'—'}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <span style={{ background:op.tamamlandi?'#e8f5e9':'#fff8e1', color:op.tamamlandi?'#2e7d32':'#e65100', padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:500 }}>
                        {op.tamamlandi ? '✅ Tamamlandi' : '⏳ Bekliyor'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
