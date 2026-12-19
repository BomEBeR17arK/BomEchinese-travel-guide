let payMessage='';
function renderPay(){
  const total=cents($('pay-total').value),cap=cents($('pay-cap').value),threshold=cents($('fee-limit').value),rawRate=$('fee-rate').value.trim(),rate=Number(rawRate);
  const plan=splitPlan(total,cap);
  const out=$('pay-output'),list=$('pay-list');
  list.replaceChildren(); $('pay-chinese').textContent=''; $('pay-translation').textContent=''; payMessage=''; $('pay-show').disabled=$('pay-copy').disabled=$('pay-speak').disabled=true;
  if(!plan||threshold===null||!rawRate||!Number.isFinite(rate)||rate<0||rate>100){
    out.textContent='กรอกยอดรวมและยอดต่อครั้งมากกว่า 0 (ทศนิยมไม่เกิน 2 ตำแหน่ง) และค่าธรรมเนียม 0–100%';return;
  }
  const singleFee=feeFor(total,threshold,rate),splitFee=plan.full*feeFor(cap,threshold,rate)+feeFor(plan.rest,threshold,rate);
  out.textContent=plan.count+' รายการ · รวม '+money(total)+' CNY';
  const fee=document.createElement('p');fee.textContent='ค่าธรรมเนียมแพลตฟอร์มโดยประมาณ: จ่ายครั้งเดียว '+money(singleFee)+' CNY / แบ่งจ่าย '+money(splitFee)+' CNY (ต่างกัน '+money(singleFee-splitFee)+' CNY)';list.append(fee);
  const summary=document.createElement('p');summary.textContent=(plan.full?money(cap)+' × '+plan.full+' ครั้ง':'')+(plan.rest?(plan.full?' + ':'')+money(plan.rest)+' × 1 ครั้ง':'');list.append(summary);
  if(plan.count<=50){
    const tracker=document.createElement('div');tracker.className='pay-track';const remain=document.createElement('p');remain.setAttribute('aria-live','polite');list.append(remain,tracker);
    const paid=new Set();function update(){let p=0;for(const i of paid)p+=i<plan.full?cap:plan.rest;remain.textContent='จ่ายแล้ว '+money(p)+' · เหลือ '+money(total-p)+' CNY';}update();
    for(let i=0;i<plan.count;i++){let row=document.createElement('label');row.className='pay-row';let check=document.createElement('input');check.type='checkbox';check.onchange=()=>{check.checked?paid.add(i):paid.delete(i);update()};row.append(check,document.createTextNode('ครั้งที่ '+(i+1)+' — '+money(i<plan.full?cap:plan.rest)+' CNY'));tracker.append(row)}
  }else{let p=document.createElement('p');p.textContent='จำนวนรายการมากกว่า 50 จึงแสดงสรุปเท่านั้น';list.append(p);}
  payMessage=plan.count===1?'一共'+money(total)+'元，请确认金额，谢谢！':'请问，可以分'+plan.count+'次付款吗？'+(plan.full?'每次'+money(cap)+'元，付'+plan.full+'次。':'')+(plan.rest?'剩下'+money(plan.rest)+'元再付一次。':'')+'谢谢！';
  $('pay-chinese').textContent=payMessage;$('pay-translation').textContent=plan.count===1?'ยอดรวม '+money(total)+' หยวน กรุณาตรวจสอบยอด ขอบคุณ':'ขอแบ่งจ่าย '+plan.count+' ครั้ง: '+summary.textContent+' ขอบคุณ';
  $('pay-show').disabled=$('pay-copy').disabled=$('pay-speak').disabled=false;
}
for(const id of ['pay-total','pay-cap','fee-limit','fee-rate']) $(id).addEventListener('input',renderPay);
$('pay-show').onclick=()=>{$('big').textContent=payMessage;$('bigth').textContent=$('pay-translation').textContent;$('modal').showModal()};
$('pay-copy').onclick=()=>copy(payMessage);
$('pay-speak').onclick=()=>speak(payMessage);
renderPay();
