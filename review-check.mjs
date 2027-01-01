import fs from 'node:fs'
import assert from 'node:assert/strict'
import {indexRecords} from './dist/audit.mjs'
const files=['recipes','tour','data/opd','toe','source-key','operative-cards','cine-links','data/nodes'].map(f=>JSON.parse(fs.readFileSync('dist/'+f+'.json')))
const records=indexRecords(...files),by=new Map(records.map(r=>[r.id,r]))
assert.equal(by.size,records.length)
for(const [type,count] of Object.entries({node:1644,procedure:130,op:1780,toe:28,cases:21}))assert.equal(records.filter(r=>r.type===type).length,count)
for(const r of records){
 assert(r.title&&r.body.length&&r.body.every(x=>typeof x==='string'),r.id)
 assert(r.sources.every(s=>!s.url||s.url.startsWith('https://')))
}
for(const id of ['op/0/7','procedure/0','node/ov21'])assert(by.get(id).search.includes('0.55'),id)
assert(by.get('op/4/0').search.includes('ischaemia-producing'))
assert(!JSON.stringify(files).includes('Every territory with a stenosis of at least 50%'))
console.log(records.length,'unique records',records.filter(r=>r.numeric).length,'numeric',records.filter(r=>r.web).length,'web')
const gaps=records.filter(r=>r.gap)
console.log(gaps.length,'gaps',gaps.map(r=>[r.id,r.unresolved]).slice(0,25))
