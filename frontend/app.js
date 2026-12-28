const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const site=(()=>{try{return JSON.parse($('#site-data').textContent)}catch(error){console.error(error);return {boards:{},form:null}}})()

function el(tag,props={},...children){
 const node=document.createElement(tag)
 for(const [key,value] of Object.entries(props)){
  if(key in node)node[key]=value
  else node.setAttribute(key,value)
 }
 node.append(...children.filter(child=>child!=null))
 return node
}

// 신청 양식: 항목은 관리자에서 바꾼 그대로 그린다.
const choose=(()=>{
 const form=$('#form'),notice=$('#notice'),result=$('#result'),data=site.form
 if(!data){notice.textContent='지금은 온라인 신청을 받지 않습니다. 전화로 문의해 주세요.';return ()=>{}}
 const name=field=>field.label+(field.required?'':' (선택)')
 const pickers=new Map()
 const picker=field=>{
  const hidden=el('input',{type:'hidden',name:field.key})
  const buttons=field.options.map(option=>el('button',{type:'button','aria-pressed':'false',textContent:option,onclick:()=>set(hidden.value===option&&!field.required?'':option)}))
  const set=value=>{hidden.value=value;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===value)));form.dispatchEvent(new Event('input'))}
  pickers.set(field.key,value=>{if(field.options.includes(value))set(value)})
  return el('div',{className:'pick',role:'group','aria-label':field.label},el('span',{textContent:name(field)}),el('div',{},...buttons),hidden)
 }
 const text=field=>{
  const input=el(field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(field.type==='textarea')input.rows=3
  else input.type=field.type
  return el('label',{className:field.type==='textarea'?'write wide':'write'},el('span',{textContent:name(field)}),input)
 }
 $('#fields').replaceChildren(...data.fields.map(field=>field.type==='select'?picker(field):text(field)))
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const values=Object.fromEntries(new FormData(form))
  const missing=data.fields.find(field=>field.type==='select'&&field.required&&!values[field.key])
  if(missing){result.textContent=`'${missing.label}'에서 하나를 골라 주세요.`;return}
  const button=$('button[type=submit]',form)
  button.disabled=true
  result.textContent='보내는 중입니다.'
  try{
   const res=await fetch('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   $$('.pick input',form).forEach(input=>{input.value=''})
   $$('.pick button',form).forEach(b=>b.setAttribute('aria-pressed','false'))
   key=crypto.randomUUID()
   result.textContent=form.dataset.done
  }catch(error){
   console.error(error)
   result.textContent='접수됐는지 확인하지 못했습니다. 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
 return (field,value)=>pickers.get(field)?.(value)
})()

// 업무 이름을 누르면 설명이 펼쳐지고, 메인 화면의 숫자가 그 업무의 모양으로 맞춰진다.
const root=document.documentElement,works=$$('#works button')
if('WebGL2RenderingContext' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches)root.classList.add('live')
$('script[src^="/scene.js"]')?.addEventListener('error',()=>root.classList.remove('live'))
works.forEach((button,index)=>button.addEventListener('click',()=>{
 works.forEach((other,i)=>{other.setAttribute('aria-expanded',String(i===index));$('#work-'+i).hidden=i!==index})
 choose('service',button.textContent)
 dispatchEvent(new CustomEvent('shape',{detail:index}))
}))

// 외부감사 대상 확인: 기준은 index.html의 data 속성에 있다.
const check=$('#check'),limit=Object.fromEntries(Object.entries(check.dataset).map(([key,value])=>[key,Number(value)])),verdict=$('#verdict')
const NAMES={asset:'자산',sales:'매출',debt:'부채',people:'종업원'}
const dials=$$('#dials label').map(label=>({key:label.dataset.key,max:Number(label.dataset.max),label,input:$('input',label),output:$('output',label)}))
dials.forEach(({key,max,input})=>{
 input.style.setProperty('--mark',limit[key]/max)
 const big=limit[key==='asset'?'bigAsset':key==='sales'?'bigSales':'']
 if(big)input.style.setProperty('--mark2',big/max)
 input.addEventListener('input',judge)
})
function judge(){
 const value=Object.fromEntries(dials.map(d=>[d.key,Number(d.input.value)]))
 const over=Object.keys(NAMES).filter(key=>value[key]>=limit[key])
 const big=[['asset','bigAsset'],['sales','bigSales']].filter(([key,rule])=>value[key]>=limit[rule]).map(([key])=>NAMES[key])
 dials.forEach(({key,max,label,input,output})=>{
  const unit=key==='people'?'명':'억 원'
  label.classList.toggle('over',over.includes(key))
  input.style.setProperty('--v',value[key]/max)
  input.setAttribute('aria-valuetext',value[key]+unit)
  output.replaceChildren(value[key].toLocaleString('ko-KR'),el('i',{textContent:unit}))
 })
 const yes=big.length>0||over.length>1
 verdict.classList.toggle('yes',yes)
 $('strong',verdict).textContent=yes?'감사 대상입니다':'아직 아닙니다'
 $('p',verdict).textContent=big.length?`${big.join('과 ')}이 ${limit.bigAsset}억 원 이상이라 한 가지만으로 대상이 됩니다.`
  :yes?`네 가지 기준 가운데 ${over.map(key=>NAMES[key]).join(', ')} ${over.length}가지에 해당합니다.`
  :over.length?`${NAMES[over[0]]} 한 가지만 해당합니다. 하나가 더해지면 대상이 됩니다.`
  :'네 가지 기준에 모두 해당하지 않습니다.'
}
judge()

const months=$$('#months li')
months.forEach(month=>$('button',month).addEventListener('click',()=>months.forEach(other=>{
 other.classList.toggle('open',other===month);$('button',other).setAttribute('aria-expanded',String(other===month))
})))
