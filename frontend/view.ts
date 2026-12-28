import type {SiteData} from './data.ts'

export const esc=(value:string)=>String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const lines=(value='')=>value.split('\n').map(line=>line.trim()).filter(Boolean)
const month=(value:string)=>Math.min(12,Math.max(1,Math.trunc(Number(value))||1))

export function view({boards,form}:SiteData){
 const info=boards.info?.[0],f=info?.fields??{},name=info?.title||'회계법인',phone=f.phone||''
 const now=new Date(Date.now()+9*36e5).getUTCMonth()+1
 const row=(label:string,value?:string)=>value?`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`:''
 const slots:Record<string,string>={
  name:esc(name),phone:esc(phone),tel:esc(phone.replace(/[^\d+]/g,'')),address:esc(f.address),business:esc(f.business),hours:esc(f.hours),
  notice:esc(form?.description||''),
  tips:lines(f.notice).map(line=>`<li>${esc(line)}</li>`).join(''),
  services:(boards.services??[]).slice(0,4).map((s,i)=>`<li><h2><button type="button" aria-expanded="${i===0}" aria-controls="work-${i}">${esc(s.title)}</button></h2><div class="more" id="work-${i}"${i?' hidden':''}><h3>${esc(s.fields.heading)}</h3><p>${esc(s.excerpt)}</p><dl>${row('이런 회사에',s.fields.who)}${row('걸리는 기간',s.fields.period)}</dl></div></li>`).join(''),
  months:(boards.calendar??[]).map(c=>{const m=month(c.fields.month);return `<li${m===now?' class="open"':''}><button type="button" aria-expanded="${m===now}"><b>${m}<i>월</i></b><strong>${esc(c.title)}</strong><span class="due">${esc(c.fields.due)}</span><span class="note">${esc(c.excerpt)}</span></button></li>`}).join(''),
  fees:(boards.fees??[]).map(x=>`<li><h3>${esc(x.title)}</h3><i></i><b>${esc(x.fields.price)}</b><p>${esc(x.excerpt)}</p></li>`).join(''),
 }
 const schema={'@type':'AccountingService',name,telephone:phone,description:'회계감사, 세무 신고, 기업가치 평가와 결산을 맡는 회계법인입니다.',address:{'@type':'PostalAddress',streetAddress:f.address||'',addressCountry:'KR'}}
 return {slots,schema}
}
