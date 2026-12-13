const $=id=>document.getElementById(id)
const paths={key:'M14 14a6 6 0 1 0-4-4L3 17v4h4v-3h3v-2z M16 8h.1',shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',stars:'M10 4Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 4Z M19 2v6m-3-3h6',copy:'M9 9h12v12H9z M5 15H3V3h12v2',edit:'M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4',refresh:'M20 9a8.5 8.5 0 1 0 0 7M20 3v6h-6',eye:'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',lock:'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4M12 15v2',ok:'M5 12l5 5L20 6',warn:'M12 5v9m0 4v1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const checks=[...document.querySelectorAll('.checks input')],groups=['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789','!@#$%&*+-=?_']
function rand(n){let a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=2**32-2**32%n);return a[0]%n}
function generate(){
 let n=+$('size').value,g=groups.filter((_,i)=>checks[i].checked),pool=g.join(''),arr=g.map(s=>s[rand(s.length)])
 while(arr.length<n)arr.push(pool[rand(pool.length)])
 for(let i=n-1;i>0;i--){let j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}
 $('count').textContent=n+'자'
 $('generated').replaceChildren(...arr.map(c=>{let el=document.createElement(/[0-9]/.test(c)?'span':/[A-Za-z]/.test(c)?'b':'em');el.textContent=c;return el}))
 show(arr.join(''))
}
function assess(s){
 const a=Array.from(s),n=a.length,k=[/[A-Z]/,/[a-z]/,/[0-9]/,/[^a-zA-Z0-9]/].filter(r=>r.test(s)).length
 const low=s.toLowerCase(),repeat=/(.)\1{2,}|(.{2,8})\2{1,}/u.test(low)
 const seq=['abcdefghijklmnopqrstuvwxyz','0123456789','qwertyuiop','asdfghjkl','zxcvbnm'].some(t=>[t,[...t].reverse().join('')].some(line=>Array.from(line).some((_,i)=>i+4<=line.length&&low.includes(line.slice(i,i+4)))))
 const common=/^(123456|password|qwerty|admin|letmein|welcome|iloveyou|passw0rd|비밀번호)[\d\W_]*$/i.test(s)||/^(.{1,64})\1+$/u.test(low)||!s.trim()
 const score=n?Math.min(common?25:n<12?49:100,Math.min(60,3*n)+k*5+20-10*repeat-10*seq):0
 return {score,n,k,repeat,seq,common}
}
function show(s){
 let {score,n,k,repeat,seq,common}=assess(s)
 let level=!n?0:score<40?1:score<60?2:score<80?3:score<90?4:5
 $('len').textContent=n+'자'
 $('score').textContent=n?score:'–'
 $('grade').textContent=['입력 대기','매우 약함','약함','보통','강함','매우 강함'][level]
 document.body.style.setProperty('--tone',['#807e99','#cc3657','#bd5b16','#976406','#6546e8','#00866d'][level])
 $('bar').style.strokeDasharray=score+' 100'
 $('bar').style.opacity=score?1:0
 const row=(ok,title,body)=>'<article class="'+(ok?'':'warn')+'"><i>'+icon(ok?'ok':'warn')+'</i><div><b>'+title+'</b><p>'+body+'</p></div></article>'
 $('reasons').innerHTML=n?row(n>=16,'길이 · '+n+'자',n<12?'12자 미만은 최대 49점이에요. 길이를 늘려 보세요.':n<16?'16자까지 '+(16-n)+'자 더 늘려 보세요.':'길이 점수는 60점 중 '+Math.min(n*3,60)+'점이에요.')+row(k===4,'문자 종류 · '+k+'가지',k===4?'대문자, 소문자, 숫자, 기타 문자가 모두 있어요.':'다른 종류의 문자를 추가하면 종류당 5점이 올라가요.')+row(!common&&!repeat&&!seq,'패턴 검사',common?'흔한 예시 또는 반복된 구성이라 25점으로 제한했어요.':repeat||seq?[repeat?'반복된 문자 묶음':'',seq?'연속된 배열':''].filter(Boolean).join(', ')+'이 보여요. 순서를 바꿔 보세요.':'검사한 반복·연속 패턴이 발견되지 않았어요.'):'<p>비밀번호를 입력하면 길이, 문자 종류, 패턴을 분석해요.</p>'
}
function mode(manual){
 $('auto').setAttribute('aria-pressed',!manual);$('manual').setAttribute('aria-pressed',manual)
 $('test').hidden=!manual;$('make').hidden=manual;$('msg').textContent=''
 $('entry').value='';hide(true)
 if(manual){show('');$('entry').focus()}else show($('generated').textContent)
}
function hide(h){$('entry').type=h?'password':'text';$('see').setAttribute('aria-label',h?'표시':'숨기기');$('see').style.background=h?'white':'#dfd8ff'}
$('auto').onclick=()=>mode(false)
$('manual').onclick=()=>mode(true)
$('clear').onclick=()=>mode(true)
$('entry').oninput=e=>show(e.target.value)
$('see').onclick=()=>hide($('entry').type==='text')
document.onvisibilitychange=()=>{if(document.hidden)hide(true)}
let timer
function notify(t){clearTimeout(timer);$('msg').textContent=t;timer=setTimeout(()=>$('msg').textContent='',2400)}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('generated').textContent);notify('클립보드에 복사했어요.')}catch{notify('비밀번호를 길게 눌러 직접 복사해 주세요.')}}
checks.forEach(c=>c.onchange=()=>{if(!checks.some(x=>x.checked)){c.checked=true;notify('한 종류 이상 선택해 주세요.')}else generate()})
$('again').onclick=generate;$('size').oninput=generate;generate()
