import test from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import route,{config} from '../netlify/edge-functions/scout.ts'
const target='https://proactive-lab-3-review.todbla2743.chatgpt.site/#home'
test('Website shortcut opens only the private Lab, with no visitor parameters or stored reply',()=>{
  assert.deepEqual(config.path,['/scout','/scout/'])
  for (const path of config.path)for(const method of ['GET','HEAD']){
    const req=new Request('https://getproactivedigital.com'+path+'?from=website#activity',{method})
    const r=route(req)
    assert.equal(r.status,302)
    assert.equal(r.headers.get('Location'),target)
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

