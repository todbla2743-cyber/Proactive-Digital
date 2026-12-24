import test from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import route,{config} from '../netlify/edge-functions/scout.ts'
const target='https://proactive-lab-access.todbla2743.chatgpt.site/#signin'
test('Website shortcut opens the password form, with no visitor parameters or stored reply',()=>{
  assert.deepEqual(config.path,['/scout','/scout/'])
  for (const path of config.path)for(const method of ['GET','HEAD']){
    const req=new Request('https://getproactivedigital.com'+path+'?from=website#activity',{method})
    const r=route(req)
    assert.equal(r.status,302)
    assert.equal(r.headers.get('Location'),target)
    assert.doesNotMatch(r.headers.get('Location'),/lab-3-review|lab-32-review|signin-with-chatgpt|\/open/)
    assert.equal(r.headers.get('Cache-Control'),'private, no-store')
    assert.match(r.headers.get('X-Robots-Tag'),/noindex/)
    assert.equal(r.headers.get('Referrer-Policy'),'no-referrer')
    assert.equal(r.headers.get('Set-Cookie'),null)
    assert.equal(r.body,null)
  }
  for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS']){
    const r=route(new Request('https://getproactivedigital.com/scout',{method}))
    assert.equal(r.status,405);assert.equal(r.headers.has('Location'),false)
  }
})
test('Shortcut and classic dashboard paths are separate',()=>{
  const file=readFileSync(new URL('../netlify/edge-functions/lab-gate.ts',import.meta.url),'utf8')
  assert.ok(['/lab','/lab.html','/.netlify/functions/lab-crm'].every(path=>file.includes('"'+path+'"')&&!config.path.includes(path)))
})



import vm from 'node:vm'
test('The public footer has no visible Lab or lock link and opens only on three quick taps', () => {
  const home=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const footer=home.slice(home.lastIndexOf('<footer'))
  assert.doesNotMatch(footer.split('</footer>')[0],/private lab|\/scout|\bLab\b|<svg/i)
  assert.match(footer,/<button [^>]*id="copyright"[^>]*>© 2026 · Veteran-owned/)
  const src=footer.split('<script id="copyright-actions">')[1].split('</script>')[0]
  const events={},calls=[]
  let clock=0
  const target={addEventListener(k,fn){events[k]=fn},contains(x){return x===target}}
  const doc={...target,getElementById:id=>id==='copyright'?target:null}
  vm.runInNewContext(src,{
    document:doc,window:target,location:{assign:p=>calls.push(p)},performance:{now:()=>clock}
  })
  events.click();clock+=240;events.click()
  assert.equal(calls.length,0)
  clock+=2300;events.click();events.click()
  events.pointerdown({target:{}});events.click()
  events.visibilitychange();events.click();events.blur()
  assert.equal(calls.length,0)
  events.click();clock+=220;events.click();clock+=560;events.click()
  assert.deepEqual(calls,['/scout'])
  events.click();events.click();assert.equal(calls.length,1)
})
