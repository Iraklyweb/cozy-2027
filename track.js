let trackers={}, previousTrack=null
const euro=cents=>(cents/100).toLocaleString('ru-RU',{maximumFractionDigits:2})+' €'
function cents(input){
 const text=input.value.trim().replace(/\s/g,'').replace(',','.')
 return /^\d{1,10}(\.\d{1,2})?$/.test(text)?Math.round(Number(text)*100):NaN
}
function meter(t){
 if(!t)return ''
 const money=t.kind==='money'
 const n=money?t.value:t.items.filter(a=>a[1]).length
 const max=money?t.target:t.items.length
 const label=money?euro(n)+' из '+euro(max):'Шаги · '+n+' из '+max
 const pct=Math.min(100,Math.floor(n*100/max))
 return '<span class="completion">'+label+' · '+pct+'%<progress aria-label="Выполнение" max="'+max+'" value="'+Math.min(n,max)+'"></progress></span>'
}
function addStep(text='',checked=false){
 const list=$('#stepsList')
 if(list.children.length>=40){$('#notice').textContent='До 40 шагов на квест';return}
 const row=document.createElement('div')
 row.className='stepRow'
 row.innerHTML='<input maxlength="120" placeholder="Название шага" aria-label="Название шага"><button type="button" aria-label="Убрать шаг">×</button>'
 row.firstChild.value=text
 row.firstChild.dataset.checked=String(checked)
 row.lastChild.onclick=()=>{if(!checked||confirm('Убрать выполненный шаг?'))row.remove()}
 list.append(row)
 if(dlg.open)row.firstChild.focus()
}
function showMode(){
 const mode=$('#mode').value
 $('#moneyFields').hidden=mode!=='money'
 $('#stepFields').hidden=mode!=='steps'
 if(mode==='steps'&&!$('#stepsList').children.length)addStep()
}
function setupTrack(i){
 previousTrack=trackers[i]||null
 $('#mode').value=previousTrack?.kind||'simple'
 $('#targetSum').value=previousTrack?.target/100||''
 $('#stepsList').replaceChildren()
 previousTrack?.items?.forEach(([s,ok])=>addStep(s,ok))
 showMode()
}
function configureTrack(change,note){
 const kind=$('#mode').value
 let tracker=null
 if(kind==='steps'){
  const items=[...document.querySelectorAll('#stepsList input')].map(el=>[el.value.trim(),el.dataset.checked==='true'])
  if(!items.length||items.some(([s])=>!s)){note.textContent='Заполните каждый шаг или уберите пустые строки.';return false}
  tracker={kind,items}
 }else if(kind==='money'){
  const target=cents($('#targetSum'))
  if(!(target>0)){note.textContent='Укажите цель в евро, например 7500 или 7500,50.';return false}
  tracker={kind,target,value:previousTrack?.value||0}
 }
 if(previousTrack&&previousTrack.kind!==kind&&!confirm('Сменить способ выполнения? Прежние шаги или сумма будут удалены.'))return false
 if(completed&&tracker&&(kind==='steps'?tracker.items.some(a=>!a[1]):tracker.value<tracker.target)&&!confirm('Квест снова откроется до выполнения всех условий. Продолжить?'))return false
 if(tracker||previousTrack)Object.assign(change,{tracker,prevTracker:previousTrack})
 return true
}
const warning='Сумма видна всем, у кого есть ссылка.'
function trackPanel(id){
 const el=$('#partial'),t=trackers[id]
 if($('#memory').open&&el.track===t)return
 el.track=t
 el.innerHTML=meter(t)
 if(!t)return
 if(t.kind==='steps'){
  t.items.forEach(([title,checked],index)=>{
   const b=document.createElement('button')
   b.className='stepButton'
   b.setAttribute('aria-pressed',checked)
   b.innerHTML='<span>'+(checked?'✓':'')+'</span>'+safe(title)
   b.onclick=()=>{
    const items=t.items.map(([s,v],k)=>[s,k===index?!v:v])
    updateTrack(id,t,{kind:'steps',items})
   }
   el.append(b)
  })
 }else{
  el.insertAdjacentHTML('beforeend','<small>'+(t.value<t.target?'Осталось '+euro(t.target-t.value):'Цель достигнута')+'</small><form id="deposit"><select aria-label="Действие" id="operation"><option value="add">Пополнить на</option><option value="set">Указать итог</option></select><input id="amount" inputmode="decimal" aria-label="Сумма в евро" placeholder="0,00 €" required><small>'+warning+'</small><button class="on">Пополнить</button></form>')
  $('#operation').onchange=()=>{$('#deposit button').textContent=$('#operation').value==='add'?'Пополнить':'Сохранить итог'}
  $('#deposit').onsubmit=e=>{
   e.preventDefault()
   const a=cents($('#amount')),plus=$('#operation').value==='add',value=plus?t.value+a:a
   if(!Number.isFinite(value)||value>=1e12||(plus&&!a)){
    $('#trackNote').textContent='Введите сумму в евро до двух знаков после запятой.'
    return
   }
   updateTrack(id,t,{...t,value})
  }
 }
 el.insertAdjacentHTML('beforeend','<small id="trackNote" role="status"></small>')
}
async function updateTrack(id,prevTracker,tracker){
 const note=$('#trackNote')
 if(busy||writing){note.textContent='Идёт обновление. Повторите через секунду.';return}
 const was=!!save[id]
 writing=true
 note.textContent='Сохраняем…'
 const dialog=$('#memory')
 dialog.inert=true
 try{
  const data=await rpc({id,before:goals[id],tracker,prevTracker})
  if(data.conflict){
   writing=false
   await sync()
   if($('#trackNote'))$('#trackNote').textContent='Прогресс уже изменился. Проверьте его и повторите действие.'
   return
  }
  if(!data.trackers?.[id])throw Error()
  goals=data.goals;save=data.progress;trackers=data.trackers
  render()
  const msg=was===!!save[id]?'Сохранено':was?'Квест снова открыт':'✨ Квест выполнен! +'+goals[id][2]+' XP'
  if($('#trackNote'))$('#trackNote').textContent=msg
 }catch{note.textContent='Не удалось подтвердить сохранение. Проверьте прогресс после обновления.'}
 finally{writing=false;dialog.inert=false}
}
function chestStage(){
 const t=trackers[4]
 return t?.kind==='money'?[10,25,50,75,100].filter(p=>t.value*100>=t.target*p).length:0
}
